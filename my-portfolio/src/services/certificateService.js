import { apiRequest, resolveApiUrl } from './api.js'

export async function fetchCertificates(request = apiRequest) {
  const certificates = await request('/api/certificates')
  return certificates.map((certificate) => ({
    ...certificate,
    file_url: resolveApiUrl(certificate.file_url),
  }))
}

export function createCertificate(formData, request = apiRequest) {
  return request('/api/admin/certificates', {
    method: 'POST',
    body: formData,
  })
}

export function updateCertificate(certificateId, formData, request = apiRequest) {
  return request(`/api/admin/certificates/${certificateId}`, {
    method: 'PUT',
    body: formData,
  })
}

export function deleteCertificate(certificateId, request = apiRequest) {
  return request(`/api/admin/certificates/${certificateId}`, {
    method: 'DELETE',
  })
}
