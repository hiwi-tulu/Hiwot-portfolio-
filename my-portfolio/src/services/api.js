const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')

export function resolveApiUrl(path) {
  if (!API_BASE_URL) {
    throw new ApiError('Set VITE_API_BASE_URL in the frontend .env file.')
  }
  return /^https?:\/\//i.test(path)
    ? path
    : `${API_BASE_URL}/${path.replace(/^\/+/, '')}`
}

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function getErrorMessage(detail, status) {
  if (status >= 500) {
    return 'The server could not complete the request. Please try again later.'
  }
  if (status === 403) {
    return 'You do not have permission to complete this request.'
  }
  if (status === 401) {
    return 'Your administrator session has expired. Please sign in again.'
  }
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : ''
        return field ? `${field}: ${item.msg}` : item.msg
      })
      .join(' ')
  }
  return 'The request could not be completed. Please try again.'
}

export async function apiRequest(
  path,
  { body, headers: requestHeaders, method = 'GET', onUnauthorized, token } = {},
) {
  const headers = new Headers(requestHeaders)
  let requestBody = body

  if (body instanceof URLSearchParams) {
    headers.set('Content-Type', 'application/x-www-form-urlencoded;charset=UTF-8')
  } else if (body instanceof FormData) {
    requestBody = body
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
    requestBody = JSON.stringify(body)
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response
  try {
    response = await fetch(resolveApiUrl(path), {
      method,
      headers,
      body: requestBody,
    })
  } catch {
    throw new ApiError('Unable to reach the portfolio server. Check that the backend is running.')
  }

  let result = null
  const responseText = await response.text()
  if (responseText) {
    try {
      result = JSON.parse(responseText)
    } catch {
      result = { detail: responseText }
    }
  }

  if (!response.ok) {
    if (response.status === 401) onUnauthorized?.()
    throw new ApiError(getErrorMessage(result?.detail, response.status), response.status)
  }

  return result
}
