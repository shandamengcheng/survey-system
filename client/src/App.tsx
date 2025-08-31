import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Pages - 添加 .tsx 后缀
import HomePage from './pages/HomePage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';
import SurveyListPage from './pages/SurveyListPage.tsx';
import SurveyFillPage from './pages/SurveyFillPage.tsx';
import DashboardPage from './pages/DashboardPage.tsx';
import SurveyManagePage from './pages/SurveyManagePage.tsx';
import SurveyCreatePage from './pages/SurveyCreatePage.tsx';
import SurveyEditPage from './pages/SurveyEditPage.tsx';
import SurveyAnalyticsPage from './pages/SurveyAnalyticsPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import AdminDashboardPage from './pages/AdminDashboardPage.tsx';
import AdminUsersPage from './pages/AdminUsersPage.tsx';
import AdminSettingsPage from './pages/AdminSettingsPage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';

// Components - 添加 .tsx 后缀
import ProtectedRoute from './components/ProtectedRoute.tsx';
import AdminRoute from './components/AdminRoute.tsx';
import Layout from './components/Layout.tsx';
import PublicLayout from './components/PublicLayout.tsx';

// Hooks - 添加 .tsx 后缀
import { useAuthStore } from './stores/authStore.ts';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="surveys" element={<SurveyListPage />} />
              <Route path="survey/:id/fill" element={<SurveyFillPage />} />
              <Route path="login" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
              } />
              <Route path="register" element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />
              } />
            </Route>

            {/* Protected routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="my-surveys" element={<SurveyManagePage />} />
              <Route path="survey/create" element={<SurveyCreatePage />} />
              <Route path="survey/:id/edit" element={<SurveyEditPage />} />
              <Route path="survey/:id/analytics" element={<SurveyAnalyticsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Admin routes */}
            <Route path="/admin" element={
              <AdminRoute>
                <Layout />
              </AdminRoute>
            }>
              <Route index element={<AdminDashboardPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* 404 page */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>

          {/* Toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;