import axios from 'axios';

// 使用环境变量或默认值
// 开发环境: 使用相对路径（通过Vite代理）
// 生产环境: 使用公网IP或环境变量配置的URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 
                     (import.meta.env.PROD ? 'http://98.159.109.110:3000/api' : '/api');

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add a request interceptor to add the token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const login = (username, password) => api.post('/auth/login', { username, password });
export const register = (username, password) => api.post('/auth/register', { username, password });

export const getTasks = () => api.get('/tasks');
export const createTask = (task) => api.post('/tasks', task);
export const updateTask = (id, task) => api.put(`/tasks/${id}`, task); // Add update task
export const toggleTask = (id) => api.patch(`/tasks/${id}/toggle`);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

export const getCourses = () => api.get('/courses');
export const createCourse = (course) => api.post('/courses', course);
export const deleteCourse = (id) => api.delete(`/courses/${id}`);

// Contacts API
export const getContacts = () => api.get('/contacts');
export const createContact = (contact) => api.post('/contacts', contact);
export const updateContact = (id, contact) => api.put(`/contacts/${id}`, contact);
export const deleteContact = (id) => api.delete(`/contacts/${id}`);

// Thoughts API
export const getThoughts = () => api.get('/thoughts');
export const createThought = (thought) => api.post('/thoughts', thought);
export const deleteThought = (id) => api.delete(`/thoughts/${id}`);

// User API
export const getUser = () => api.get('/user/me');
export const updateUser = (data) => api.put('/user/me', data);

export default api;
