const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

function getTokens() {
  return {
    access: localStorage.getItem('access_token'),
    refresh: localStorage.getItem('refresh_token'),
  }
}

function setTokens(access, refresh) {
  localStorage.setItem('access_token', access)
  if (refresh) localStorage.setItem('refresh_token', refresh)
}

export function clearTokens() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

async function refreshAccessToken() {
  const { refresh } = getTokens()
  if (!refresh) throw new Error('로그인이 필요합니다.')

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refresh }),
  })
  if (!res.ok) throw new Error('세션이 만료되었습니다. 다시 로그인해주세요.')
  const data = await res.json()
  setTokens(data.access_token, data.refresh_token)
  return data.access_token
}

async function request(path, { method = 'GET', body, auth = true, retry = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const { access } = getTokens()
    if (access) headers['Authorization'] = `Bearer ${access}`
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (res.status === 401 && auth && retry) {
    try {
      await refreshAccessToken()
      return request(path, { method, body, auth, retry: false })
    } catch (e) {
      clearTokens()
      window.location.href = '/login'
      throw e
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `요청이 실패했습니다 (${res.status})`)
  }

  if (res.status === 204) return null
  return res.json()
}

export const api = {
  signup: (data) => request('/auth/signup', { method: 'POST', body: data, auth: false }),
  login: async (data) => {
    const result = await request('/auth/login', { method: 'POST', body: data, auth: false })
    setTokens(result.access_token, result.refresh_token)
    return result
  },
  logout: () => {
    clearTokens()
  },

  listRecords: () => request('/records'),
  getRecord: (id) => request(`/records/${id}`),
  createRecord: (data) => request('/records', { method: 'POST', body: data }),
  updateRecord: (id, data) => request(`/records/${id}`, { method: 'PUT', body: data }),
  deleteRecord: (id) => request(`/records/${id}`, { method: 'DELETE' }),

  generateReportCard: (data) =>
    request('/generate/report-card', { method: 'POST', body: data }),
}

export function isLoggedIn() {
  return !!getTokens().access
}
