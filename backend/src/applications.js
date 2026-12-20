import { Router } from 'express'
import express from 'express'
import mongoose from 'mongoose'
import Application, { statuses } from './models/Application.js'
import { requireAuth, trustedOrigin } from './auth.js'

const router = Router()

router.use(
  ['/applications', '/dashboard'],
  trustedOrigin,
  requireAuth,
  express.json()
)

const allowedFields = [
  'company',
  'jobRole',
  'location',
  'applicationDate',
  'status',
  'jobLink',
  'notes',
]

function formatApplication(application) {
  return {
    id: application._id.toString(),
    company: application.company,
    jobRole: application.jobRole,
    location: application.location ?? '',
    applicationDate: application.applicationDate
      .toISOString()
      .slice(0, 10),
    status: application.status,
    jobLink: application.jobLink ?? '',
    notes: application.notes ?? '',
    createdAt: application.createdAt,
    updatedAt: application.updatedAt,
  }
}

function success(res, data, message, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  })
}

function failure(res, statusCode, message, errors) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  })
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateInput(body, partial = false) {
  const errors = {}
  const data = {}

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      data,
      errors: { body: 'Invalid request body' },
    }
  }

  if (Object.hasOwn(body, 'userId')) {
    errors.userId = 'Application ownership cannot be specified or modified'
  }

  for (const field of allowedFields) {
    if (Object.hasOwn(body, field)) {
      if (typeof body[field] !== 'string') {
        errors[field] = `${field} must be a string`
      } else {
        data[field] = body[field].trim()
      }
    }
  }

  for (const field of ['company', 'jobRole']) {
    if (!partial || Object.hasOwn(data, field)) {
      if (!data[field]) {
        errors[field] =
          field === 'company'
            ? 'Company name is required'
            : 'Job role is required'
      }
    }
  }

  if (Object.hasOwn(data, 'status')) {
    if (!statuses.includes(data.status)) {
      errors.status = 'Invalid application status'
    }
  }

  if (Object.hasOwn(data, 'applicationDate')) {
    const value = data.applicationDate
    const date = new Date(value)

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      errors.applicationDate = 'Enter a valid application date'
    }
  }

  if (data.jobLink) {
    try {
      const url = new URL(data.jobLink)

      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Invalid protocol')
      }
    } catch {
      errors.jobLink = 'Enter a valid HTTP or HTTPS URL'
    }
  }

  if (partial && Object.keys(data).length === 0) {
    errors.body = 'Provide at least one field to update'
  }

  return { data, errors }
}

function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return failure(res, 400, 'Invalid application ID')
  }

  next()
}

function handleValidationError(error, res) {
  if (error.name !== 'ValidationError') {
    return false
  }

  const errors = {}

  for (const [field, detail] of Object.entries(error.errors)) {
    errors[field] = detail.message
  }

  failure(res, 400, 'Validation failed', errors)
  return true
}

// GET /api/applications
router.get('/applications', async (req, res) => {
  const { search, status } = req.query

  const filter = {
    userId: req.user._id,
  }

  if (search !== undefined) {
    if (typeof search !== 'string' || search.length > 200) {
      return failure(res, 400, 'Invalid search query')
    }

    if (search.trim()) {
      const pattern = escapeRegex(search.trim())

      filter.$or = [
        { company: { $regex: pattern, $options: 'i' } },
        { jobRole: { $regex: pattern, $options: 'i' } },
      ]
    }
  }

  if (status !== undefined && status !== '' && status !== 'All') {
    if (!statuses.includes(status)) {
      return failure(res, 400, 'Invalid application status')
    }

    filter.status = status
  }

  const applications = await Application.find(filter)
    .sort({ createdAt: -1, _id: -1 })

  return success(
    res,
    applications.map(formatApplication),
    'Applications retrieved successfully'
  )
})

// GET /api/applications/:id
router.get('/applications/:id', validateId, async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    userId: req.user._id,
  })

  if (!application) {
    return failure(res, 404, 'Application not found')
  }

  return success(
    res,
    formatApplication(application),
    'Application retrieved successfully'
  )
})

// POST /api/applications
router.post('/applications', async (req, res) => {
  const { data, errors } = validateInput(req.body)

  if (Object.keys(errors).length > 0) {
    return failure(res, 400, 'Validation failed', errors)
  }

  try {
    const application = await Application.create({
      ...data,
      userId: req.user._id,
    })

    return success(
      res,
      formatApplication(application),
      'Application created successfully',
      201
    )
  } catch (error) {
    if (!handleValidationError(error, res)) {
      throw error
    }
  }
})

// PATCH /api/applications/:id
router.patch('/applications/:id', validateId, async (req, res) => {
  const { data, errors } = validateInput(req.body, true)

  if (Object.keys(errors).length > 0) {
    return failure(res, 400, 'Validation failed', errors)
  }

  try {
    const application = await Application.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      { $set: data },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    )

    if (!application) {
      return failure(res, 404, 'Application not found')
    }

    return success(
      res,
      formatApplication(application),
      'Application updated successfully'
    )
  } catch (error) {
    if (!handleValidationError(error, res)) {
      throw error
    }
  }
})

// DELETE /api/applications/:id
router.delete('/applications/:id', validateId, async (req, res) => {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  })

  if (!application) {
    return failure(res, 404, 'Application not found')
  }

  return success(res, null, 'Application deleted successfully')
})

// GET /api/dashboard/stats
router.get('/dashboard/stats', async (req, res) => {
  const [groupedCounts, recentApplications] = await Promise.all([
    Application.aggregate([
      {
        $match: {
          userId: req.user._id,
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),

    Application.find({
      userId: req.user._id,
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(5),
  ])

  const statusCounts = Object.fromEntries(
    statuses.map((status) => [status, 0])
  )

  let totalApplications = 0

  for (const group of groupedCounts) {
    if (Object.hasOwn(statusCounts, group._id)) {
      statusCounts[group._id] = group.count
    }

    totalApplications += group.count
  }

  return res.json({
    success: true,
    data: {
      totalApplications,
      statusCounts,
      recentApplications: recentApplications.map(formatApplication),
    },
  })
})

export default router