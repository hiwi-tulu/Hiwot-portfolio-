import { apiRequest } from './api.js'

export function sendContactMessage(message) {
  return apiRequest('/api/contact', { method: 'POST', body: message })
}
