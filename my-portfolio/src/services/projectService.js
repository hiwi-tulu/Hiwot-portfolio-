import { apiRequest } from './api.js'

export function fetchProjects(request = apiRequest) {
  return request('/api/projects')
}

export function fetchProject(projectId, request = apiRequest) {
  return request(`/api/projects/${projectId}`)
}

export function createProject(project, request = apiRequest) {
  return request('/api/admin/projects', { method: 'POST', body: project })
}

export function updateProject(projectId, project, request = apiRequest) {
  return request(`/api/admin/projects/${projectId}`, {
    method: 'PUT',
    body: project,
  })
}

export function deleteProject(projectId, request = apiRequest) {
  return request(`/api/admin/projects/${projectId}`, { method: 'DELETE' })
}
