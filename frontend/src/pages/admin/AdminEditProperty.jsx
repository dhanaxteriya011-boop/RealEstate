// ============================================================
// FILE: src/pages/admin/AdminEditProperty.jsx
// ============================================================
import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { adminAPI } from '../../lib/api'
import toast from 'react-hot-toast'
import {
  Building2, MapPin, Info, Image as ImageIcon, Phone,
  Plus, X, ChevronRight, ChevronLeft, Loader2, Upload, Trash2, AlertCircle
} from 'lucide-react'

const TABS = [
  { id: 'basic',    label: 'Basic Info', icon: Building2 },
  { id: 'location', label: 'Location',   icon: MapPin },
  { id: 'details',  label: 'Details',    icon: Info },
  { id: 'images',   label: 'Images',     icon: ImageIcon },
  { id: 'contact',  label: 'Contact',    icon: Phone },
]

const AMENITY_SUGGESTIONS = [
  'Air Conditioning', 'CCTV Surveillance', 'Power Backup', 'High Speed Internet',
  'Parking', 'Cafeteria', 'Security Guard', 'Fire Safety', 'Lift/Elevator',
  'Conference Room', 'Reception', 'Visitor Parking', 'EV Charging', 'Solar Power',
]

export default function AdminEditProperty() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('basic')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [amenityInput, setAmenityInput] = useState('')
  const [existingImages, setExistingImages] = useState([])
  const [newImages, setNewImages] = useState([])
  const [newFloorPlans, setNewFloorPlans] = useState([])
  const [fieldErrors, setFieldErrors] = useState({})
  const imageRef = useRef()
  const floorRef = useRef()

  const [form, setForm] = useState({
    title: '', type: 'office', status: 'active', listing_type: 'rent',
    grade: 'A',
    price: '', price_unit: 'per sqft/month',
    price_on_request: false,
    location: '',   // DB column name
    area: '',
    city: '', state: '', pincode: '',
    latitude: '', longitude: '',
    description: '',
    total_area: '', available_area: '',
    floors: '', total_storeys: '', year_built: '',
    airport_distance: '', parking_info: '',
    transport_info: '', food_court: '',
    nearby_hotels: '', nearby_restaurants: '',
    amenities: [],
    contact_name: '', contact_email: '', contact_phone: '',
    is_featured: false,
  })

  useEffect(() => {
    fetchProperty()
  }, [id])

  async function fetchProperty() {
    try {
      setLoading(true)
      // FIX: use the correct admin endpoint — GET /api/admin/properties/{id}
      const res = await adminAPI.getProperty(id)
      const p = res.data.data ?? res.data   // handle both {data: {...}} and plain object

      setForm({
        title:             p.title           || '',
        type:              p.type            || 'office',
        status:            p.status          || 'active',
        listing_type:      p.listing_type    || 'rent',
        grade:             p.grade           || 'A',
        price:             p.price           || '',
        price_unit:        p.price_unit      || 'per sqft/month',
        price_on_request:  !!p.price_on_request,
        // DB column is 'location' — not 'address'
        location:          p.location        || '',
        area:              p.area            || '',
        city:              p.city            || '',
        state:             p.state           || '',
        pincode:           p.pincode         || '',
        latitude:          p.latitude        || '',
        longitude:         p.longitude       || '',
        description:       p.description     || '',
        total_area:        p.total_area      || '',
        available_area:    p.available_area  || '',
        floors:            p.floors          || '',
        total_storeys:     p.total_storeys   || '',
        year_built:        p.year_built      || '',
        airport_distance:  p.airport_distance || '',
        parking_info:      p.parking_info    || '',
        transport_info:    p.transport_info  || '',
        food_court:        p.food_court      || '',
        nearby_hotels:     p.nearby_hotels   || '',
        nearby_restaurants: p.nearby_restaurants || '',
        amenities:         Array.isArray(p.amenities)
                             ? p.amenities
                             : (typeof p.amenities === 'string'
                                 ? JSON.parse(p.amenities || '[]')
                                 : []),
        contact_name:      p.contact_name    || '',
        contact_email:     p.contact_email   || '',
        contact_phone:     p.contact_phone   || '',
        is_featured:       !!p.is_featured,
      })

      setExistingImages(p.images || [])
    } catch (err) {
      console.error('Failed to load property:', err)
      toast.error('Failed to load property')
      navigate('/admin/properties')
    } finally {
      setLoading(false)
    }
  }

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: undefined }))
  }

  function addAmenity(a) {
    const val = (a || amenityInput).trim()
    if (val && !form.amenities.includes(val)) {
      set('amenities', [...form.amenities, val])
    }
    setAmenityInput('')
  }

  function removeAmenity(a) {
    set('amenities', form.amenities.filter(x => x !== a))
  }

  function handleImagePick(e) {
    const files = Array.from(e.target.files)
    setNewImages(prev => [...prev, ...files.map(f => ({ file: f, url: URL.createObjectURL(f) }))])
  }

  function handleFloorPick(e) {
    const files = Array.from(e.target.files)
    setNewFloorPlans(prev => [...prev, ...files.map(f => ({ file: f, url: URL.createObjectURL(f) }))])
  }

  async function deleteExistingImage(imgId) {
    try {
      await adminAPI.deletePropertyImage(imgId)
      setExistingImages(prev => prev.filter(i => i.id !== imgId))
      toast.success('Image removed')
    } catch {
      toast.error('Failed to remove image')
    }
  }

  function validate() {
    const errs = {}
    if (!form.title.trim())    errs.title    = ['Title is required']
    if (!form.location.trim()) errs.location = ['Address / Location is required']
    if (!form.city.trim())     errs.city     = ['City is required']
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      // Jump to first tab with error
      if (errs.title) { setActiveTab('basic'); }
      else if (errs.location || errs.city) { setActiveTab('location'); }
      Object.values(errs).forEach(m => toast.error(m[0]))
      return false
    }
    return true
  }

  async function handleSubmit() {
    if (!validate()) return
    setSaving(true)

    try {
      const fd = new FormData()

      // Append all scalar fields
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'amenities') return  // handled separately below
        if (typeof v === 'boolean') {
          fd.append(k, v ? '1' : '0')
        } else if (v !== '' && v !== null && v !== undefined) {
          fd.append(k, v)
        }
      })

      // Amenities as indexed array (not JSON string) — matches backend validation
      form.amenities.forEach((a, i) => fd.append(`amenities[${i}]`, a))

      // New images
      newImages.forEach((img, i) => fd.append(`images[${i}]`, img.file))

      // New floor plans
      newFloorPlans.forEach((fp, i) => fd.append(`floor_plans[${i}]`, fp.file))

      // FIX: DO NOT use _method: PUT with FormData on API routes.
      // Instead, call the update endpoint directly — adminAPI.updateProperty
      // must use POST with axios config { method: 'post', params: { _method: 'PUT' } }
      // OR your api.js updateProperty should already use PUT.
      // We pass the FormData directly — see note below about api.js.
      await adminAPI.updateProperty(id, fd)

      toast.success('Property updated successfully!')
      navigate('/admin/properties')
    } catch (err) {
      const serverErrors = err.response?.data?.errors
      if (serverErrors) {
        setFieldErrors(serverErrors)
        Object.values(serverErrors).forEach(msgs => toast.error(msgs[0]))
        // Jump to first errored tab
        const tabFieldMap = {
          basic:    ['title', 'type', 'listing_type', 'status', 'price'],
          location: ['location', 'area', 'city', 'state', 'pincode'],
          details:  ['total_area', 'available_area', 'floors', 'amenities'],
          contact:  ['contact_name', 'contact_email', 'contact_phone'],
        }
        for (const [tab, fields] of Object.entries(tabFieldMap)) {
          if (fields.some(f => serverErrors[f])) { setActiveTab(tab); break; }
        }
      } else {
        toast.error(err.response?.data?.message || 'Update failed')
      }
    } finally {
      setSaving(false)
    }
  }

  const inp = (field) =>
    `w-full border px-3 py-2.5 text-sm rounded-lg focus:outline-none transition-colors ${
      fieldErrors[field]
        ? 'border-red-400 focus:border-red-500 bg-red-50'
        : 'border-gray-200 focus:border-primary-500 bg-white'
    }`

  const FieldError = ({ field }) =>
    fieldErrors[field] ? (
      <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
        <AlertCircle size={11} /> {fieldErrors[field][0]}
      </p>
    ) : null

  const goNext = () => {
    const idx = TABS.findIndex(t => t.id === activeTab)
    if (idx < TABS.length - 1) setActiveTab(TABS[idx + 1].id)
  }
  const goPrev = () => {
    const idx = TABS.findIndex(t => t.id === activeTab)
    if (idx > 0) setActiveTab(TABS[idx - 1].id)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        <span className="ml-3 text-gray-500">Loading property...</span>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Property</h1>
          <p className="text-gray-500 mt-1 text-sm">{form.title || 'Update property details'}</p>
        </div>
        <button onClick={() => navigate('/admin/properties')} className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to Properties
        </button>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(tab => {
          const Icon = tab.icon
          const hasErr = Object.keys(fieldErrors).some(f => {
            const map = {
              basic:    ['title', 'type', 'listing_type'],
              location: ['location', 'city'],
              details:  ['amenities'],
              contact:  ['contact_email'],
            }
            return map[tab.id]?.includes(f)
          })
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {hasErr && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

        {/* ── BASIC INFO ── */}
        {activeTab === 'basic' && (
          <div className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Property Title *</label>
              <input className={inp('title')} value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Brigade World Trade Center" />
              <FieldError field="title" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Property Type</label>
                <select className={inp('type')} value={form.type} onChange={e => set('type', e.target.value)}>
                  {['office','commercial','retail','industrial','residential','land','coworking','warehouse'].map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Listing Type</label>
                <select className={inp('listing_type')} value={form.listing_type} onChange={e => set('listing_type', e.target.value)}>
                  <option value="rent">For Rent</option>
                  <option value="sale">For Sale</option>
                  <option value="both">Both</option>
                  <option value="lease">For Lease</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Grade</label>
                <select className={inp('grade')} value={form.grade} onChange={e => set('grade', e.target.value)}>
                  {['A+','A','B+','B','C'].map(g => <option key={g} value={g}>Grade {g}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Status</label>
                <select className={inp('status')} value={form.status} onChange={e => set('status', e.target.value)}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Price Unit</label>
                <select className={inp('price_unit')} value={form.price_unit} onChange={e => set('price_unit', e.target.value)}>
                  <option value="per sqft/month">per sqft/month</option>
                  <option value="per month">per month</option>
                  <option value="total">total</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Price</label>
                <input className={inp('price')} type="number" value={form.price} onChange={e => set('price', e.target.value)} placeholder="Leave blank if price on request" />
              </div>
              <div className="flex flex-col justify-end gap-3 pb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4" checked={form.price_on_request} onChange={e => set('price_on_request', e.target.checked)} />
                  <span className="text-sm text-gray-700">Price on Request</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)} />
                  <span className="text-sm text-gray-700">Featured Property</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ── LOCATION ── */}
        {activeTab === 'location' && (
          <div className="space-y-5">
            <div>
              {/* IMPORTANT: field name is 'location' to match DB column */}
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Address / Location *</label>
              <input className={inp('location')} value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. OMR, Perungudi" />
              <FieldError field="location" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Area / Locality</label>
                <input className={inp('area')} value={form.area} onChange={e => set('area', e.target.value)} placeholder="e.g. Perungudi" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">City *</label>
                <select className={inp('city')} value={form.city} onChange={e => set('city', e.target.value)}>
                  {['Chennai','Mumbai','Bengaluru','Hyderabad','Pune','Delhi NCR','Kolkata'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <FieldError field="city" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">State</label>
                <input className={inp('state')} value={form.state} onChange={e => set('state', e.target.value)} placeholder="Tamil Nadu" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Pincode</label>
                <input className={inp('pincode')} value={form.pincode} onChange={e => set('pincode', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Latitude</label>
                <input className={inp('latitude')} type="number" step="0.000001" value={form.latitude} onChange={e => set('latitude', e.target.value)} placeholder="12.9716" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Longitude</label>
                <input className={inp('longitude')} type="number" step="0.000001" value={form.longitude} onChange={e => set('longitude', e.target.value)} placeholder="80.2431" />
              </div>
            </div>
          </div>
        )}

        {/* ── DETAILS ── */}
        {activeTab === 'details' && (
          <div className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Description</label>
              <textarea className={`${inp('description')} min-h-[140px] resize-none`} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the property..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Total Area (sqft)</label>
                <input className={inp('total_area')} type="number" value={form.total_area} onChange={e => set('total_area', e.target.value)} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Available Area (sqft)</label>
                <input className={inp('available_area')} type="number" value={form.available_area} onChange={e => set('available_area', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Floors</label>
                <input className={inp('floors')} value={form.floors} onChange={e => set('floors', e.target.value)} placeholder="e.g. G, 1-5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Total Storeys</label>
                <input className={inp('total_storeys')} type="number" value={form.total_storeys} onChange={e => set('total_storeys', e.target.value)} placeholder="28" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Year Built</label>
                <input className={inp('year_built')} type="number" value={form.year_built} onChange={e => set('year_built', e.target.value)} placeholder="2020" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Airport Distance</label>
                <input className={inp('airport_distance')} value={form.airport_distance} onChange={e => set('airport_distance', e.target.value)} placeholder="e.g. 15.7 KM" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Parking Info</label>
                <input className={inp('parking_info')} value={form.parking_info} onChange={e => set('parking_info', e.target.value)} placeholder="e.g. In House" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Transport Info</label>
                <input className={inp('transport_info')} value={form.transport_info} onChange={e => set('transport_info', e.target.value)} placeholder="e.g. Bus Station - 2 KM" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Food Court</label>
                <input className={inp('food_court')} value={form.food_court} onChange={e => set('food_court', e.target.value)} placeholder="Available / Not Available" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Nearby Hotels</label>
                <input className={inp('nearby_hotels')} value={form.nearby_hotels} onChange={e => set('nearby_hotels', e.target.value)} placeholder="e.g. Holiday Inn - 3.8 KM" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Nearby Restaurants</label>
                <input className={inp('nearby_restaurants')} value={form.nearby_restaurants} onChange={e => set('nearby_restaurants', e.target.value)} placeholder="e.g. Barbeque Nation - 2.8 KM" />
              </div>
            </div>

            {/* Amenities */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Amenities</label>
              <div className="flex gap-2 mb-3 flex-wrap">
                {AMENITY_SUGGESTIONS.map(s => (
                  <button key={s} type="button" onClick={() => addAmenity(s)}
                    className={`px-3 py-1 rounded-full text-xs border transition-all ${
                      form.amenities.includes(s)
                        ? 'bg-primary-700 text-white border-primary-700'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-primary-400'
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input className="flex-1 border border-gray-200 px-3 py-2 text-sm rounded-lg focus:outline-none focus:border-primary-500"
                  value={amenityInput}
                  onChange={e => setAmenityInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                  placeholder="Type custom amenity + Enter" />
                <button type="button" onClick={() => addAmenity()} className="btn-primary px-4 rounded-lg">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {form.amenities.map(a => (
                  <span key={a} className="flex items-center gap-1 bg-primary-50 text-primary-700 text-sm px-3 py-1 rounded-full border border-primary-100">
                    {a}
                    <button type="button" onClick={() => removeAmenity(a)}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── IMAGES ── */}
        {activeTab === 'images' && (
          <div className="space-y-6">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Current Images</label>
              {existingImages.length === 0 && (
                <p className="text-gray-400 text-sm">No images uploaded yet.</p>
              )}
              <div className="grid grid-cols-3 gap-3">
                {existingImages.map(img => (
                  <div key={img.id} className="relative rounded-xl overflow-hidden aspect-video bg-gray-100">
                    <img
                      src={img.image_path ? `/storage/${img.image_path}` : img.url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button type="button" onClick={() => deleteExistingImage(img.id)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600">
                      <Trash2 className="w-3 h-3" />
                    </button>
                    {img.is_primary && (
                      <span className="absolute top-2 left-2 bg-amber-400 text-white text-xs px-2 py-0.5 rounded-full">Primary</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Add New Images</label>
              <div onClick={() => imageRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-primary-400 transition-colors">
                <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Click to upload more images</p>
                <input ref={imageRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImagePick} />
              </div>
              {newImages.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-3">
                  {newImages.map((img, i) => (
                    <div key={i} className="relative rounded-xl overflow-hidden aspect-video bg-gray-100">
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setNewImages(prev => prev.filter((_, j) => j !== i))}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 shadow">
                        <X className="w-3 h-3" />
                      </button>
                      <span className="absolute bottom-1 left-1 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">New</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Add Floor Plans</label>
              <div onClick={() => floorRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-primary-400 transition-colors">
                <p className="text-gray-500 text-sm">Upload floor plan images or PDFs</p>
                <input ref={floorRef} type="file" multiple accept="image/*,.pdf" className="hidden" onChange={handleFloorPick} />
              </div>
              {newFloorPlans.length > 0 && (
                <div className="mt-3 space-y-2">
                  {newFloorPlans.map((f, i) => (
                    <div key={i} className="flex items-center justify-between py-2 px-3 bg-gray-50 border border-gray-100 rounded-lg">
                      <span className="text-sm text-gray-700">{f.file.name}</span>
                      <button type="button" onClick={() => setNewFloorPlans(prev => prev.filter((_, j) => j !== i))}
                        className="text-red-400 hover:text-red-600">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CONTACT ── */}
        {activeTab === 'contact' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Contact Name</label>
                <input className={inp('contact_name')} value={form.contact_name} onChange={e => set('contact_name', e.target.value)} placeholder="Agent / Manager name" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Contact Email</label>
                <input className={inp('contact_email')} type="email" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} />
                <FieldError field="contact_email" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Contact Phone</label>
              <input className={inp('contact_phone')} value={form.contact_phone} onChange={e => set('contact_phone', e.target.value)} placeholder="+91-XXXXX-XXXXX" />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-6">
        <button onClick={goPrev}
          className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 disabled:opacity-30"
          disabled={activeTab === 'basic'}>
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>
        <div className="flex gap-3">
          <button onClick={() => navigate('/admin/properties')}
            className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          {activeTab !== 'contact' ? (
            <button onClick={goNext} className="btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={saving}
              className="btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl disabled:opacity-50">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}