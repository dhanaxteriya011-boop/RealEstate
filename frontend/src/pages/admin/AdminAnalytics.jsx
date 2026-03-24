import React from 'react';
import { useState, useEffect } from 'react';
import { adminAPI } from '../../lib/api';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, Eye, Heart, MessageSquare, Calendar } from 'lucide-react';

const COLORS = ['#1a3df5', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4'];

export function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [viewsData, setViewsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    try {
      const res = await adminAPI.getDashboard();
      const d = res.data;
      setStats(d);
      if (d.views_by_month) setViewsData(d.views_by_month);
    } catch {
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="p-6 text-center text-gray-400">Loading analytics...</div>;

  const typeData = stats?.properties_by_type?.map(item => ({
    name: item.type?.charAt(0).toUpperCase() + item.type?.slice(1),
    value: item.count,
  })) || [];

  const cityData = stats?.properties_by_city?.slice(0, 8) || [];
  const topProperties = stats?.top_viewed_properties || [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-1">Platform performance overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Views', value: stats?.total_views?.toLocaleString(), icon: Eye, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Favorites', value: stats?.total_favorites?.toLocaleString(), icon: Heart, color: 'text-red-600 bg-red-50' },
          { label: 'Total Enquiries', value: stats?.total_enquiries?.toLocaleString(), icon: MessageSquare, color: 'text-green-600 bg-green-50' },
          { label: 'Total Bookings', value: stats?.total_bookings?.toLocaleString(), icon: Calendar, color: 'text-purple-600 bg-purple-50' },
        ].map(kpi => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-500">{kpi.label}</p>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{kpi.value || 0}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {viewsData.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Views Over Time
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={viewsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="views" stroke="#1a3df5" strokeWidth={2} dot={{ fill: '#1a3df5', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {typeData.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Properties by Type</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                  dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}>
                  {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Cities bar chart */}
      {cityData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Properties by City</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={cityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="city" type="category" tick={{ fontSize: 12 }} width={80} />
              <Tooltip />
              <Bar dataKey="count" fill="#1a3df5" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Top viewed properties */}
      {topProperties.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Most Viewed Properties</h3>
          <div className="space-y-3">
            {topProperties.map((p, i) => (
              <div key={p.id} className="flex items-center gap-4">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">{p.title}</p>
                  <p className="text-xs text-gray-400">{p.city} · {p.type}</p>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Eye className="w-3.5 h-3.5" />
                  {p.views_count?.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminAnalytics