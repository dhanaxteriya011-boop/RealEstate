import { useState, useRef, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form' // Moved to top
import {
  MapPin, Phone, Mail, Heart, Share2, Eye, Calendar,
  ChevronLeft, ChevronRight, X, Building2, Plane, Car,
  Bus, Utensils, Hotel, Maximize2, Check, MessageCircle
} from 'lucide-react'
import { FaFacebook, FaLinkedin } from 'react-icons/fa'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { propertyAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import EnquiryModal from '../components/EnquiryModal'
import BookingModal from '../components/BookingModal'
import { ShareModal } from '../components/ShareModal'
import PropertyCard from '../components/PropertyCard'
import toast from 'react-hot-toast'
import 'leaflet/dist/leaflet.css'

const sections = ['Description', 'Building Information', 'Amenities', 'Location', 'Floor Plan', 'Contact us']

export default function PropertyDetailPage() {
  const { slug } = useParams()
  const { isAuthenticated } = useAuthStore()
  const [activeSection, setActiveSection] = useState('Description')
  const [currentImg, setCurrentImg] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [favorited, setFavorited] = useState(false)
  const [showPhone, setShowPhone] = useState(false)
  const [showEnquiry, setShowEnquiry] = useState(false)
  const [showBooking, setShowBooking] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const sectionRefs = useRef({})

  // 1. Fetch main property data
  const { data, isLoading, isError } = useQuery({
    queryKey: ['property', slug],
    queryFn: async () => {
      const res = await propertyAPI.getOne(slug)
      return res.data
    },
    enabled: !!slug, // Prevents calling /api/properties/undefined
    retry: 1
  })

  const property = data?.property || data; // Handle both {property:{}} and direct {} responses

  // Sync favorited state when data loads
  useEffect(() => {
    if (property) {
      setFavorited(!!property.is_favorited)
    }
  }, [property])

  // 2. Fetch similar properties
  const { data: similar } = useQuery({
    queryKey: ['similar', property?.id],
    queryFn: () => propertyAPI.getSimilar(property.id).then(r => r.data),
    enabled: !!property?.id
  })

  const scrollToSection = (section) => {
    setActiveSection(section)
    const el = sectionRefs.current[section]
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  }

  const handleFavorite = async () => {
    if (!isAuthenticated) { toast.error('Please login to save'); return }
    try {
      const res = await propertyAPI.toggleFavorite(property.id)
      setFavorited(res.data.favorited)
      toast.success(res.data.favorited ? 'Saved to favorites' : 'Removed from favorites')
    } catch { toast.error('Error updating favorites') }
  }

  if (isLoading) return (
    <div className="min-h-screen pt-20 flex items-center justify-center">
      <div className="space-y-4 w-full max-w-5xl px-4">
        <div className="bg-gray-200 h-96 animate-pulse" />
        <div className="bg-gray-200 h-8 w-1/2 animate-pulse" />
        <div className="bg-gray-200 h-4 w-1/3 animate-pulse" />
      </div>
    </div>
  )

  if (isError || !property) return (
    <div className="min-h-screen pt-20 flex flex-col items-center justify-center text-gray-500">
      <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
      <Link to="/properties" className="text-primary-600 hover:underline">Back to listings</Link>
    </div>
  )

  const images = property.images?.length ? property.images : [{ image_url: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200' }]

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 py-3 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Link to="/" className="hover:text-primary-600">Home</Link>
            <span>/</span>
            <Link to="/properties" className="hover:text-primary-600">Properties</Link>
            <span>/</span>
            <span className="text-gray-700 font-medium truncate max-w-48">{property.title}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: Main Content */}
          <div className="lg:col-span-2 space-y-0">

            {/* Property Header */}
            <div className="bg-white p-6 border border-gray-100 mb-1">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="badge bg-primary-100 text-primary-700 uppercase text-[10px] font-bold px-2 py-0.5">{property.type}</span>
                {property.grade && <span className="badge bg-accent-400/20 text-accent-600 uppercase text-[10px] font-bold px-2 py-0.5">Grade {property.grade}</span>}
                <span className="badge bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5">{property.property_id}</span>
              </div>
              <h1 className="font-display text-2xl md:text-3xl text-dark-800 mb-2">{property.title}</h1>
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                <MapPin size={14} />
                <span>{property.location}, {property.area}, {property.city}</span>
              </div>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Price</p>
                  <p className="text-xl font-bold text-primary-700">
                    {property.price_on_request 
                      ? "Price on Request" 
                      : `₹${Number(property.price).toLocaleString()} `}
                    {!property.price_on_request && <span className="text-sm font-normal text-gray-500">{property.price_unit}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-gray-400"><Eye size={12} />{property.views_count || 0} views</span>
                  <button onClick={handleFavorite}
                    className={`flex items-center gap-1.5 px-3 py-2 text-sm border transition-all ${favorited ? 'border-red-300 bg-red-50 text-red-600' : 'border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-500'}`}>
                    <Heart size={14} className={favorited ? 'fill-red-500' : ''} />
                    {favorited ? 'Saved' : 'Save'}
                  </button>
                  <button onClick={() => setShowShare(true)}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 text-gray-600 hover:border-primary-400 transition-all">
                    <Share2 size={14} /> Share
                  </button>
                </div>
              </div>
            </div>

            {/* Image Gallery */}
            <div className="bg-white border border-gray-100 mb-1">
              <div className="relative bg-gray-200">
                <img src={images[currentImg]?.image_url} alt={property.title}
                  className="w-full h-72 md:h-[450px] object-cover cursor-pointer"
                  onClick={() => setLightboxOpen(true)} />
                {images.length > 1 && (
                  <>
                    <button onClick={() => setCurrentImg(p => (p - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 transition-colors">
                      <ChevronLeft size={18} />
                    </button>
                    <button onClick={() => setCurrentImg(p => (p + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 transition-colors">
                      <ChevronRight size={18} />
                    </button>
                    <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1">
                      {currentImg + 1} / {images.length}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Section Navigation */}
            <div className="bg-white border border-gray-100 sticky top-[64px] z-30">
              <div className="flex overflow-x-auto scrollbar-hide">
                {sections.map(section => (
                  <button key={section} onClick={() => scrollToSection(section)}
                    className={`px-5 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                      activeSection === section ? 'border-primary-700 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}>
                    {section}
                  </button>
                ))}
              </div>
            </div>

            {/* Sections Content */}
            <div className="space-y-1">
              <div ref={el => sectionRefs.current['Description'] = el} className="bg-white border border-gray-100 p-6">
                <h2 className="font-display text-xl text-dark-800 mb-4">Description</h2>
                <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">{property.description}</p>
              </div>

              <div ref={el => sectionRefs.current['Building Information'] = el} className="bg-white border border-gray-100 p-6">
                <h2 className="font-display text-xl text-dark-800 mb-6">Building Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border border-gray-100">
                  {[
                    { icon: Plane, label: 'Airport', value: property.airport_distance },
                    { icon: Utensils, label: 'Food Court', value: property.food_court },
                    { icon: Car, label: 'Parking', value: property.parking_info },
                    { icon: Bus, label: 'Transport', value: property.transport_info },
                    { icon: Building2, label: 'Year Built', value: property.year_built },
                    { icon: Maximize2, label: 'Total Area', value: property.total_area ? `${property.total_area.toLocaleString()} sqft` : null },
                  ].filter(item => item.value).map(({ icon: Icon, label, value }, i) => (
                    <div key={label} className={`flex gap-4 p-4 border-b border-gray-100 ${i % 2 === 0 ? 'md:border-r' : ''}`}>
                      <Icon size={16} className="text-primary-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">{label}</p>
                        <p className="text-sm text-gray-800 font-medium">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(property.amenities?.length > 0 || property.nearby_hotels || property.nearby_restaurants) && (
                <div ref={el => sectionRefs.current['Amenities'] = el} className="bg-white border border-gray-100 p-6">
                  <h2 className="font-display text-xl text-dark-800 mb-4">Amenities</h2>
                  {property.amenities?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                      {property.amenities.map(a => (
                        <span key={a} className="bg-primary-50 text-primary-700 text-xs px-3 py-1.5 font-medium border border-primary-100">{a}</span>
                      ))}
                    </div>
                  )}
                  <div className="space-y-4">
                    {property.nearby_hotels && (
                      <div className="flex gap-3">
                        <Hotel size={16} className="text-gray-400 mt-0.5 shrink-0" />
                        <div><p className="text-[10px] font-bold text-gray-500 uppercase">Nearby Hotels</p><p className="text-sm text-gray-700">{property.nearby_hotels}</p></div>
                      </div>
                    )}
                    {property.nearby_restaurants && (
                      <div className="flex gap-3">
                        <Utensils size={16} className="text-gray-400 mt-0.5 shrink-0" />
                        <div><p className="text-[10px] font-bold text-gray-500 uppercase">Nearby Restaurants</p><p className="text-sm text-gray-700">{property.nearby_restaurants}</p></div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {property.latitude && property.longitude && (
                <div ref={el => sectionRefs.current['Location'] = el} className="bg-white border border-gray-100 p-6">
                  <h2 className="font-display text-xl text-dark-800 mb-4">Location</h2>
                  <div className="h-72 border border-gray-200 z-0">
                    <MapContainer center={[property.latitude, property.longitude]} zoom={14} style={{ height: '100%', width: '100%' }}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[property.latitude, property.longitude]}>
                        <Popup>{property.title}</Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                </div>
              )}

              {property.floor_plans?.length > 0 && (
                <div ref={el => sectionRefs.current['Floor Plan'] = el} className="bg-white border border-gray-100 p-6">
                  <h2 className="font-display text-xl text-dark-800 mb-4">Floor Plan</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {property.floor_plans.map(fp => (
                      <div key={fp.id} className="border border-gray-100 p-3 hover:shadow-md transition-shadow">
                        <img src={fp.file_url} alt={fp.title} className="w-full h-48 object-contain bg-gray-50 mb-3" />
                        <p className="text-sm font-bold text-gray-800">{fp.title}</p>
                        {fp.area && <p className="text-xs text-gray-400">{fp.area.toLocaleString()} sqft</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div ref={el => sectionRefs.current['Contact us'] = el} className="bg-white border border-gray-100 p-6">
                <h2 className="font-display text-xl text-dark-800 mb-6">Contact us</h2>
                <EnquiryForm propertyId={property.id} />
              </div>
            </div>

            {/* Similar Properties */}
            {similar?.length > 0 && (
              <div className="mt-12">
                <h2 className="font-display text-2xl text-dark-800 mb-6">Similar Properties</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {similar.map(p => <PropertyCard key={p.id} property={p} />)}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Sidebar */}
          <div className="space-y-4">
            <div className="bg-white border border-gray-100 p-5 sticky top-24">
              <div className="border-b border-gray-100 pb-4 mb-4">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Listed by</p>
                <p className="font-bold text-gray-900">{property.contact_name || 'PropElite Team'}</p>
              </div>

              <div className="space-y-3">
                <button onClick={() => setShowPhone(!showPhone)}
                  className="w-full flex items-center justify-center gap-2 bg-primary-700 text-white py-3.5 font-bold text-sm hover:bg-primary-800 transition-colors">
                  <Phone size={16} />
                  {showPhone ? property.contact_phone || '+91-86575-80000' : 'Call Now'}
                </button>

                <button onClick={() => setShowEnquiry(true)}
                  className="w-full flex items-center justify-center gap-2 border-2 border-primary-700 text-primary-700 py-3.5 font-bold text-sm hover:bg-primary-50 transition-colors">
                  <Mail size={16} /> Send Enquiry
                </button>

                <button onClick={() => setShowBooking(true)}
                  className="w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-700 py-3.5 font-bold text-sm hover:border-primary-400 transition-colors">
                  <Calendar size={16} /> Schedule Viewing
                </button>
              </div>

              <div className="flex justify-center gap-4 mt-6 pt-6 border-t border-gray-100">
                <a href={`https://wa.me/?text=${encodeURIComponent(property.title + ' ' + window.location.href)}`} target="_blank" rel="noreferrer" className="text-green-600 hover:scale-110 transition-transform"><MessageCircle size={20} /></a>
                <a href={`https://facebook.com/sharer?u=${window.location.href}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:scale-110 transition-transform"><FaFacebook size={20} /></a>
                <a href={`https://linkedin.com/sharing/share-offsite/?url=${window.location.href}`} target="_blank" rel="noreferrer" className="text-blue-700 hover:scale-110 transition-transform"><FaLinkedin size={20} /></a>
              </div>
            </div>

            <div className="bg-dark-900 text-white p-5">
              <p className="text-[10px] text-gray-400 uppercase font-bold mb-2">Property Reference</p>
              <p className="font-mono text-lg font-bold tracking-wider">{property.property_id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showEnquiry && <EnquiryModal property={property} onClose={() => setShowEnquiry(false)} />}
      {showBooking && <BookingModal property={property} onClose={() => setShowBooking(false)} />}
      {showShare && <ShareModal property={property} onClose={() => setShowShare(false)} />}

      {/* Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4" onClick={() => setLightboxOpen(false)}>
          <button className="absolute top-6 right-6 text-white hover:text-primary-400"><X size={32} /></button>
          <img src={images[currentImg]?.image_url} alt="" className="max-w-full max-h-[90vh] object-contain" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  )
}

function EnquiryForm({ propertyId }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm()
  const [submitted, setSubmitted] = useState(false)
  const [enquiryType, setEnquiryType] = useState('rent')

  const onSubmit = async (formData) => {
    try {
      await propertyAPI.submitEnquiry(propertyId, { ...formData, enquiry_type: enquiryType })
      setSubmitted(true)
      reset()
      toast.success('Enquiry sent successfully!')
    } catch { toast.error('Failed to send enquiry') }
  }

  if (submitted) return (
    <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200">
      <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <Check size={24} />
      </div>
      <h3 className="font-bold text-gray-900 mb-1">Enquiry Sent!</h3>
      <p className="text-sm text-gray-500 mb-4">Our team will contact you shortly.</p>
      <button onClick={() => setSubmitted(false)} className="text-primary-700 text-xs font-bold hover:underline">Send another enquiry</button>
    </div>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Enquiry Type</p>
        <div className="flex flex-wrap gap-2">
          {['rent', 'buy', 'list', 'fitout'].map(type => (
            <button key={type} type="button" onClick={() => setEnquiryType(type)}
              className={`px-4 py-2 text-xs font-bold border uppercase transition-all ${
                enquiryType === type ? 'bg-primary-700 text-white border-primary-700' : 'border-gray-200 text-gray-600 hover:border-primary-700'
              }`}>
              {type}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input {...register('first_name', { required: true })} placeholder="First Name *" className="w-full p-3 bg-gray-50 border border-gray-200 text-sm focus:border-primary-700 outline-none" />
        <input {...register('last_name', { required: true })} placeholder="Last Name *" className="w-full p-3 bg-gray-50 border border-gray-200 text-sm focus:border-primary-700 outline-none" />
        <input {...register('email', { required: true })} type="email" placeholder="Email Address *" className="w-full p-3 bg-gray-50 border border-gray-200 text-sm focus:border-primary-700 outline-none" />
        <input {...register('phone', { required: true })} placeholder="Phone Number *" className="w-full p-3 bg-gray-50 border border-gray-200 text-sm focus:border-primary-700 outline-none" />
        <input {...register('company')} placeholder="Company Name" className="w-full p-3 bg-gray-50 border border-gray-200 text-sm focus:border-primary-700 outline-none md:col-span-2" />
        <textarea {...register('message')} placeholder="Tell us about your requirements..." rows={4} className="w-full p-3 bg-gray-50 border border-gray-200 text-sm focus:border-primary-700 outline-none md:col-span-2 resize-none" />
      </div>
      <button type="submit" disabled={isSubmitting}
        className="w-full bg-dark-900 text-white py-4 font-bold text-sm uppercase tracking-widest hover:bg-primary-700 transition-colors disabled:opacity-50">
        {isSubmitting ? 'Sending...' : 'Submit Enquiry'}
      </button>
    </form>
  )
}