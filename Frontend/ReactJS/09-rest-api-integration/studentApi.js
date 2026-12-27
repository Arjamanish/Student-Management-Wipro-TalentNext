import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/students';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 8000
});

export const studentApi = {
  getBaseUrl: () => API_BASE_URL,
  getAll: async (query = '') => {
    const params = query.trim() ? { q: query.trim() } : undefined;
    const response = await apiClient.get('', { params });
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
