import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, MessageSquare, Calendar,
  Users, Menu, X, LogOut, ChevronRight, TrendingUp
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { authAPI } from '../../lib/api'
import toast from 'react-hot-toast'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
  { label: 'Analytics', icon: TrendingUp, href: '/admin/analytics' },
  { label: 'Properties', icon: Building2, href: '/admin/properties' },
  { label: 'Enquiries', icon: MessageSquare, href: '/admin/enquiries' },
  { label: 'Bookings', icon: Calendar, href: '/admin/bookings' },
  { label: 'Users', icon: Users, href: '/admin/users' },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = async () => {
    try { await authAPI.logout() } catch (_) {}
    logout()
    toast.success('Logged out')
    navigate('/login')
  }

  const isActive = (href) => {
    if (href === '/admin/dashboard') return location.pathname === '/admin' || location.pathname === '/admin/dashboard'
    return location.pathname.startsWith(href)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} bg-dark-900 min-h-screen transition-all duration-300 flex flex-col z-40 fixed`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-gray-800">
          {sidebarOpen && (
            <Link to="/" className="font-display text-xl text-white">
              Prop<span className="text-accent-400">Elite</span>
            </Link>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="ml-auto text-gray-400 hover:text-white">
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4">
          {navItems.map(({ label, icon: Icon, href }) => {
            const active = isActive(href)
            return (
              <Link key={href} to={href}
                className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                  active ? 'bg-primary-700 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}>
                <Icon size={18} className="shrink-0" />
                {sidebarOpen && <span>{label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* User */}
        <div className="border-t border-gray-800 p-4">
          {sidebarOpen ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-700 flex items-center justify-center text-white text-sm font-bold rounded-full">
                {user?.name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-medium truncate">{user?.name}</p>
                <p className="text-gray-500 text-xs">Administrator</p>
              </div>
              <button onClick={handleLogout} className="text-gray-500 hover:text-white">
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button onClick={handleLogout} className="text-gray-500 hover:text-white mx-auto flex">
              <LogOut size={18} />
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className={`${sidebarOpen ? 'ml-60' : 'ml-16'} flex-1 transition-all duration-300`}>
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 h-16 flex items-center px-6 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>Admin</span>
            {location.pathname !== '/admin' && (
              <>
                <ChevronRight size={12} />
                <span className="text-gray-700 font-medium capitalize">
                  {location.pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') || 'Dashboard'}
                </span>
              </>
            )}
          </div>
          <div className="ml-auto">
            <Link to="/" target="_blank" className="text-xs text-primary-600 hover:underline">
              View Site →
            </Link>
          </div>
        </div>

        {/* Page content */}
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}