import express from 'express'
import cookieParser from 'cookie-parser'
import auth from './auth.js'
import applications from './applications.js'

const app = express()

app.use(cookieParser())

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'careertrack-backend',
  })
})

app.use('/api/auth', express.json(), auth)
app.use('/api', applications)

// Unknown endpoints
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
  })
})

// Centralized error handling
app.use((err, _req, res, next) => {
  if (res.headersSent) {
    return next(err)
  }

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      success: false,
      message: 'Invalid request',
    })
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  })
})

export default app