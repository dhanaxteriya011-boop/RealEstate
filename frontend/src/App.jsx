import { Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'

// Public layout components
import Footer from './components/Footer'
import Navbar from './components/Navbar'

// Public pages
import HomePage from './pages/HomePage'
import PropertiesPage from './pages/PropertiesPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import UserDashboardPage from './pages/UserDashboardPage'

// Admin pages
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminProperties from './pages/admin/AdminProperties'
import AdminAddProperty from './pages/admin/AdminAddProperty'
import AdminEditProperty from './pages/admin/AdminEditProperty'
import AdminEnquiries from './pages/admin/AdminEnquiries'
import AdminBookings from './pages/admin/AdminBookings'
import AdminUsers from './pages/admin/AdminUsers'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

function ProtectedRoute() {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

function AdminRoute() {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '12px', padding: '14px 16px', fontSize: '14px' },
            success: { iconTheme: { primary: '#1a3df5', secondary: '#fff' } },
          }}
        />
        <Suspense fallback={<PageLoader />}>
          <Routes>

            {/* ── Public ── */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/properties" element={<PropertiesPage />} />
              <Route path="/properties/:id" element={<PropertyDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Auth-required */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<UserDashboardPage />} />
              </Route>
            </Route>

            {/* ── Admin ── */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="properties" element={<AdminProperties />} />
                <Route path="properties/add" element={<AdminAddProperty />} />
                <Route path="properties/:id/edit" element={<AdminEditProperty />} />
                <Route path="enquiries" element={<AdminEnquiries />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="users" element={<AdminUsers />} />
              </Route>
            </Route>

            {/* ── 404 ── */}
            <Route path="*" element={
              <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center p-6">
                <div className="text-9xl font-black text-primary-600/10">404</div>
                <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
                <p className="text-gray-500">The page you're looking for doesn't exist.</p>
                <a href="/" className="btn-primary mt-2">Back to Home</a>
              </div>
            } />

          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  )
}