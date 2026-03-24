// ============================================================
// FILE: src/pages/HomePage.jsx
// ============================================================
import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ChevronLeft, ChevronRight, MapPin, TrendingUp, Building2, Users, Award, ArrowRight } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { propertyAPI } from '../lib/api'
import PropertyCard from '../components/PropertyCard'

const heroSlides = [
  {
    bg: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920',
    title: 'Premium Office Spaces in Chennai',
    subtitle: 'Grade A commercial properties in prime business districts',
    cta: '/properties?type=office&city=Chennai'
  },
  {
    bg: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1920',
    title: 'Retail & Commercial Spaces',
    subtitle: 'High-footfall locations across major Indian cities',
    cta: '/properties?type=retail'
  },
  {
    bg: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920',
    title: 'World-Class Business Parks',
    subtitle: 'Modern amenities with excellent connectivity',
    cta: '/properties/rent'
  }
]

const stats = [
  { icon: Building2, label: 'Properties Listed', value: '500+' },
  { icon: Users, label: 'Happy Clients', value: '2,400+' },
  { icon: MapPin, label: 'Cities Covered', value: '12' },
  { icon: Award, label: 'Years of Excellence', value: '15+' },
]

const propertyTypes = [
  { label: 'Office', icon: '🏢', type: 'office', desc: 'Grade A office spaces' },
  { label: 'Commercial', icon: '🏬', type: 'commercial', desc: 'Prime commercial locations' },
  { label: 'Retail', icon: '🛍️', type: 'retail', desc: 'High-footfall retail spaces' },
  { label: 'Industrial', icon: '🏭', type: 'industrial', desc: 'Modern industrial facilities' },
]

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchType, setSearchType] = useState('rent')
  const navigate = useNavigate()
  const intervalRef = useRef(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(intervalRef.current)
  }, [])

  const { data: featuredData } = useQuery({
    queryKey: ['featured-properties'],
    queryFn: () => propertyAPI.getFeatured().then(r => r.data)
  })

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/properties?search=${encodeURIComponent(searchQuery)}&listing_type=${searchType}`)
  }

  const prevSlide = () => setCurrentSlide(prev => (prev - 1 + heroSlides.length) % heroSlides.length)
  const nextSlide = () => setCurrentSlide(prev => (prev + 1) % heroSlides.length)

  return (
    <div>
      {/* ======================================================== */}
      {/* HERO CAROUSEL */}
      {/* ======================================================== */}
      <section className="relative h-screen min-h-[600px] overflow-hidden">
        {heroSlides.map((slide, i) => (
          <div key={i} className={`absolute inset-0 transition-opacity duration-1000 ${i === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
            <img src={slide.bg} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-dark-900/60 via-dark-900/40 to-dark-900/70" />
          </div>
        ))}

        {/* Hero Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <span className="inline-block text-xs font-semibold tracking-[0.3em] text-accent-400 uppercase mb-4 bg-accent-400/10 px-4 py-2">
              India's Premier Commercial Real Estate
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl text-white mb-4 leading-tight">
              {heroSlides[currentSlide].title}
            </h1>
            <p className="text-lg text-gray-200 mb-10 max-w-2xl mx-auto">
              {heroSlides[currentSlide].subtitle}
            </p>

            {/* Search Box */}
            <div className="bg-white/95 backdrop-blur-sm p-1 shadow-2xl max-w-3xl mx-auto">
              {/* Tabs */}
              <div className="flex border-b border-gray-100 mb-1">
                {['rent', 'sale'].map(t => (
                  <button key={t} onClick={() => setSearchType(t)}
                    className={`flex-1 py-3 text-sm font-semibold uppercase tracking-wider transition-colors ${
                      searchType === t ? 'text-primary-700 border-b-2 border-primary-700' : 'text-gray-500 hover:text-gray-700'
                    }`}>
                    For {t === 'rent' ? 'Rent' : 'Sale'}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSearch} className="flex gap-2 p-2">
                <div className="flex-1 flex items-center gap-2 border border-gray-200 px-4">
                  <Search size={16} className="text-gray-400 shrink-0" />
                  <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search by location, property name, area..."
                    className="flex-1 py-3 text-sm outline-none bg-transparent" />
                </div>
                <select className="border border-gray-200 px-4 py-3 text-sm text-gray-600 bg-white outline-none">
                  <option value="">All Types</option>
                  <option value="office">Office</option>
                  <option value="commercial">Commercial</option>
                  <option value="retail">Retail</option>
                  <option value="industrial">Industrial</option>
                </select>
                <button type="submit" className="bg-primary-700 text-white px-8 py-3 font-semibold text-sm hover:bg-primary-800 transition-colors">
                  Search
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Slide Controls */}
        <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 transition-all">
          <ChevronLeft size={20} />
        </button>
        <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 transition-all">
          <ChevronRight size={20} />
        </button>

        {/* Slide Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => setCurrentSlide(i)}
              className={`w-2 h-2 transition-all ${i === currentSlide ? 'bg-white w-8' : 'bg-white/40'}`} />
          ))}
        </div>
      </section>

      {/* ======================================================== */}
      {/* STATS BAR */}
      {/* ======================================================== */}
      <section className="bg-primary-800 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 text-white">
                <div className="w-10 h-10 bg-white/10 flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <div>
                  <div className="font-display text-2xl font-bold">{value}</div>
                  <div className="text-primary-200 text-xs">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* PROPERTY TYPES */}
      {/* ======================================================== */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title">Browse by Property Type</h2>
            <p className="text-gray-500 mt-2">Find the perfect space for your business needs</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {propertyTypes.map(({ label, icon, type, desc }) => (
              <Link key={type} to={`/properties?type=${type}`}
                className="bg-white border border-gray-100 p-6 hover:border-primary-300 hover:shadow-lg transition-all group text-center">
                <div className="text-4xl mb-3">{icon}</div>
                <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-primary-700">{label}</h3>
                <p className="text-xs text-gray-500">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* FEATURED PROPERTIES */}
      {/* ======================================================== */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <p className="text-primary-600 text-xs font-semibold tracking-[0.2em] uppercase mb-2">✦ Featured Properties</p>
              <h2 className="section-title">Premium Listings</h2>
            </div>
            <Link to="/properties" className="flex items-center gap-2 text-primary-700 text-sm font-medium hover:gap-3 transition-all">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredData?.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* WHY CHOOSE US */}
      {/* ======================================================== */}
      <section className="py-20 px-4 bg-dark-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-accent-400 text-xs font-semibold tracking-[0.2em] uppercase mb-3">Why PropElite</p>
              <h2 className="font-display text-4xl md:text-5xl text-white mb-6">
                India's Most Trusted Commercial Real Estate Platform
              </h2>
              <p className="text-gray-300 leading-relaxed mb-8">
                With 15+ years of expertise, we connect businesses with premium Grade A office spaces, retail, and industrial properties across 12 major Indian cities.
              </p>
              <div className="space-y-4">
                {['Expert Local Market Knowledge', 'Transparent Pricing — No Hidden Fees', 'End-to-End Support from Search to Move-in', 'Grade A Verified Properties Only'].map(item => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-accent-400 flex items-center justify-center shrink-0">
                      <span className="text-dark-900 text-xs font-bold">✓</span>
                    </div>
                    <span className="text-gray-200 text-sm">{item}</span>
                  </div>
                ))}
              </div>
              <Link to="/about" className="mt-8 inline-flex items-center gap-2 bg-accent-400 text-dark-900 px-6 py-3 font-semibold text-sm hover:bg-accent-500 transition-colors">
                Learn More <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400" alt="Office" className="w-full h-48 object-cover" />
              <img src="https://images.unsplash.com/photo-1505409859467-3a796fd5798e?w=400" alt="Lobby" className="w-full h-48 object-cover mt-8" />
              <img src="https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=400" alt="Meeting" className="w-full h-48 object-cover" />
              <img src="https://images.unsplash.com/photo-1568992687947-868a62a9f521?w=400" alt="Workspace" className="w-full h-48 object-cover mt-8" />
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* CITIES */}
      {/* ======================================================== */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="section-title mb-2">Properties Across India</h2>
          <p className="text-gray-500 mb-10">Explore commercial spaces in major business hubs</p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Chennai', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Pune', 'Delhi NCR', 'Kolkata', 'Ahmedabad'].map(city => (
              <Link key={city} to={`/properties?city=${city}`}
                className="border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:border-primary-400 hover:text-primary-700 hover:shadow-md transition-all">
                <MapPin size={12} className="inline mr-1" />{city}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* CTA */}
      {/* ======================================================== */}
      <section className="py-16 px-4 bg-primary-700">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl text-white mb-4">
            Ready to Find Your Next Office Space?
          </h2>
          <p className="text-primary-200 mb-8">Our advisors are ready to help you find the perfect commercial property.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/properties" className="bg-white text-primary-800 px-8 py-4 font-semibold text-sm hover:bg-gray-100 transition-colors">
              Browse Properties
            </Link>
            <Link to="/contact" className="border-2 border-white text-white px-8 py-4 font-semibold text-sm hover:bg-white hover:text-primary-800 transition-colors">
              Contact an Advisor
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}