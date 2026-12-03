import axios from 'axios'

const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
})

// Attach JWT token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  me: () => api.get('/auth/me'),
}

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
}

// Mines
export const minesAPI = {
  getAll: (params) => api.get('/mines/', { params }),
  getById: (id) => api.get(`/mines/${id}`),
  getRiskScore: (id) => api.get(`/mines/${id}/risk-score`),
  getComplianceForecast: (id) => api.get(`/mines/${id}/compliance-forecast`),
  getSummary: (id) => api.get(`/mines/${id}/summary`),
}

// Compliance
export const complianceAPI = {
  getAll: (params) => api.get('/compliance/', { params }),
  getSummary: (mine_id) => api.get('/compliance/summary', { params: { mine_id } }),
  updateStatus: (id, status) => api.patch(`/compliance/${id}/status`, { status }),
  uploadEvidence: (id) => api.patch(`/compliance/${id}/evidence`),
}

// Inspections
export const inspectionsAPI = {
  getAll: (params) => api.get('/inspections/', { params }),
  getSummary: () => api.get('/inspections/summary'),
  getFindings: (id) => api.get(`/inspections/${id}/findings`),
}

// Safety
export const safetyAPI = {
  getAll: (params) => api.get('/safety/', { params }),
  getSummary: (mine_id) => api.get('/safety/summary', { params: { mine_id } }),
  getHotspots: (mine_id) => api.get('/safety/hotspots', { params: { mine_id } }),
}

// Environment
export const environmentAPI = {
  getReadings: (params) => api.get('/environment/readings', { params }),
  getSummary: (mine_id) => api.get('/environment/summary', { params: { mine_id } }),
  getTrend: (params) => api.get('/environment/trend', { params }),
}

// Contractors
export const contractorsAPI = {
  getAll: (params) => api.get('/contractors/', { params }),
  getSummary: () => api.get('/contractors/summary'),
}

// Workers
export const workersAPI = {
  getAll: (params) => api.get('/workers/', { params }),
  getSummary: (mine_id) => api.get('/workers/summary', { params: { mine_id } }),
}

// Production
export const productionAPI = {
  getAll: (params) => api.get('/production/', { params }),
  getSummary: (mine_id) => api.get('/production/summary', { params: { mine_id } }),
}

// Grievances
export const grievancesAPI = {
  getAll: (params) => api.get('/grievances/', { params }),
  create: (data) => api.post('/grievances/', data),
}

// Corrective Actions
export const actionsAPI = {
  getAll: (params) => api.get('/corrective-actions/', { params }),
  getSummary: () => api.get('/corrective-actions/summary'),
  updateStatus: (id, status) => api.patch(`/corrective-actions/${id}/status`, null, { params: { status } }),
}

// Alerts
export const alertsAPI = {
  getAll: (params) => api.get('/alerts/', { params }),
  acknowledge: (id) => api.patch(`/alerts/${id}/acknowledge`),
  resolve: (id) => api.patch(`/alerts/${id}/resolve`),
}

// AI
export const aiAPI = {
  getInsights: (mine_id) => api.get('/ai/insights', { params: { mine_id } }),
  getOrgRisk: () => api.get('/ai/org-risk'),
  getMineRisk: (mine_id) => api.get(`/ai/mine-risk/${mine_id}`),
  queryKnowledge: (question, mine_id) => api.post('/ai/knowledge-query', { question, mine_id }),
  getAgentStatus: () => api.get('/ai/agents/status'),
  generateReport: (report_type, mine_id) => api.get('/ai/reports/generate', { params: { report_type, mine_id } }),
}

export default api
