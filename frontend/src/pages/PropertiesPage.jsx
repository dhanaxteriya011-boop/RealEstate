import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { SlidersHorizontal, Grid, List, Search, X, ChevronDown } from 'lucide-react'
import { propertyAPI } from '../lib/api'
import PropertyCard from '../components/PropertyCard'
import PropertyListItem from '../components/PropertyListItem'
 
const PROPERTY_TYPES = ['office', 'commercial', 'retail', 'industrial', 'residential']
const GRADES = ['A+', 'A', 'B+', 'B', 'C']
const CITIES = ['Chennai', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Pune', 'Delhi NCR']
const SORT_OPTIONS = [
  { label: 'Latest First', value: 'created_at:desc' },
  { label: 'Most Viewed', value: 'views_count:desc' },
  { label: 'Price: Low to High', value: 'price:asc' },
  { label: 'Price: High to Low', value: 'price:desc' },
]
 
export default function PropertiesPage({ listingType }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(1)
 
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    city: searchParams.get('city') || '',
    grade: searchParams.get('grade') || '',
    listing_type: listingType || searchParams.get('listing_type') || '',
    min_area: '',
    max_area: '',
    sort_by: 'created_at',
    sort_dir: 'desc',
  })
 
  const { data, isLoading } = useQuery({
    queryKey: ['properties', filters, page],
    queryFn: () => propertyAPI.getAll({ ...filters, page, per_page: 12 }).then(r => r.data),
    keepPreviousData: true,
  })
 
  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(1)
  }
 
  const clearFilters = () => {
    setFilters({ search: '', type: '', city: '', grade: '', listing_type: listingType || '', min_area: '', max_area: '', sort_by: 'created_at', sort_dir: 'desc' })
    setPage(1)
  }
 
  const activeFiltersCount = [filters.type, filters.city, filters.grade, filters.min_area, filters.max_area].filter(Boolean).length
 
  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Header */}
      <div className="bg-dark-900 py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="font-display text-3xl text-white mb-2">
            {listingType === 'rent' ? 'Properties For Rent' : listingType === 'sale' ? 'Properties For Sale' : 'All Properties'}
          </h1>
          <p className="text-gray-400 text-sm">{data?.total || '...'} properties available</p>
        </div>
      </div>
 
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search & Controls Bar */}
        <div className="bg-white border border-gray-200 p-4 mb-6 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-1 items-center gap-3 min-w-64">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" value={filters.search}
                onChange={e => updateFilter('search', e.target.value)}
                placeholder="Search properties..."
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 focus:outline-none focus:border-primary-500" />
            </div>
            <select value={filters.city} onChange={e => updateFilter('city', e.target.value)}
              className="border border-gray-200 px-3 py-2.5 text-sm text-gray-600 focus:outline-none">
              <option value="">All Cities</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border transition-colors ${showFilters ? 'bg-primary-700 text-white border-primary-700' : 'border-gray-200 text-gray-700 hover:border-primary-400'}`}>
              <SlidersHorizontal size={15} />
              Filters {activeFiltersCount > 0 && <span className="bg-accent-400 text-dark-900 text-xs w-5 h-5 flex items-center justify-center font-bold">{activeFiltersCount}</span>}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <select onChange={e => {
              const [by, dir] = e.target.value.split(':')
              setFilters(prev => ({ ...prev, sort_by: by, sort_dir: dir }))
            }} className="border border-gray-200 px-3 py-2.5 text-sm text-gray-600 focus:outline-none">
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <div className="flex border border-gray-200">
              <button onClick={() => setView('grid')} className={`p-2.5 ${view === 'grid' ? 'bg-primary-700 text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                <Grid size={15} />
              </button>
              <button onClick={() => setView('list')} className={`p-2.5 ${view === 'list' ? 'bg-primary-700 text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
 
        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white border border-gray-200 p-6 mb-6 animate-slide-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-900">Advanced Filters</h3>
              <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1">
                <X size={14} /> Clear All
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Type</label>
                <select value={filters.type} onChange={e => updateFilter('type', e.target.value)}
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none">
                  <option value="">All</option>
                  {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Grade</label>
                <select value={filters.grade} onChange={e => updateFilter('grade', e.target.value)}
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none">
                  <option value="">All Grades</option>
                  {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Listing</label>
                <select value={filters.listing_type} onChange={e => updateFilter('listing_type', e.target.value)}
                  className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none">
                  <option value="">All</option>
                  <option value="rent">For Rent</option>
                  <option value="sale">For Sale</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Min Area (sqft)</label>
                <input type="number" value={filters.min_area} onChange={e => updateFilter('min_area', e.target.value)}
                  placeholder="e.g. 1000" className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Max Area (sqft)</label>
                <input type="number" value={filters.max_area} onChange={e => updateFilter('max_area', e.target.value)}
                  placeholder="e.g. 50000" className="w-full border border-gray-200 px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
          </div>
        )}
 
        {/* Results */}
        {isLoading ? (
          <div className={`grid ${view === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'grid-cols-1 gap-4'}`}>
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="bg-white border border-gray-100 h-72 animate-pulse">
                <div className="bg-gray-200 h-48" />
                <div className="p-4 space-y-2">
                  <div className="bg-gray-200 h-4 w-3/4" />
                  <div className="bg-gray-200 h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className={view === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
              : 'space-y-4'
            }>
              {data?.data?.map(property => (
                view === 'grid'
                  ? <PropertyCard key={property.id} property={property} />
                  : <PropertyListItem key={property.id} property={property} />
              ))}
            </div>
 
            {/* Pagination */}
            {data?.last_page > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: data.last_page }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-9 h-9 text-sm font-medium transition-colors ${p === page ? 'bg-primary-700 text-white' : 'border border-gray-200 text-gray-700 hover:border-primary-400'}`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
 
            {data?.data?.length === 0 && (
              <div className="text-center py-20 text-gray-400">
                <Building2 size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">No properties found</p>
                <p className="text-sm mt-1">Try adjusting your filters</p>
                <button onClick={clearFilters} className="mt-4 btn-primary text-sm">Clear Filters</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
 