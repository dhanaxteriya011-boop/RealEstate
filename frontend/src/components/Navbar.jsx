// ============================================================
// FILE: src/components/Navbar.jsx
// ============================================================
import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ChevronDown, User, Heart, LogOut, Settings, Building2 } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { authAPI } from '../lib/api'
import toast from 'react-hot-toast'

const navLinks = [
  { label: 'Commercial', href: '/properties?type=office', children: [
    { label: 'Office Space', href: '/properties?type=office' },
    { label: 'Retail', href: '/properties?type=retail' },
    { label: 'Industrial', href: '/properties?type=industrial' },
    { label: 'Commercial', href: '/properties?type=commercial' },
  ]},
  { label: 'For Rent', href: '/properties/rent' },
  { label: 'For Sale', href: '/properties/sale' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const { isAuthenticated, user, logout, isAdmin } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = async () => {
    try { await authAPI.logout() } catch (_) {}
    logout()
    toast.success('Logged out')
    navigate('/')
  }

  const navBg = (!isHome || scrolled) ? 'bg-white shadow-md border-b border-gray-100' : 'bg-transparent'
  const textColor = (!isHome || scrolled) ? 'text-gray-800' : 'text-white'
  const logoColor = (!isHome || scrolled) ? 'text-primary-800' : 'text-white'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className={`font-display text-2xl font-bold ${logoColor} tracking-tight`}>
            Prop<span className="text-accent-400">Elite</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <div key={link.label} className="relative group"
                onMouseEnter={() => link.children && setActiveDropdown(link.label)}
                onMouseLeave={() => setActiveDropdown(null)}>
                <Link to={link.href}
                  className={`flex items-center gap-1 text-sm font-medium tracking-wide hover:text-primary-600 transition-colors ${textColor}`}>
                  {link.label}
                  {link.children && <ChevronDown size={14} />}
                </Link>
                {link.children && activeDropdown === link.label && (
                  <div className="absolute top-full left-0 mt-1 bg-white shadow-xl border border-gray-100 min-w-48 py-2 animate-fade-in">
                    {link.children.map(child => (
                      <Link key={child.label} to={child.href}
                        className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors">
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Auth Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={`flex items-center gap-2 text-sm font-medium ${textColor} hover:text-primary-600`}>
                  <div className="w-8 h-8 bg-primary-700 text-white flex items-center justify-center text-xs font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  {user?.name?.split(' ')[0]}
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 bg-white shadow-xl border border-gray-100 min-w-52 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-medium text-sm text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    {isAdmin() && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm text-primary-700 hover:bg-primary-50">
                        <Settings size={14} /> Admin Panel
                      </Link>
                    )}
                    <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                      <User size={14} /> My Dashboard
                    </Link>
                    <Link to="/dashboard?tab=favorites" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                      <Heart size={14} /> Saved Properties
                    </Link>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className={`text-sm font-medium ${textColor} hover:text-primary-600 transition-colors`}>Login</Link>
                <Link to="/register" className="btn-primary text-xs tracking-widest uppercase">Register</Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className={`lg:hidden ${textColor}`}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link key={link.label} to={link.href} onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-700">
                {link.label}
              </Link>
            ))}
            <div className="border-t border-gray-100 pt-3 mt-3 px-4 space-y-2">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-gray-700">My Dashboard</Link>
                  {isAdmin() && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-primary-700">Admin Panel</Link>}
                  <button onClick={handleLogout} className="block py-2 text-sm text-red-600">Logout</button>
                </>
              ) : (
                <div className="flex gap-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline text-xs flex-1 text-center">Login</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-xs flex-1 text-center">Register</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
