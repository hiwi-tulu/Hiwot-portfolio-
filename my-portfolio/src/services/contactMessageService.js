import { apiRequest } from './api.js'

export function fetchContactMessages(request = apiRequest, { limit = 50, offset = 0 } = {}) {
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) })
  return request(`/api/admin/contact-messages?${query}`)
}

export function updateContactMessageStatus(messageId, status, request = apiRequest) {
  return request(`/api/admin/contact-messages/${messageId}/status`, {
    method: 'PATCH',
    body: { status },
  })
}
