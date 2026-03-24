import { X, Calendar, Clock } from 'lucide-react'
import { useState } from 'react'
import { bookingAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export function BookingModal({ property, onClose }) {
  const { isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const [date, setDate] = useState('')
  const [time, setTime] = useState('10:00')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isAuthenticated) return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white p-8 max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
        <Calendar size={40} className="mx-auto text-primary-600 mb-4" />
        <h3 className="font-display text-xl mb-2">Login Required</h3>
        <p className="text-gray-500 text-sm mb-6">Please login to schedule a property viewing.</p>
        <button onClick={() => navigate('/login')} className="btn-primary w-full">Login Now</button>
      </div>
    </div>
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await bookingAPI.create({
        property_id: property.id,
        viewing_date: `${date}T${time}:00`,
        notes
      })
      toast.success('Viewing scheduled! We\'ll confirm shortly.')
      onClose()
    } catch { toast.error('Failed to schedule viewing') }
    finally { setLoading(false) }
  }

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-display text-xl text-dark-800">Schedule a Viewing</h3>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>
        <div className="p-6">
          <div className="bg-gray-50 p-3 mb-6 border border-gray-100">
            <p className="font-medium text-sm text-gray-800">{property.title}</p>
            <p className="text-xs text-gray-500">{property.area}, {property.city}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Preferred Date *</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} min={minDate} required
                className="input-field w-full" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Preferred Time *</label>
              <select value={time} onChange={e => setTime(e.target.value)} className="input-field w-full">
                {['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Notes (optional)</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                placeholder="Any specific requirements..." className="input-field w-full resize-none" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full btn-primary disabled:opacity-50">
              {loading ? 'Scheduling...' : 'Confirm Viewing Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default BookingModal