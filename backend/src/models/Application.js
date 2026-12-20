import mongoose from 'mongoose'

export const statuses = [
  'Applied',
  'Reviewed',
  'Response Received',
  'Shortlisted / Further Process',
  'Offer Received',
  'Rejected',
]

function isValidJobLink(value) {
  if (!value) return true
  return /^https?:\/\/[^\s/]+/i.test(value) && URL.canParse(value)
}

function checkCalendarDate(value) {
  // Reject impossible form dates before JavaScript rolls them into the next month.
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
      throw new mongoose.Error.CastError('Date', value, 'applicationDate')
    }
  }
  return value
}

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: { type: String, required: true, trim: true },
    jobRole: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    applicationDate: {
      type: Date,
      required: true,
      default: Date.now,
      set: checkCalendarDate,
    },
    status: { type: String, required: true, enum: statuses, default: 'Applied' },
    jobLink: {
      type: String,
      trim: true,
      validate: {
        validator: isValidJobLink,
        message: 'Enter a valid HTTP or HTTPS URL.',
      },
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true },
)

export default mongoose.model('Application', applicationSchema)
