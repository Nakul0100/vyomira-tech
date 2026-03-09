import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const AI_SERVICE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

const aiApi = axios.create({
  baseURL: AI_SERVICE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor to add JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for 401 handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { firstName: string; lastName: string; email: string; password: string; role?: string }) =>
    api.post('/auth/register', data),
  getCurrentUser: () => api.get('/auth/me'),
  requestPasswordReset: (email: string) =>
    api.post('/auth/password-reset/request', { email }),
  confirmPasswordReset: (token: string, newPassword: string) =>
    api.post('/auth/password-reset/confirm', { token, newPassword }),
};

// Candidate APIs
export const candidateApi = {
  list: (params?: Record<string, string | number>) =>
    api.get('/candidates', { params }),
  get: (id: string) => api.get(`/candidates/${id}`),
  create: (data: Record<string, unknown>) => api.post('/candidates', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/candidates/${id}`, data),
  delete: (id: string) => api.delete(`/candidates/${id}`),
  updateStatus: (id: string, status: string) =>
    api.patch(`/candidates/${id}/status`, null, { params: { status } }),
};

// Resume APIs
export const resumeApi = {
  upload: (candidateId: string, files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return api.post(`/resumes/upload/${candidateId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  bulkUpload: (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return api.post('/resumes/bulk-upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getCandidateResumes: (candidateId: string) =>
    api.get(`/resumes/candidate/${candidateId}`),
};

// Company APIs
export const companyApi = {
  list: (params?: Record<string, string | number>) =>
    api.get('/companies', { params }),
  get: (id: string) => api.get(`/companies/${id}`),
  create: (data: Record<string, unknown>) => api.post('/companies', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/companies/${id}`, data),
  addContact: (companyId: string, data: Record<string, unknown>) =>
    api.post(`/companies/${companyId}/contacts`, data),
  getContacts: (companyId: string) => api.get(`/companies/${companyId}/contacts`),
  addNote: (companyId: string, data: Record<string, unknown>) =>
    api.post(`/companies/${companyId}/notes`, data),
  getNotes: (companyId: string, params?: Record<string, number>) =>
    api.get(`/companies/${companyId}/notes`, { params }),
};

// Job Mandate APIs
export const mandateApi = {
  list: (params?: Record<string, string | number>) =>
    api.get('/mandates', { params }),
  get: (id: string) => api.get(`/mandates/${id}`),
  create: (data: Record<string, unknown>) => api.post('/mandates', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/mandates/${id}`, data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/mandates/${id}/status`, null, { params: { status } }),
};

// Pipeline APIs
export const pipelineApi = {
  addToPipeline: (data: Record<string, unknown>) => api.post('/pipeline', data),
  updateStage: (entryId: string, stage: string, notes?: string) =>
    api.patch(`/pipeline/${entryId}/stage`, null, { params: { stage, notes } }),
  getByMandate: (mandateId: string) => api.get(`/pipeline/mandate/${mandateId}`),
  getKanban: (mandateId: string) => api.get(`/pipeline/mandate/${mandateId}/kanban`),
  getCandidatePipelines: (candidateId: string) =>
    api.get(`/pipeline/candidate/${candidateId}`),
};

// Dashboard API
export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

// Student & Portfolio APIs
export const studentApi = {
  list: (params?: Record<string, string | number>) =>
    api.get('/students', { params }),
  get: (id: string) => api.get(`/students/${id}`),
  create: (data: Record<string, unknown>) => api.post('/students', data),
  createPortfolio: (studentId: string, data: Record<string, unknown>) =>
    api.post(`/students/${studentId}/portfolio`, data),
  publishPortfolio: (studentId: string) =>
    api.post(`/students/${studentId}/portfolio/publish`),
  getPublicPortfolio: (slug: string) => api.get(`/portfolio/public/${slug}`),
};

// AI Service APIs
export const aiApi2 = {
  parseResume: (resumeText: string) =>
    aiApi.post('/api/v1/parse-resume', { resume_text: resumeText }),
  parseResumeFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return aiApi.post('/api/v1/parse-resume-file', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  matchJob: (resumeText: string, jobDescription: string, requiredSkills: string[]) =>
    aiApi.post('/api/v1/match-job', {
      resume_text: resumeText,
      job_description: jobDescription,
      required_skills: requiredSkills,
    }),
  semanticSearch: (query: string, topK: number = 10) =>
    aiApi.post('/api/v1/semantic-search', { query, top_k: topK }),
  detectFluff: (resumeText: string, experienceYears?: number) =>
    aiApi.post('/api/v1/detect-fluff', {
      resume_text: resumeText,
      experience_years: experienceYears,
    }),
  generateScreeningKit: (resumeText: string, jobDescription?: string, numQuestions: number = 5) =>
    aiApi.post('/api/v1/screening-kit', {
      resume_text: resumeText,
      job_description: jobDescription,
      num_questions: numQuestions,
    }),
};

export default api;
