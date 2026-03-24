import { useState, useEffect } from 'react'
import { adminAPI } from '../../lib/api'
import {
  Search, Mail, Phone, Calendar, Eye,
  Trash2, ChevronLeft, ChevronRight,
  MessageSquare, X, Building2
} from 'lucide-react'
import toast from 'react-hot-toast'

const statusColors = {
  new: 'bg-blue-100 text-blue-700',
  read: 'bg-gray-100 text-gray-600',
  replied: 'bg-green-100 text-green-700',
  closed: 'bg-red-100 text-red-600',
}

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({})
  const [selected, setSelected] = useState(null)

  useEffect(() => { fetchEnquiries() }, [page, search, status])

  async function fetchEnquiries() {
    setLoading(true)
    try {
      const res = await adminAPI.getEnquiries({ page, search, status })
      setEnquiries(res.data.data)
      setMeta(res.data.meta || {})
    } catch {
      toast.error('Failed to load enquiries')
    } finally {
      setLoading(false)
    }
  }

  async function markRead(id) {
    try {
      await adminAPI.updateEnquiryStatus(id, 'read')
      setEnquiries(prev => prev.map(e => e.id === id ? { ...e, status: 'read' } : e))
    } catch {}
  }

  async function deleteEnquiry(id) {
    if (!confirm('Delete this enquiry?')) return
    try {
      await adminAPI.deleteEnquiry(id)
      setEnquiries(prev => prev.filter(e => e.id !== id))
      toast.success('Deleted')
    } catch {
      toast.error('Failed')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Enquiries</h1>
        <p className="text-gray-500 mt-1">Manage all property enquiries</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] bg-gray-50 rounded-xl px-4 py-2.5">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name, email, property..."
            className="bg-transparent outline-none text-sm flex-1"
          />
        </div>
        <select
          value={status}
          onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Name', 'Contact', 'Property', 'Message', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">Loading...</td></tr>
              ) : enquiries.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">No enquiries found</td></tr>
              ) : enquiries.map(enq => (
                <tr key={enq.id} className={`hover:bg-gray-50 transition-colors ${enq.status === 'new' ? 'bg-blue-50/30' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900 text-sm">{enq.first_name} {enq.last_name}</div>
                    <div className="text-xs text-gray-400">{enq.salutation}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-xs text-gray-600"><Mail className="w-3 h-3" />{enq.email}</div>
                    {enq.phone && <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5"><Phone className="w-3 h-3" />{enq.phone}</div>}
                  </td>
                  <td className="px-4 py-3">
                    {enq.property
                      ? <div className="text-sm text-gray-700 max-w-[140px] truncate">{enq.property.title}</div>
                      : <span className="text-xs text-gray-400">General</span>}
                  </td>
                  <td className="px-4 py-3 max-w-[180px]">
                    <p className="text-xs text-gray-600 truncate">{enq.message || '—'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[enq.status] || 'bg-gray-100 text-gray-500'}`}>
                      {enq.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar className="w-3 h-3" />
                      {new Date(enq.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setSelected(enq); markRead(enq.id) }}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600" title="View">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteEnquiry(enq.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">Page {meta.current_page} of {meta.last_page}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage(p => Math.min(meta.last_page, p + 1))} disabled={page === meta.last_page}
                className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 relative max-h-[80vh] overflow-y-auto">
            <button onClick={() => setSelected(null)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-600" /> Enquiry Details
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-gray-400">Name</p><p className="font-medium">{selected.salutation} {selected.first_name} {selected.last_name}</p></div>
                <div><p className="text-xs text-gray-400">Email</p><p className="font-medium text-sm break-all">{selected.email}</p></div>
                <div><p className="text-xs text-gray-400">Phone</p><p className="font-medium">{selected.phone || '—'}</p></div>
                <div><p className="text-xs text-gray-400">Company</p><p className="font-medium">{selected.company || '—'}</p></div>
                <div><p className="text-xs text-gray-400">City</p><p className="font-medium">{selected.city || '—'}</p></div>
                <div><p className="text-xs text-gray-400">Intent</p><p className="font-medium capitalize">{selected.intent?.replace('_', ' ') || '—'}</p></div>
              </div>
              {selected.property && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-1">Property</p>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary-600" />
                    <p className="font-medium text-sm">{selected.property.title}</p>
                  </div>
                </div>
              )}
              {selected.message && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Message</p>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3 leading-relaxed">{selected.message}</p>
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <a href={`mailto:${selected.email}`} className="btn-primary text-sm flex-1 text-center">
                  Reply via Email
                </a>
                {selected.phone && (
                  <a href={`tel:${selected.phone}`}
                    className="flex-1 text-center border border-primary-600 text-primary-600 py-2.5 px-4 rounded-xl text-sm hover:bg-blue-50 transition-colors">
                    Call
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}