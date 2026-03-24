import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { authAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm()
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const onSubmit = async (data) => {
    try {
      const res = await authAPI.register(data)
      setAuth(res.data.user, res.data.token)
      toast.success('Account created!')
      navigate('/')
    } catch (err) {
      const errs = err.response?.data?.errors
      if (errs) Object.values(errs).forEach(msgs => toast.error(msgs[0]))
      else toast.error('Registration failed')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pt-24">
      <div className="w-full max-w-md bg-white border border-gray-100 p-8 shadow-sm rounded-2xl">
        <div className="mb-8">
          <Link to="/" className="font-display text-2xl text-dark-900 block mb-4">Prop<span className="text-accent-400">Elite</span></Link>
          <h1 className="font-display text-2xl text-dark-800 mb-1">Create Account</h1>
          <p className="text-gray-500 text-sm">Join PropElite to save properties and track enquiries</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Full Name *</label>
              <input {...register('name', { required: true })} placeholder="John Doe" className="input-field w-full" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Phone</label>
              <input {...register('phone')} placeholder="+91-XXXXX" className="input-field w-full" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Email *</label>
            <input {...register('email', { required: true })} type="email" className="input-field w-full" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Company</label>
            <input {...register('company')} placeholder="Your company (optional)" className="input-field w-full" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Password *</label>
            <input {...register('password', { required: true, minLength: 8 })} type="password" placeholder="Min 8 characters" className="input-field w-full" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Confirm Password *</label>
            <input
              {...register('password_confirmation', {
                validate: v => v === watch('password') || 'Passwords do not match'
              })}
              type="password" className="input-field w-full"
            />
            {errors.password_confirmation && (
              <p className="text-red-500 text-xs mt-1">{errors.password_confirmation.message}</p>
            )}
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full btn-primary py-3 font-semibold disabled:opacity-50">
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-700 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}