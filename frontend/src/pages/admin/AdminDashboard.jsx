import { useQuery } from '@tanstack/react-query'
import { adminAPI } from '../../lib/api'
import {
  Building2, Users, MessageSquare, Calendar,
  Eye, TrendingUp, Loader
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'

const COLORS = ['#1a3df5', '#d97706', '#10b981', '#8b5cf6', '#ef4444']

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminAPI.getDashboard().then(r => r.data),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="animate-spin text-primary-600" />
      </div>
    )
  }

  const { stats, topViewed, recentEnquiries, viewsByDay, propertiesByType } = data || {}

  const statCards = [
    { label: 'Total Properties', value: stats?.total_properties, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Properties', value: stats?.active_properties, icon: Building2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Users', value: stats?.total_users, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Enquiries', value: stats?.total_enquiries, icon: MessageSquare, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Pending Bookings', value: stats?.pending_bookings, icon: Calendar, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Total Views', value: stats?.total_views, icon: Eye, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: "Today's Enquiries", value: stats?.new_enquiries_today, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Welcome back, here's what's happening</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
            <div className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center mb-3`}>
              <Icon size={16} className={color} />
            </div>
            <div className="font-bold text-2xl text-gray-900">{value ?? 0}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Views by Day */}
        <div className="xl:col-span-2 bg-white border border-gray-100 p-6 rounded-xl">
          <h3 className="font-semibold text-gray-800 mb-4">Views (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={viewsByDay?.map(d => ({ ...d, date: d.date?.slice(5) }))}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1a3df5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Properties by Type */}
        <div className="bg-white border border-gray-100 p-6 rounded-xl">
          <h3 className="font-semibold text-gray-800 mb-4">By Property Type</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={propertiesByType}
                dataKey="count"
                nameKey="type"
                cx="50%" cy="50%"
                innerRadius={50} outerRadius={80}
                label={({ type }) => type}
              >
                {propertiesByType?.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Properties & Recent Enquiries */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Most Viewed */}
        <div className="bg-white border border-gray-100 p-6 rounded-xl">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-primary-600" /> Most Viewed Properties
          </h3>
          <div className="space-y-3">
            {topViewed?.slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 py-2 border-b border-gray-50">
                <span className="text-xs font-bold text-gray-400 w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{p.title}</p>
                  <p className="text-xs text-gray-400">{p.views_count} views · {p.favorites_count} saves</p>
                </div>
                <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full">
                  {p.enquiries_count} enquiries
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Enquiries */}
        <div className="bg-white border border-gray-100 p-6 rounded-xl">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <MessageSquare size={16} className="text-primary-600" /> Recent Enquiries
          </h3>
          <div className="space-y-3">
            {recentEnquiries?.slice(0, 5).map(e => (
              <div key={e.id} className="flex items-start gap-3 py-2 border-b border-gray-50">
                <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                  {e.first_name?.[0]}{e.last_name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{e.first_name} {e.last_name}</p>
                  <p className="text-xs text-gray-400 truncate">{e.property?.title || 'General Enquiry'}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  e.status === 'new' ? 'bg-blue-100 text-blue-700' :
                  e.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>{e.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}