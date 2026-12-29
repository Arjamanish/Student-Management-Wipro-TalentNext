import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/students';
const API_ROOT = API_BASE_URL.replace(/\/api\/students\/?$/, '');
const AUTH_BASE_URL = import.meta.env.VITE_AUTH_BASE_URL || 'http://localhost:8085/api/auth';

let memoryCsrfToken = '';

function readCookie(name) {
  if (typeof document === 'undefined' || !document.cookie) {
    return '';
  }
  const match = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

function getCsrfToken() {
  return readCookie('SH_CSRF_TOKEN') || memoryCsrfToken;
}

function attachSecurityInterceptors(instance) {
  instance.interceptors.request.use((config) => {
    const method = (config.method || 'get').toLowerCase();
    if (['post', 'put', 'patch', 'delete'].includes(method)) {
      const csrfToken = getCsrfToken();
      if (csrfToken) {
        config.headers['X-CSRF-TOKEN'] = csrfToken;
      }
    }
    return config;
  });

  instance.interceptors.response.use((response) => {
    const headerToken = response.headers?.['x-csrf-token'];
    if (headerToken) {
      memoryCsrfToken = headerToken;
    }
    return response;
  });
  return instance;
}

const apiClient = attachSecurityInterceptors(
  axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
    timeout: 8000
  })
);

const gatewayClient = attachSecurityInterceptors(
  axios.create({
    baseURL: API_ROOT,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
    timeout: 8000
  })
);

const authClient = attachSecurityInterceptors(
  axios.create({
    baseURL: AUTH_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
    timeout: 8000
  })
);

export function formatApiError(err, fallbackMessage) {
  const status = err?.response?.status;
  const serverMsg = err?.response?.data?.message;
  if (status === 401) {
    return serverMsg || 'Advisor sign-in is required before making changes. Please sign in via Advisors Login.';
  }
  if (status === 403) {
    return serverMsg || 'Action blocked by advisor role or security validation.';
  }
  return serverMsg || fallbackMessage;
}

export const studentApi = {
  getBaseUrl: () => API_BASE_URL,
  getAll: async (query = '') => {
    const params = query.trim() ? { q: query.trim() } : undefined;
    const response = await apiClient.get('', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/${id}`);
    return response.data;
  },
  create: async (student) => {
    const response = await apiClient.post('', student);
    return response.data;
  },
  update: async (id, student) => {
    const response = await apiClient.put(`/${id}`, student);
    return response.data;
  },
  remove: async (id) => {
    await apiClient.delete(`/${id}`);
  }
};

export const courseApi = {
  getAll: async () => {
    const response = await gatewayClient.get('/api/courses');
    return response.data;
  },
  getById: async (id) => {
    const response = await gatewayClient.get(`/api/courses/${id}`);
    return response.data;
  },
  create: async (course) => {
    const response = await gatewayClient.post('/api/courses', course);
    return response.data;
  }
};

export const marksApi = {
  getAll: async () => {
    const response = await gatewayClient.get('/api/marks');
    return response.data;
  },
  create: async (record) => {
    const response = await gatewayClient.post('/api/marks', record);
    return response.data;
  },
  getStudentDetails: async (studentId) => {
    const response = await gatewayClient.get(`/api/marks/student/${studentId}/details`);
    return response.data;
  }
};

export const authApi = {
  getSession: async () => {
    const response = await authClient.get('/session');
    return response.data;
  },
  login: async (credentials) => {
    const response = await authClient.post('/login', credentials);
    return response.data;
  },
  register: async (payload) => {
    const response = await authClient.post('/register', payload);
    return response.data;
  },
  logout: async () => {
    const response = await authClient.post('/logout');
    return response.data;
  },
  updateProfile: async (payload) => {
    const response = await authClient.put('/profile', payload);
    return response.data;
  },
  changePassword: async (payload) => {
    const response = await authClient.post('/change-password', payload);
    return response.data;
  }
};
