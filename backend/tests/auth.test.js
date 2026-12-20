import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import app from '../src/app.js'
import User from '../src/models/User.js'

const origin = 'https://careertrack.example'
const key = 'test-only-signing-key-for-auth-tests'
const account = { name: 'Alex', email: 'Alex@example.org', password: 'StrongPass123!' }
const post = route => request(app).post('/api/auth/' + route).set('Origin', origin)
const me = cookie => request(app).get('/api/auth/me').set('Cookie', cookie)

beforeEach(() => {
  vi.stubEnv('TRUSTED_ORIGIN', origin)
  vi.stubEnv('JWT_SECRET', key)
  vi.stubEnv('NODE_ENV', 'production')
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

it('registers, logs in, restores the user and clears the cookie', async () => {
  let user
  vi.spyOn(User, 'create').mockImplementation(async data => (user = new User(data)))
  const registered = await post('register').send(account).expect(201)
  expect(registered.headers['set-cookie']).toBeUndefined()
  expect(await bcrypt.compare(account.password, user.passwordHash)).toBe(true)
  const body = { user: { id: user.id, name: 'Alex', email: 'alex@example.org' } }
  expect(registered.body).toEqual(body)
  const find = vi.spyOn(User, 'findOne').mockReturnValue({ select: async () => user })
  const login = await post('login').send(account).expect(200)
  expect(find).toHaveBeenCalledWith({ email: body.user.email })
  expect(login.body).toEqual(body)
  const [cookie] = login.headers['set-cookie']
  for (const attr of ['Secure', 'HttpOnly', 'SameSite=Lax', 'Max-Age=86400']) {
    expect(cookie).toContain(attr)
  }
  const session = cookie.split(';')[0]
  const claims = jwt.verify(session.slice('token='.length), key)
  expect(claims.exp - claims.iat).toBe(86400)
  const lookup = vi.spyOn(User, 'findById').mockResolvedValueOnce(user).mockResolvedValue(null)
  await me(session).expect(200, body)
  expect(lookup).toHaveBeenCalledWith(user.id)
  await me(session).expect(401)
  await post('logout').set('Cookie', session).expect(204).expect('Set-Cookie', /token=;.*1970/)
})

it.each(['register', 'login', 'logout'])('requires trusted origin on %s', async route => {
  const path = '/api/auth/' + route
  await request(app).post(path).expect(403)
  await request(app).post(path).set('Origin', origin + '.evil.example').expect(403)
})

it('rejects malformed JSON and invalid fields', async () => {
  await post('login').type('json').send('{').expect(400)
  for (const fields of [{ name: ' ' }, { email: {} }, { password: 'short' }, { password: 'é'.repeat(37) }]) {
    await post('register').send({ ...account, ...fields }).expect(400)
  }
})

it('rejects missing, malformed, forged and expired sessions', async () => {
  await request(app).get('/api/auth/me').expect(401)
  const sub = new User().id
  for (const token of ['bad', jwt.sign({ sub }, 'wrong', { expiresIn: 60 }), jwt.sign({ sub }, key, { expiresIn: -1 })]) {
    await me('token=' + token).expect(401)
  }
})

it('returns the same response for unknown users and wrong passwords', async () => {
  const passwordHash = await bcrypt.hash('different', 4)
  vi.spyOn(User, 'findOne')
    .mockReturnValueOnce({ select: async () => null })
    .mockReturnValueOnce({ select: async () => ({ passwordHash }) })
  const unknown = await post('login').send(account).expect(401)
  await post('login').send(account).expect(401, unknown.body)
})

it('handles duplicate keys and hides database errors', async () => {
  vi.spyOn(User, 'create').mockRejectedValueOnce({ code: 11000 }).mockRejectedValue(new Error('private'))
  await post('register').send(account).expect(409)
  await post('register').send(account).expect(500, {
  success: false,
  message: 'Internal server error'
})
})
