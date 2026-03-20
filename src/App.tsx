import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { useThemeStore } from './stores/themeStore';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardLayout from './components/layout/DashboardLayout';
import TodayView from './pages/TodayView';
import UpcomingView from './pages/UpcomingView';
import CompletedView from './pages/CompletedView';
import AllTasksView from './pages/AllTasksView';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const currentUser = useAuthStore((s) => s.currentUser);
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const currentUser = useAuthStore((s) => s.currentUser);
  if (currentUser) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  const loadSession = useAuthStore((s) => s.loadSession);
  const loadTheme = useThemeStore((s) => s.loadTheme);

  useEffect(() => {
    loadSession();
    loadTheme();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route
          path="/dashboard"
          element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}
        >
          <Route index element={<TodayView />} />
          <Route path="today" element={<TodayView />} />
          <Route path="upcoming" element={<UpcomingView />} />
          <Route path="completed" element={<CompletedView />} />
          <Route path="all" element={<AllTasksView />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
