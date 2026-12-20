import { apiRequest } from './api.js'

export const dashboardService = {
  async stats() {
    const response = await apiRequest('/dashboard/stats')
    return response.data
  },
}