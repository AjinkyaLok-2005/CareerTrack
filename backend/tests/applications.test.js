import { randomUUID } from 'node:crypto'
import { beforeAll, afterAll, beforeEach, it, expect, vi } from 'vitest'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import app from '../src/app.js'
import User from '../src/models/User.js'
import Application from '../src/models/Application.js'

const dbName = 'careertrack_test_' + randomUUID()
const origin = 'https://careertrack.example'
const key = randomUUID()
const base = '/api/applications'
const stats = '/api/dashboard/stats'
const fields = { company: 'Acme', jobRole: 'Developer' }
let owner, other

beforeAll(async () => {
  vi.stubEnv('JWT_SECRET', key)
  vi.stubEnv('TRUSTED_ORIGIN', origin)
  await mongoose.connect('mongodb://127.0.0.1:27017/' + dbName, { serverSelectionTimeoutMS: 3000 })
  const users = await User.create(['alex', 'sam'].map(name => ({
    name, email: name + '@example.org', passwordHash: 'unused',
  })))
  owner = users[0]
  other = users[1]
})

beforeEach(async () => {
  await Application.deleteMany({})
})

afterAll(async () => {
  vi.unstubAllEnvs()
  if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
})

function api(method, path, user = owner, source = origin) {
  const token = jwt.sign({ sub: user.id }, key, { expiresIn: 300 })
  return request(app)[method](path).set('Cookie', 'token=' + token).set('Origin', source)
}

it('creates, retrieves, partially updates and deletes an application', async () => {
  const applicationDate = '2024-02-29'
  const { body } = await api('post', base).send({ ...fields, applicationDate }).expect(201)
  expect(body.success).toBe(true)
  expect(body.data).toMatchObject({ ...fields, id: expect.any(String), applicationDate, status: 'Applied' })
  expect(body.data).not.toHaveProperty('_id')
  const path = base + '/' + body.data.id
  expect((await api('get', path).expect(200)).body.data).toEqual(body.data)
  const updated = await api('patch', path).send({ status: 'Reviewed', notes: '' }).expect(200)
  expect(updated.body.data).toMatchObject({ ...fields, status: 'Reviewed', applicationDate })
  await api('delete', path).expect(200)
  await api('get', path).expect(404)
})

it('requires a session and checks origins for every write', async () => {
  for (const path of [base, stats]) await request(app).get(path).expect(401)
  for (const method of ['post', 'patch', 'delete']) {
    const path = method === 'post' ? base : base + '/' + owner.id
    await api(method, path, owner, 'https://other.example').send(fields).expect(403)
    await request(app)[method](path).set('Origin', origin).send(fields).expect(401)
  }
})

it('hides database errors', async () => {
  const query = vi.spyOn(Application, 'aggregate').mockRejectedValueOnce(new Error('private details'))
  try {
    await api('get', stats).expect(500, { success: false, message: 'Internal server error' })
  } finally {
    query.mockRestore()
  }
})

it('keeps other users’ applications private and unchanged', async () => {
  const row = await Application.create({ ...fields, userId: other._id })
  for (const method of ['get', 'patch', 'delete']) {
    const req = api(method, base + '/' + row.id)
    if (method === 'patch') req.send({ company: 'Changed' })
    await req.expect(404)
  }
  expect((await api('get', base, other)).body.data[0].company).toBe(fields.company)
  expect((await api('get', base)).body.data).toEqual([])
  expect((await api('get', stats)).body.data).toMatchObject({ totalApplications: 0, recentApplications: [] })
})

it('rejects invalid inputs and ownership changes', async () => {
  const malformed = await api('post', base).type('json').send('{').expect(400)
  expect(malformed.body.success).toBe(false)
  for (const bad of [{ company: ' ' }, { jobRole: {} }, { jobLink: 'ftp://example.org' },
    { applicationDate: '2025-02-29' }, { status: 'Unknown' }, { userId: other.id }]) {
    const { body } = await api('post', base).send({ ...fields, ...bad }).expect(400)
    expect(body).toMatchObject({ success: false, message: expect.any(String) })
  }
  const row = await Application.create({ ...fields, userId: owner._id })
  for (const bad of [{}, { userId: other.id }, { company: '' }, { status: 'Unknown' }]) {
    await api('patch', base + '/' + row.id).send(bad).expect(400)
  }
  for (const method of ['get', 'patch', 'delete']) await api(method, base + '/bad').expect(400)
  await api('get', base).query({ status: 'unknown' }).expect(400)
  await api('get', base).query({ search: ['a', 'b'] }).expect(400)
})

it('combines literal case-insensitive search across both fields with exact status', async () => {
  await Application.create([
    { userId: owner._id, company: 'A.B', jobRole: 'Writer' },
    { userId: owner._id, company: 'Beta', jobRole: 'Lead a.b', status: 'Reviewed' },
    { userId: owner._id, company: 'AxB', jobRole: 'Writer' },
  ])
  const result = await api('get', base).query({ search: 'a.B' }).expect(200)
  expect(result.body.data).toHaveLength(2)
  const filtered = await api('get', base).query({ search: 'A.B', status: 'Reviewed' }).expect(200)
  expect(filtered.body.data.map(row => row.company)).toEqual(['Beta'])
})

it('counts all six statuses and returns the newest five records in list order', async () => {
  const rows = Array.from({ length: 7 }, (_, i) => ({
    ...fields, company: String(i), userId: owner._id, createdAt: new Date(2025, 0, i + 1),
    status: i < 2 ? 'Rejected' : 'Applied',
  }))
  await Application.insertMany([...rows.reverse(), { ...fields, userId: other._id }])
  const list = (await api('get', base).expect(200)).body.data
  expect(list.map(row => row.company)).toEqual(['6', '5', '4', '3', '2', '1', '0'])
  const { body } = await api('get', stats).expect(200)
  expect(body.data).toEqual({
    totalApplications: 7,
    statusCounts: { Applied: 5, Reviewed: 0, 'Response Received': 0,
      'Shortlisted / Further Process': 0, 'Offer Received': 0, Rejected: 2 },
    recentApplications: list.slice(0, 5),
  })
})
