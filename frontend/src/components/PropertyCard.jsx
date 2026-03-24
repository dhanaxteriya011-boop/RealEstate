import { Link } from 'react-router-dom'
import { Heart, MapPin, Maximize2, Building2, Eye } from 'lucide-react'
import { useState } from 'react'
import { propertyAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
 
export default function PropertyCard({ property, onFavoriteToggle }) {
  const [favorited, setFavorited] = useState(property.is_favorited || false)
  const { isAuthenticated } = useAuthStore()
 
  const handleFavorite = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { toast.error('Please login to save properties'); return }
    try {
      const res = await propertyAPI.toggleFavorite(property.id)
      setFavorited(res.data.favorited)
      toast.success(res.data.favorited ? 'Property saved!' : 'Removed from saved')
      onFavoriteToggle?.(property.id, res.data.favorited)
    } catch { toast.error('Something went wrong') }
  }
 
  const primaryImage = property.primary_image || property.images?.[0]
  const imageUrl = primaryImage?.image_url || `https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600`
 
  const typeColors = {
    office: 'bg-blue-100 text-blue-700',
    commercial: 'bg-purple-100 text-purple-700',
    retail: 'bg-green-100 text-green-700',
    industrial: 'bg-orange-100 text-orange-700',
  }
 
  return (
    <Link to={`/property/${property.slug}`}
      className="group bg-white border border-gray-100 card-shadow overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        <img src={imageUrl} alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {property.is_featured && (
            <span className="bg-accent-400 text-dark-900 text-xs font-bold px-2 py-1 uppercase tracking-wider">Featured</span>
          )}
          <span className={`text-xs font-semibold px-2 py-1 uppercase ${typeColors[property.type] || 'bg-gray-100 text-gray-700'}`}>
            {property.type}
          </span>
        </div>
        {/* Listing Type */}
        <span className="absolute top-3 right-10 bg-dark-900/80 text-white text-xs px-2 py-1 uppercase tracking-wider">
          {property.listing_type === 'rent' ? 'For Rent' : property.listing_type === 'sale' ? 'For Sale' : 'Rent/Sale'}
        </span>
        {/* Favorite */}
        <button onClick={handleFavorite}
          className="absolute top-3 right-3 w-7 h-7 bg-white/90 flex items-center justify-center hover:bg-white transition-colors">
          <Heart size={14} className={favorited ? 'fill-red-500 text-red-500' : 'text-gray-400'} />
        </button>
        {/* Grade Badge */}
        {property.grade && (
          <div className="absolute bottom-3 left-3 bg-primary-700 text-white text-xs font-bold px-2 py-1">
            Grade {property.grade}
          </div>
        )}
      </div>
 
      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1 line-clamp-2 group-hover:text-primary-700 transition-colors">
          {property.title}
        </h3>
        <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
          <MapPin size={11} />
          <span>{property.area}, {property.city}</span>
        </div>
 
        {/* Meta Info */}
        <div className="flex gap-3 mb-3 text-xs text-gray-500">
          {property.total_area && (
            <div className="flex items-center gap-1"><Maximize2 size={11} />{property.total_area.toLocaleString()} sqft</div>
          )}
          {property.total_storeys && (
            <div className="flex items-center gap-1"><Building2 size={11} />{property.total_storeys} floors</div>
          )}
          {property.views_count !== undefined && (
            <div className="flex items-center gap-1"><Eye size={11} />{property.views_count}</div>
          )}
        </div>
 
        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
          <div>
            {property.price_on_request ? (
              <span className="text-primary-700 font-semibold text-sm">Price on Request</span>
            ) : (
              <div>
                <span className="text-primary-700 font-bold text-sm">₹{Number(property.price).toLocaleString()}</span>
                <span className="text-gray-400 text-xs"> {property.price_unit}</span>
              </div>
            )}
          </div>
          <span className="text-primary-600 text-xs font-medium group-hover:underline">View Details →</span>
        </div>
      </div>
    </Link>
  )
}