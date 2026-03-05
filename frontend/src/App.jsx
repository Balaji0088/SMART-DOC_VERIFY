import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import ErrorBoundary from './components/ErrorBoundary';

import Home from './pages/Home';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/UploadPage';
import ResultPage from './pages/ResultPage';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0F2548',
                color: '#e2e8f0',
                border: '1px solid rgba(0,229,255,0.2)',
                fontFamily: "'Exo 2', sans-serif",
                fontSize: '13px',
              },
              success: { iconTheme: { primary: '#00E396', secondary: '#0F2548' } },
              error: {
                iconTheme: { primary: '#FF4560', secondary: '#0F2548' },
                duration: 6000,
              },
            }}
          />

          <Routes>
            {/* ── Public ── */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />

            {/* ── Protected (with sidebar layout) ── */}
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/upload/image" element={<UploadPage type="image" />} />
              <Route path="/upload/printed" element={<UploadPage type="printed" />} />
              <Route path="/upload/handwritten" element={<UploadPage type="handwritten" />} />

              {/* Result page lives inside layout so sidebar stays visible */}
              <Route
                path="/result"
                element={
                  <ErrorBoundary>
                    <ResultPage />
                  </ErrorBoundary>
                }
              />

              <Route path="/history" element={<Dashboard />} />

              {/* ── Admin ── */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
