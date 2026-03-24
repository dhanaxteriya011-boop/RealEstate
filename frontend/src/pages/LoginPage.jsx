import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { authAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()
  const [showPwd, setShowPwd] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const onSubmit = async (data) => {
    try {
      const res = await authAPI.login(data)
      setAuth(res.data.user, res.data.token)
      toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}!`)
      navigate(res.data.user.role === 'admin' ? '/admin' : from, { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-center bg-dark-900 w-1/2 p-16">
        <Link to="/" className="font-display text-3xl text-white mb-2">Prop<span className="text-accent-400">Elite</span></Link>
        <p className="text-gray-400 text-sm mb-16">India's Premier Commercial Real Estate Platform</p>
        <h2 className="font-display text-4xl text-white mb-4 leading-tight">
          Find Your Perfect<br />Office Space Today
        </h2>
        <p className="text-gray-400 leading-relaxed mb-10">
          Access 500+ Grade A commercial properties across 12 major cities.
          Schedule viewings, save favorites, and connect with advisors — all in one place.
        </p>
        <div className="flex gap-8 text-center">
          {[['500+', 'Properties'], ['12', 'Cities'], ['2,400+', 'Clients']].map(([v, l]) => (
            <div key={l}>
              <div className="font-display text-2xl text-white mb-1">{v}</div>
              <div className="text-gray-500 text-xs">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <Link to="/" className="font-display text-2xl text-dark-900">Prop<span className="text-accent-400">Elite</span></Link>
          </div>
          <h1 className="font-display text-3xl text-dark-800 mb-1">Welcome back</h1>
          <p className="text-gray-500 text-sm mb-8">Sign in to your account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Email Address</label>
              <input {...register('email', { required: 'Email is required' })}
                type="email" placeholder="you@example.com" className="input-field w-full" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Password</label>
              <div className="relative">
                <input {...register('password', { required: 'Password is required' })}
                  type={showPwd ? 'text' : 'password'} placeholder="••••••••" className="input-field w-full pr-10" />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting}
              className="w-full btn-primary py-3.5 font-semibold disabled:opacity-50">
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4 p-4 bg-blue-50 border border-blue-100 text-xs text-blue-700 rounded-xl">
            <p className="font-semibold mb-1">Demo Credentials:</p>
            <p>Admin: admin@propelite.com / admin123</p>
            <p>User: user@propelite.com / user123</p>
          </div>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-700 font-medium hover:underline">Register here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}