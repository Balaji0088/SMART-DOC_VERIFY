import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 90000, // 90s — OCR can be slow on first run
});

// ── Attach JWT to every request ──────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Global response interceptor ──────────────────────────────
// IMPORTANT: Only redirect to /login on 401 for AUTH endpoints.
// Redirecting on a 401 from a file-upload endpoint causes the
// blank page bug — the navigate() fires mid-upload and the
// result state is never set.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    const is401 = err.response?.status === 401;
    const isAuthEndpoint = url.includes('/auth/');

    if (is401 && isAuthEndpoint) {
      // Only clear session and redirect when the auth endpoints reject us
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    // For all other 401s (expired token on verify endpoints),
    // let the caller handle it — they will show an error message,
    // NOT a blank page.
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  profile: () => api.get('/auth/profile'),
};

// ── Verification ─────────────────────────────────────────────
// NOTE: Do NOT manually set Content-Type for FormData.
// Axios sets it automatically with the correct multipart boundary.
// Setting it manually breaks the boundary and causes 422 errors.
export const verifyAPI = {
  image: (file, onUploadProgress) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/verify/image/', form, { onUploadProgress });
  },
  printed: (file, onUploadProgress) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/verify/printed/', form, { onUploadProgress });
  },
  handwritten: (file, onUploadProgress) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/verify/handwritten/', form, { onUploadProgress });
  },
};

// ── Admin ─────────────────────────────────────────────────────
export const adminAPI = {
  analytics: () => api.get('/admin/analytics'),
  documents: (skip = 0, limit = 50) =>
    api.get(`/admin/documents?skip=${skip}&limit=${limit}`),
  users: () => api.get('/admin/users'),
};

export default api;
