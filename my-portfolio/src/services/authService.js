import { apiRequest } from './api.js'

export function loginAdmin(username, password) {
  const form = new URLSearchParams({ username, password })
  return apiRequest('/api/auth/login', { method: 'POST', body: form })
}

export function fetchCurrentAdmin(token) {
  return apiRequest('/api/auth/me', { token })
}
