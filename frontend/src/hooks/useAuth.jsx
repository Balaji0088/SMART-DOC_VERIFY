import { createContext, useContext, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

// Parse FastAPI / Pydantic error responses into a readable string
function parseApiError(err) {
  const data = err.response?.data;
  if (!data) return 'Network error — is the backend running on port 8000?';

  // Pydantic validation errors return { detail: [ {loc, msg, type}, ... ] }
  if (Array.isArray(data.detail)) {
    return data.detail.map(e => {
      const field = e.loc?.slice(1).join('.') || 'field';
      return `${field}: ${e.msg}`;
    }).join(' | ');
  }

  // Standard FastAPI HTTPException: { detail: "string" }
  if (typeof data.detail === 'string') return data.detail;

  return JSON.stringify(data);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await authAPI.login({ username: username.toLowerCase().trim(), password });
      const { access_token, user: userData } = res.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return { success: false, error: parseApiError(err) };
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const payload = {
        username: data.username.toLowerCase().trim(),
        email: data.email.trim(),
        full_name: data.full_name.trim(),
        password: data.password,
      };
      const res = await authAPI.register(payload);
      return { success: true, user: res.data };
    } catch (err) {
      return { success: false, error: parseApiError(err) };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
