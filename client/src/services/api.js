// API Service for EvalTrack Client
// Handles all backend API calls

const API_BASE_URL = 'http://localhost:5000/api';

// Helper function for fetch requests
async function apiCall(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API Error');
  }

  return await response.json();
}

// Authentication API
export const authAPI = {
  login: (email, password) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  register: (name, email, password) =>
    apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    })
};

// Students API
export const studentsAPI = {
  getAll: () => apiCall('/students'),

  getById: (id) => apiCall(`/students/${id}`),

  search: (query) => apiCall(`/students/search/${encodeURIComponent(query)}`),

  getGrades: (id) => apiCall(`/students/${id}/grades`),

  saveGrade: (data) =>
    apiCall('/grades', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  create: (data) =>
    apiCall('/students', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (id, data) =>
    apiCall(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
};

// Courses API
export const coursesAPI = {
  getAll: () => apiCall('/courses'),

  getByCode: (code) => apiCall(`/courses/${code}`),

  create: (data) =>
    apiCall('/courses', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (code, data) =>
    apiCall(`/courses/${code}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  delete: (code) =>
    apiCall(`/courses/${code}`, {
      method: 'DELETE'
    })
};

// Users API
export const usersAPI = {
  getAll: () => apiCall('/users'),

  getById: (id) => apiCall(`/users/${id}`),

  create: (data) =>
    apiCall('/users', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (id, data) =>
    apiCall(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  delete: (id) =>
    apiCall(`/users/${id}`, {
      method: 'DELETE'
    })
};

// Programs API
export const programsAPI = {
  getAll: () => apiCall('/programs'),

  getByCode: (code) => apiCall(`/programs/${code}`),

  create: (data) =>
    apiCall('/programs', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (code, data) =>
    apiCall(`/programs/${code}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
};

export default {
  authAPI,
  studentsAPI,
  coursesAPI,
  usersAPI,
  programsAPI
};
