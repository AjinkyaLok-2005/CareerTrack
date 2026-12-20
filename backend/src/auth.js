import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from './models/User.js'

const auth = Router()
const lifetime = 24 * 60 * 60

function cookieOptions() {
  return { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' }
}

function signingKey() {
  const key = process.env.JWT_SECRET
  if (!key || Buffer.byteLength(key.trim()) < 32) throw new Error('Invalid JWT configuration')
  return key
}

export function trustedOrigin(req, res, next) {
  res.set('Cache-Control', 'no-store')
  const origin = req.get('Origin')
  if (['POST', 'PATCH', 'DELETE', 'PUT'].includes(req.method) &&
      (!origin || origin === 'null' || origin !== process.env.TRUSTED_ORIGIN)) {
    return res.status(403).json({ success: false, message: 'Untrusted origin' })
  }
  next()
}

auth.use(trustedOrigin)

function credentials(req, res, next) {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Provide a valid email and a password of at least 8 characters and at most 72 bytes' })
  }
  res.locals.email = email.trim().toLowerCase()
  next()
}

auth.post('/register', credentials, async (req, res) => {
  const { name, password } = req.body
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ message: 'Provide a name of up to 100 characters' })
  }
  const passwordHash = await bcrypt.hash(password, 12)
  try {
    const user = await User.create({ name: name.trim(), email: res.locals.email, passwordHash })
    res.status(201).json({ user })
  } catch (err) {
    if (err.code !== 11000) throw err
    res.status(409).json({ message: 'Email already registered' })
  }
})

auth.post('/login', credentials, async (req, res) => {
  const user = await User.findOne({ email: res.locals.email }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }
  const token = jwt.sign({}, signingKey(), { subject: user.id, expiresIn: lifetime, algorithm: 'HS256' })
  res.cookie('token', token, { ...cookieOptions(), maxAge: lifetime * 1000 }).json({ user })
})

auth.post('/logout', (_req, res) => {
  res.clearCookie('token', cookieOptions()).sendStatus(204)
})

export async function requireAuth(req, res, next) {
  const unauthorized = () => res.status(401).json({ success: false, message: 'Authentication required' })
  if (!req.cookies.token) return unauthorized()
  const key = signingKey()
  let claims
  try {
    claims = jwt.verify(req.cookies.token, key, { algorithms: ['HS256'] })
  } catch {
    return unauthorized()
  }
  if (!claims.exp || !mongoose.isObjectIdOrHexString(claims.sub)) return unauthorized()
  req.user = await User.findById(claims.sub)
  if (!req.user) return unauthorized()
  next()
}

auth.get('/me', requireAuth, (req, res) => res.json({ user: req.user }))

export default auth
