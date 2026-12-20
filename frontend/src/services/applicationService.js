import { apiRequest } from './api.js'

function preparePayload(payload) {
  const fields = [
    'company',
    'jobRole',
    'location',
    'applicationDate',
    'status',
    'jobLink',
    'notes',
  ]

  return Object.fromEntries(
    fields
      .filter((field) => Object.hasOwn(payload, field))
      .map((field) => [field, payload[field]])
  )
}

export const applicationService = {
  async list(_userId, { search = '', status = '' } = {}) {
    const params = new URLSearchParams()

    if (search.trim()) {
      params.set('search', search.trim())
    }

    if (status && status !== 'All') {
      params.set('status', status)
    }

    const query = params.toString()

    const response = await apiRequest(
      `/applications${query ? `?${query}` : ''}`
    )

    return response.data
  },

  async get(_userId, id) {
    const response = await apiRequest(
      `/applications/${encodeURIComponent(id)}`
    )

    return response.data
  },

  async create(_userId, payload) {
    const response = await apiRequest('/applications', {
      method: 'POST',
      body: JSON.stringify(preparePayload(payload)),
    })

    return response.data
  },

  async update(_userId, id, payload) {
    const response = await apiRequest(
      `/applications/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(preparePayload(payload)),
      }
    )

    return response.data
  },

  async remove(_userId, id) {
    await apiRequest(
      `/applications/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      }
    )
  },
}