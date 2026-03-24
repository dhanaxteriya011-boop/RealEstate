import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminAPI } from '../../lib/api'
import { Plus, Edit2, Trash2, Eye, Search, Star, Loader } from 'lucide-react'
import toast from 'react-hot-toast'

const statusColors = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-red-100 text-red-700',
  draft: 'bg-yellow-100 text-yellow-700',
  available: 'bg-green-100 text-green-700',
}

export default function AdminProperties() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-properties', { search, status, page }],
    queryFn: () => adminAPI.getProperties({ search, status, page }).then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: adminAPI.deleteProperty,
    onSuccess: () => { toast.success('Deleted'); qc.invalidateQueries(['admin-properties']) },
    onError: () => toast.error('Delete failed'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Properties</h1>
        <Link to="/admin/properties/add" className="flex items-center gap-2 btn-primary text-sm">
          <Plus size={16} /> Add Property
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 mb-4 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search properties..."
            className="pl-8 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-full focus:outline-none focus:border-primary-400"
          />
        </div>
        <select
          value={status}
          onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
        >
          <option value="">All Status</option>
          <option value="available">Available</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Property', 'Type', 'City', 'Status', 'Views', 'Enquiries', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <Loader className="animate-spin mx-auto text-gray-400" />
                  </td>
                </tr>
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 text-sm">
                    No properties found
                  </td>
                </tr>
              ) : data?.data?.map(property => (
                <tr key={property.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                        {property.primary_image ? (
                          <img src={property.primary_image.image_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Eye size={14} className="text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-gray-800 max-w-48 truncate">{property.title}</p>
                        <p className="text-xs text-gray-400">{property.property_id}</p>
                      </div>
                      {property.is_featured && (
                        <Star size={12} className="text-amber-500 fill-amber-400 shrink-0" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-gray-600">{property.type}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{property.city}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[property.status] || 'bg-gray-100 text-gray-500'}`}>
                      {property.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{property.views_count ?? 0}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{property.enquiries_count ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/properties/${property.id}`}
                        target="_blank"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="View"
                      >
                        <Eye size={14} />
                      </Link>
                      <Link
                        to={`/admin/properties/${property.id}/edit`}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </Link>
                      <button
                        onClick={() => { if (confirm('Delete this property?')) deleteMutation.mutate(property.id) }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data?.last_page > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-gray-100">
            {Array.from({ length: data.last_page }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 text-sm rounded-lg transition-colors ${
                  p === page
                    ? 'bg-primary-700 text-white'
                    : 'border border-gray-200 text-gray-700 hover:border-primary-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}