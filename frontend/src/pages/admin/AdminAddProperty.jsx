// ============================================================
// FILE: src/pages/admin/AdminAddProperty.jsx
// ============================================================
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { adminAPI } from '../../lib/api'
import { Upload, X, Loader, ImageIcon, CheckCircle, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = ['Basic Info', 'Location', 'Details', 'Images', 'Contact']

export default function AdminAddProperty() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(0)
  const [images, setImages] = useState([])
  const [floorPlans, setFloorPlans] = useState([])
  const [amenities, setAmenities] = useState([])
  const [amenityInput, setAmenityInput] = useState('')
  const [errors, setErrors] = useState({})
  const imageRef = useRef()
  const fpRef = useRef()

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'office',
    listing_type: 'rent',
    grade: 'A',
    location: '',
    area: '',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '',
    latitude: '',
    longitude: '',
    price: '',
    price_unit: 'per sqft/month',
    price_on_request: false,
    total_area: '',
    available_area: '',
    floors: '',
    total_storeys: '',
    year_built: '',
    airport_distance: '',
    parking_info: '',
    transport_info: '',
    food_court: '',
    nearby_hotels: '',
    nearby_restaurants: '',
    contact_name: '',
    contact_phone: '',
    contact_email: '',
    status: 'active',
    is_featured: false,
  })

  const mutation = useMutation({
    mutationFn: (formData) => adminAPI.createProperty(formData),
    onSuccess: () => {
      toast.success('Property created successfully!')
      navigate('/admin/properties')
    },
    onError: (err) => {
      // Show Laravel validation errors if any
      const serverErrors = err.response?.data?.errors
      if (serverErrors) {
        // Map server errors back into our errors state
        setErrors(serverErrors)
        // Find which tab has the first error and jump to it
        const errorFields = Object.keys(serverErrors)
        const tabFieldMap = {
          0: ['title', 'description', 'type', 'listing_type', 'grade', 'status', 'price', 'price_unit', 'price_on_request', 'is_featured'],
          1: ['location', 'area', 'city', 'state', 'pincode', 'latitude', 'longitude'],
          2: ['total_area', 'available_area', 'floors', 'total_storeys', 'year_built', 'airport_distance', 'parking_info', 'transport_info', 'food_court', 'nearby_hotels', 'nearby_restaurants', 'amenities'],
          3: ['images', 'floor_plans'],
          4: ['contact_name', 'contact_phone', 'contact_email'],
        }
        for (let tab = 0; tab <= 4; tab++) {
          if (errorFields.some(f => tabFieldMap[tab].includes(f))) {
            setActiveTab(tab)
            break
          }
        }
        Object.values(serverErrors).forEach(msgs => toast.error(msgs[0]))
      } else {
        toast.error(err.response?.data?.message || 'Failed to create property')
      }
    }
  })

  const update = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    // Clear error on change
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  const validate = () => {
    const newErrors = {}
    if (!form.title.trim())        newErrors.title = ['Title is required']
    if (!form.type)                newErrors.type = ['Property type is required']
    if (!form.listing_type)        newErrors.listing_type = ['Listing type is required']
    if (!form.location.trim())     newErrors.location = ['Address / Location is required']
    if (!form.city.trim())         newErrors.city = ['City is required']

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      // Jump to first tab with error
      const tabFieldMap = {
        0: ['title', 'type', 'listing_type'],
        1: ['location', 'city'],
      }
      for (let tab = 0; tab <= 1; tab++) {
        if (Object.keys(newErrors).some(f => tabFieldMap[tab]?.includes(f))) {
          setActiveTab(tab)
          break
        }
      }
      Object.values(newErrors).forEach(msgs => toast.error(msgs[0]))
      return false
    }
    return true
  }

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files)
    const previews = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
    }))
    setImages(prev => [...prev, ...previews])
  }

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const addAmenity = () => {
    if (amenityInput.trim()) {
      setAmenities(prev => [...prev, amenityInput.trim()])
      setAmenityInput('')
    }
  }

  const handleSubmit = () => {
    if (!validate()) return

    const fd = new FormData()

    // Append all scalar form fields — skip empty strings so nullable fields stay null
    Object.entries(form).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        // Booleans must be sent as '1'/'0' for PHP to parse correctly via FormData
        if (typeof value === 'boolean') {
          fd.append(key, value ? '1' : '0')
        } else {
          fd.append(key, value)
        }
      }
    })

    // Amenities as indexed array so PHP receives amenities[]
    amenities.forEach((a, i) => fd.append(`amenities[${i}]`, a))

    // Images
    images.forEach((img, i) => fd.append(`images[${i}]`, img.file))

    // Floor plans
    floorPlans.forEach((fp, i) => fd.append(`floor_plans[${i}]`, fp.file))

    mutation.mutate(fd)
  }

  const inputClass = (field) =>
    `w-full border px-3 py-2.5 text-sm focus:outline-none bg-white transition-colors ${
      errors[field]
        ? 'border-red-400 focus:border-red-500'
        : 'border-gray-200 focus:border-primary-500'
    }`

  const labelClass = "text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block"

  const FieldError = ({ field }) =>
    errors[field] ? (
      <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
        <AlertCircle size={11} /> {errors[field][0]}
      </p>
    ) : null

  // Tab completion indicators
  const tabHasError = (tabIndex) => {
    const tabFieldMap = {
      0: ['title', 'type', 'listing_type', 'grade', 'status', 'price', 'price_unit'],
      1: ['location', 'area', 'city', 'state', 'pincode', 'latitude', 'longitude'],
      2: ['total_area', 'available_area', 'floors', 'total_storeys', 'year_built'],
      3: ['images', 'floor_plans'],
      4: ['contact_name', 'contact_phone', 'contact_email'],
    }
    return tabFieldMap[tabIndex]?.some(f => errors[f])
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Add New Property</h1>
        <button
          onClick={() => navigate('/admin/properties')}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Back
        </button>
      </div>

      <div className="bg-white border border-gray-100">
        {/* Tab Headers */}
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors relative ${
                activeTab === i
                  ? 'border-b-2 border-primary-700 text-primary-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tabHasError(i) && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
              )}
              {i + 1}. {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* ── Tab 0: Basic Info ── */}
          {activeTab === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className={labelClass}>Property Title *</label>
                <input
                  value={form.title}
                  onChange={e => update('title', e.target.value)}
                  placeholder="e.g. Brigade World Trade Center - Tower A"
                  className={inputClass('title')}
                />
                <FieldError field="title" />
              </div>

              <div>
                <label className={labelClass}>Property Type *</label>
                <select value={form.type} onChange={e => update('type', e.target.value)} className={inputClass('type')}>
                  {['office', 'commercial', 'retail', 'industrial', 'residential', 'land', 'coworking', 'warehouse'].map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
                <FieldError field="type" />
              </div>

              <div>
                <label className={labelClass}>Listing Type *</label>
                <select value={form.listing_type} onChange={e => update('listing_type', e.target.value)} className={inputClass('listing_type')}>
                  <option value="rent">For Rent</option>
                  <option value="sale">For Sale</option>
                  <option value="both">Both</option>
                  <option value="lease">Lease</option>
                </select>
                <FieldError field="listing_type" />
              </div>

              <div>
                <label className={labelClass}>Grade</label>
                <select value={form.grade} onChange={e => update('grade', e.target.value)} className={inputClass('grade')}>
                  {['A+', 'A', 'B+', 'B', 'C'].map(g => (
                    <option key={g} value={g}>Grade {g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select value={form.status} onChange={e => update('status', e.target.value)} className={inputClass('status')}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => update('description', e.target.value)}
                  rows={5}
                  placeholder="Describe the property in detail..."
                  className={`${inputClass('description')} resize-none`}
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.price_on_request}
                    onChange={e => update('price_on_request', e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Price on Request</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={e => update('is_featured', e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-gray-700">Featured Property</span>
                </label>
              </div>

              {!form.price_on_request && (
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className={labelClass}>Price</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={e => update('price', e.target.value)}
                      className={inputClass('price')}
                      placeholder="e.g. 75"
                    />
                  </div>
                  <div className="flex-1">
                    <label className={labelClass}>Price Unit</label>
                    <select value={form.price_unit} onChange={e => update('price_unit', e.target.value)} className={inputClass('price_unit')}>
                      <option value="per sqft/month">per sqft/month</option>
                      <option value="per month">per month</option>
                      <option value="total">total</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Tab 1: Location ── */}
          {activeTab === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className={labelClass}>Address / Location *</label>
                <input
                  value={form.location}
                  onChange={e => update('location', e.target.value)}
                  placeholder="e.g. OMR, Perungudi"
                  className={inputClass('location')}
                />
                <FieldError field="location" />
              </div>

              <div>
                <label className={labelClass}>Area / Locality</label>
                <input
                  value={form.area}
                  onChange={e => update('area', e.target.value)}
                  placeholder="e.g. Perungudi"
                  className={inputClass('area')}
                />
              </div>

              <div>
                <label className={labelClass}>City *</label>
                <select value={form.city} onChange={e => update('city', e.target.value)} className={inputClass('city')}>
                  {['Chennai', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Pune', 'Delhi NCR', 'Kolkata'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <FieldError field="city" />
              </div>

              <div>
                <label className={labelClass}>State</label>
                <input value={form.state} onChange={e => update('state', e.target.value)} className={inputClass('state')} />
              </div>

              <div>
                <label className={labelClass}>Pincode</label>
                <input value={form.pincode} onChange={e => update('pincode', e.target.value)} className={inputClass('pincode')} />
              </div>

              <div>
                <label className={labelClass}>Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={e => update('latitude', e.target.value)}
                  className={inputClass('latitude')}
                  placeholder="e.g. 12.9698"
                />
              </div>

              <div>
                <label className={labelClass}>Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={e => update('longitude', e.target.value)}
                  className={inputClass('longitude')}
                  placeholder="e.g. 80.2432"
                />
              </div>
            </div>
          )}

          {/* ── Tab 2: Details ── */}
          {activeTab === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>Total Area (sqft)</label>
                <input type="number" value={form.total_area} onChange={e => update('total_area', e.target.value)} className={inputClass('total_area')} />
              </div>
              <div>
                <label className={labelClass}>Available Area (sqft)</label>
                <input type="number" value={form.available_area} onChange={e => update('available_area', e.target.value)} className={inputClass('available_area')} />
              </div>
              <div>
                <label className={labelClass}>Floors</label>
                <input value={form.floors} onChange={e => update('floors', e.target.value)} className={inputClass('floors')} placeholder="e.g. G, 1-5" />
              </div>
              <div>
                <label className={labelClass}>Total Storeys</label>
                <input type="number" value={form.total_storeys} onChange={e => update('total_storeys', e.target.value)} className={inputClass('total_storeys')} placeholder="e.g. 28" />
              </div>
              <div>
                <label className={labelClass}>Year Built</label>
                <input type="number" value={form.year_built} onChange={e => update('year_built', e.target.value)} className={inputClass('year_built')} placeholder="e.g. 2020" />
              </div>
              <div>
                <label className={labelClass}>Airport Distance</label>
                <input value={form.airport_distance} onChange={e => update('airport_distance', e.target.value)} className={inputClass('airport_distance')} placeholder="e.g. 15.7 KM to Chennai International Airport" />
              </div>
              <div>
                <label className={labelClass}>Parking Info</label>
                <input value={form.parking_info} onChange={e => update('parking_info', e.target.value)} className={inputClass('parking_info')} placeholder="e.g. In House" />
              </div>
              <div>
                <label className={labelClass}>Food Court</label>
                <input value={form.food_court} onChange={e => update('food_court', e.target.value)} className={inputClass('food_court')} placeholder="e.g. Available / Not Available" />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Transport Info</label>
                <input value={form.transport_info} onChange={e => update('transport_info', e.target.value)} className={inputClass('transport_info')} placeholder="e.g. Perungudi Bus Station - 2 KM" />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Nearby Hotels</label>
                <input value={form.nearby_hotels} onChange={e => update('nearby_hotels', e.target.value)} className={inputClass('nearby_hotels')} placeholder="e.g. Holiday Inn (5 star) - 3.8 KM" />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Nearby Restaurants</label>
                <input value={form.nearby_restaurants} onChange={e => update('nearby_restaurants', e.target.value)} className={inputClass('nearby_restaurants')} placeholder="e.g. Barbeque Nation - 2.8 KM" />
              </div>

              {/* Amenities */}
              <div className="md:col-span-2">
                <label className={labelClass}>Amenities</label>
                <div className="flex gap-2 mb-3">
                  <input
                    value={amenityInput}
                    onChange={e => setAmenityInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                    placeholder="Type amenity and press Enter"
                    className={`${inputClass('')} flex-1`}
                  />
                  <button type="button" onClick={addAmenity} className="btn-primary text-xs px-4">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((a, i) => (
                    <span key={i} className="flex items-center gap-1.5 bg-primary-50 text-primary-700 text-xs px-3 py-1.5 border border-primary-100">
                      {a}
                      <button type="button" onClick={() => setAmenities(prev => prev.filter((_, idx) => idx !== i))}>
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Tab 3: Images ── */}
          {activeTab === 3 && (
            <div>
              <div
                className="border-2 border-dashed border-gray-200 p-8 text-center mb-6 cursor-pointer hover:border-primary-400 transition-colors"
                onClick={() => imageRef.current.click()}
              >
                <ImageIcon size={32} className="mx-auto text-gray-300 mb-3" />
                <p className="text-sm font-medium text-gray-600">Click to upload property images</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP — First image will be the primary</p>
                <input ref={imageRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImageSelect} />
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-6">
                  {images.map((img, i) => (
                    <div key={i} className="relative group">
                      <img src={img.preview} alt="" className="w-full h-24 object-cover" />
                      {i === 0 && (
                        <span className="absolute top-1 left-1 text-xs bg-primary-700 text-white px-1">Primary</span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 bg-red-600 text-white p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div
                className="border-2 border-dashed border-gray-200 p-6 text-center cursor-pointer hover:border-primary-400 transition-colors"
                onClick={() => fpRef.current.click()}
              >
                <Upload size={24} className="mx-auto text-gray-300 mb-2" />
                <p className="text-sm font-medium text-gray-600">Upload Floor Plans</p>
                <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG</p>
                <input
                  ref={fpRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={e =>
                    setFloorPlans(prev => [
                      ...prev,
                      ...Array.from(e.target.files).map(f => ({ file: f, name: f.name })),
                    ])
                  }
                />
              </div>

              {floorPlans.length > 0 && (
                <div className="mt-3 space-y-2">
                  {floorPlans.map((fp, i) => (
                    <div key={i} className="flex items-center justify-between py-2 px-3 bg-gray-50 border border-gray-100">
                      <span className="text-sm text-gray-700">{fp.name}</span>
                      <button
                        type="button"
                        onClick={() => setFloorPlans(prev => prev.filter((_, idx) => idx !== i))}
                        className="text-red-400 hover:text-red-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Tab 4: Contact ── */}
          {activeTab === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-lg">
              <div className="md:col-span-2">
                <label className={labelClass}>Contact Name</label>
                <input
                  value={form.contact_name}
                  onChange={e => update('contact_name', e.target.value)}
                  className={inputClass('contact_name')}
                  placeholder="e.g. PropElite Team"
                />
              </div>
              <div>
                <label className={labelClass}>Contact Phone</label>
                <input
                  value={form.contact_phone}
                  onChange={e => update('contact_phone', e.target.value)}
                  className={inputClass('contact_phone')}
                  placeholder="+91-XXXXX-XXXXX"
                />
              </div>
              <div>
                <label className={labelClass}>Contact Email</label>
                <input
                  type="email"
                  value={form.contact_email}
                  onChange={e => update('contact_email', e.target.value)}
                  className={inputClass('contact_email')}
                />
                <FieldError field="contact_email" />
              </div>

              {/* Summary before submit */}
              <div className="md:col-span-2 mt-4 p-4 bg-gray-50 border border-gray-100 text-sm text-gray-600 space-y-1">
                <p className="font-semibold text-gray-700 mb-2">Ready to submit?</p>
                <p className={form.title ? 'text-green-600' : 'text-red-500'}>
                  {form.title ? `✓ Title: ${form.title}` : '✗ Title is missing'}
                </p>
                <p className={form.location ? 'text-green-600' : 'text-red-500'}>
                  {form.location ? `✓ Location: ${form.location}` : '✗ Location is missing (Tab 2)'}
                </p>
                <p className="text-green-600">✓ Type: {form.type} / {form.listing_type}</p>
                <p className="text-green-600">✓ City: {form.city}</p>
                <p className="text-gray-500">Images: {images.length} | Amenities: {amenities.length}</p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between p-6 border-t border-gray-100 bg-gray-50">
          <button
            onClick={() => setActiveTab(p => Math.max(0, p - 1))}
            disabled={activeTab === 0}
            className="btn-outline text-sm disabled:opacity-30"
          >
            ← Previous
          </button>
          <span className="text-xs text-gray-400">{activeTab + 1} of {TABS.length}</span>
          {activeTab < TABS.length - 1 ? (
            <button onClick={() => setActiveTab(p => p + 1)} className="btn-primary text-sm">
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={mutation.isPending}
              className="btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
            >
              {mutation.isPending && <Loader size={14} className="animate-spin" />}
              {mutation.isPending ? 'Creating...' : 'Create Property'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}