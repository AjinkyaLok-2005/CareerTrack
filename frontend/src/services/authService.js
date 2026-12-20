import { apiRequest } from './api.js'

export const authService = {
  async me() {
    try {
      const response = await apiRequest('/auth/me')
      return response.user
    } catch (error) {
      if (error.status === 401) {
        return null
      }

      throw error
    }
  },

  async login({ email, password }) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    return response.user
  },

  async register({ name, email, password }) {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })

    return response.user
  },

  async logout() {
    await apiRequest('/auth/logout', {
      method: 'POST',
    })
  },
}