import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { Heart, Calendar, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'favorites', label: 'Saved Properties', icon: Heart },
  { id: 'bookings', label: 'My Bookings', icon: Calendar },
]

const statusColor = {
  pending: 'text-yellow-600 bg-yellow-50',
  confirmed: 'text-green-600 bg-green-50',
  cancelled: 'text-red-600 bg-red-50',
  completed: 'text-gray-600 bg-gray-50',
}

export default function UserDashboardPage() {
  const [activeTab, setActiveTab] = useState('profile')
  const { user } = useAuthStore()
  const qc = useQueryClient()

  const { data: bookings } = useQuery({
    queryKey: ['user-bookings'],
    queryFn: () => bookingAPI.getMyBookings().then(r => r.data),
    enabled: activeTab === 'bookings',
  })

  const cancelMutation = useMutation({
    mutationFn: bookingAPI.cancel,
    onSuccess: () => {
      toast.success('Booking cancelled')
      qc.invalidateQueries(['user-bookings'])
    },
  })

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-primary-700 text-white flex items-center justify-center font-display text-2xl font-bold rounded-full">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <h1 className="font-display text-2xl text-dark-800">{user?.name}</h1>
            <p className="text-gray-500 text-sm">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="bg-white border border-gray-100 p-2 h-fit rounded-2xl">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-left rounded-xl transition-colors ${
                  activeTab === id ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'
                }`}>
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="lg:col-span-3">

            {/* Profile */}
            {activeTab === 'profile' && (
              <div className="bg-white border border-gray-100 p-6 rounded-2xl">
                <h2 className="font-semibold text-gray-800 mb-6">Profile Information</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {[
                    { label: 'Full Name', value: user?.name },
                    { label: 'Email', value: user?.email },
                    { label: 'Phone', value: user?.phone || '—' },
                    { label: 'Company', value: user?.company || '—' },
                    { label: 'City', value: user?.city || '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="border-b border-gray-50 pb-3">
                      <p className="text-xs text-gray-400 mb-1">{label}</p>
                      <p className="font-medium text-gray-800">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Saved Properties placeholder */}
            {activeTab === 'favorites' && (
              <div className="bg-white border border-gray-100 p-6 rounded-2xl">
                <h2 className="font-semibold text-gray-800 mb-6">Saved Properties</h2>
                <div className="text-center py-12 text-gray-400">
                  <Heart size={36} className="mx-auto mb-3 opacity-30" />
                  <p>No saved properties yet</p>
                  <Link to="/properties" className="mt-3 inline-block btn-primary text-sm">Browse Properties</Link>
                </div>
              </div>
            )}

            {/* Bookings */}
            {activeTab === 'bookings' && (
              <div className="bg-white border border-gray-100 p-6 rounded-2xl">
                <h2 className="font-semibold text-gray-800 mb-6">My Viewing Appointments</h2>
                {!bookings || bookings.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Calendar size={36} className="mx-auto mb-3 opacity-30" />
                    <p>No bookings yet</p>
                    <Link to="/properties" className="mt-3 inline-block btn-primary text-sm">Browse Properties</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map(booking => (
                      <div key={booking.id} className="border border-gray-100 rounded-xl p-4 flex gap-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg shrink-0 overflow-hidden">
                          {booking.property?.primary_image ? (
                            <img src={booking.property.primary_image.image_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Calendar size={20} className="text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <Link to={`/properties/${booking.property?.id}`}
                            className="font-semibold text-gray-800 text-sm hover:text-primary-700">
                            {booking.property?.title}
                          </Link>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(booking.booking_date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                            {booking.booking_time && ` at ${booking.booking_time}`}
                          </p>
                          {booking.note && <p className="text-xs text-gray-400 mt-1">{booking.note}</p>}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColor[booking.status]}`}>
                            {booking.status}
                          </span>
                          {booking.status === 'pending' && (
                            <button
                              onClick={() => cancelMutation.mutate(booking.id)}
                              className="text-xs text-red-500 hover:text-red-700">
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}