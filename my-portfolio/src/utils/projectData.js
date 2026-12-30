export function getProjectTechnologies(value) {
  const entries = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[,;\n]/)
      : []

  return [...new Set(entries.map((entry) => String(entry).trim()).filter(Boolean))]
}

export function getProjectGitHubUrl(project) {
  return project.github_url ?? project.githubUrl ?? ''
}

export function getProjectDemoUrl(project) {
  return project.demo_url ?? project.liveDemoUrl ?? ''
}

export function getProjectImageUrl(project) {
  const image = typeof project.image === 'string' ? project.image.trim() : ''
  if (!image) return ''

  try {
    const url = new URL(image)
    return ['http:', 'https:'].includes(url.protocol) ? image : ''
  } catch {
    return /^(\/(?!\/)|\.{1,2}\/)/.test(image) ? image : ''
  }
}

export function getExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return ''

  try {
    const url = new URL(value.trim())
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}
