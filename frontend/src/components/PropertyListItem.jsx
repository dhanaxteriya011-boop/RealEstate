// ============================================================
// FILE: src/components/PropertyListItem.jsx
// ============================================================
// Horizontal list-view card used in PropertiesPage when grid/list toggle = list
// Copy this entire file into: src/components/PropertyListItem.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Maximize2, Heart, Eye, ChevronRight, Star, Building2 } from 'lucide-react';
import { propertyAPI } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

function formatPrice(price, unit) {
  if (!price) return 'Contact for Price';
  const n = Number(price);
  let label = '';
  if (n >= 10000000) label = `₹${(n / 10000000).toFixed(1)}Cr`;
  else if (n >= 100000) label = `₹${(n / 100000).toFixed(1)}L`;
  else label = `₹${n.toLocaleString('en-IN')}`;
  const unitMap = { per_month: '/mo', per_sqft: '/sqft', per_year: '/yr', total: '' };
  return label + (unitMap[unit] || '');
}

const TYPE_ICONS = {
  office: '🏢', retail: '🏪', industrial: '🏭',
  residential: '🏠', coworking: '💼', warehouse: '📦',
};

export default function PropertyListItem({ property, onFavoriteToggle }) {
  const { user } = useAuthStore();

  async function handleFavorite(e) {
    e.preventDefault();
    if (!user) { toast.error('Login to save properties'); return; }
    try {
      await propertyAPI.toggleFavorite(property.id);
      onFavoriteToggle?.(property.id);
    } catch {
      toast.error('Failed');
    }
  }

  const primaryImage = property.images?.find(i => i.is_primary) || property.images?.[0];
  const imageUrl = primaryImage ? `/storage/${primaryImage.path}` : null;
  const amenities = property.amenities
    ? (typeof property.amenities === 'string' ? JSON.parse(property.amenities) : property.amenities)
    : [];

  return (
    <Link to={`/properties/${property.id}`} className="block group">
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300 flex">

        {/* Image */}
        <div className="relative w-72 flex-shrink-0 overflow-hidden bg-gray-100">
          {imageUrl ? (
            <img src={imageUrl} alt={property.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
              <Building2 className="w-12 h-12 text-primary/30" />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              property.listing_type === 'rent' ? 'bg-primary text-white' : 'bg-amber-500 text-white'
            }`}>
              For {property.listing_type?.charAt(0).toUpperCase() + property.listing_type?.slice(1)}
            </span>
            {property.is_featured && (
              <span className="bg-amber-400 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3 fill-white" /> Featured
              </span>
            )}
          </div>

          {/* Type badge */}
          <div className="absolute bottom-3 left-3">
            <span className="bg-black/60 text-white text-xs px-2 py-1 rounded-lg backdrop-blur-sm">
              {TYPE_ICONS[property.type]} {property.type?.charAt(0).toUpperCase() + property.type?.slice(1)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">
                  {property.property_id || `PROP-${property.id}`}
                </p>
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1">
                  {property.title}
                </h3>
              </div>
              <button onClick={handleFavorite} className="flex-shrink-0 p-2 rounded-full hover:bg-red-50 transition-colors">
                <Heart className={`w-5 h-5 ${property.is_favorited ? 'fill-red-500 text-red-500' : 'text-gray-300 hover:text-red-400'}`} />
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3">
              <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="line-clamp-1">{property.address}, {property.city}</span>
            </div>

            {property.description && (
              <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed mb-3">{property.description}</p>
            )}

            {/* Amenity tags */}
            {amenities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {amenities.slice(0, 4).map(a => (
                  <span key={a} className="text-xs bg-blue-50 text-primary px-2 py-0.5 rounded-full">{a}</span>
                ))}
                {amenities.length > 4 && (
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">+{amenities.length - 4} more</span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-50">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-2xl font-bold text-primary">{formatPrice(property.price, property.price_unit)}</p>
              </div>
              {property.area && (
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Maximize2 className="w-4 h-4" />
                  <span>{Number(property.area).toLocaleString()} {property.area_unit}</span>
                </div>
              )}
              {property.views_count > 0 && (
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{property.views_count}</span>
                </div>
              )}
            </div>
            <span className="flex items-center gap-1 text-primary text-sm font-medium group-hover:gap-2 transition-all">
              View Details <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}