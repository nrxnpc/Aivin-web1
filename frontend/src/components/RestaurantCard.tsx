import React from 'react'
import { motion } from 'framer-motion'
import { MapPin, Star, Clock, Utensils, Heart } from 'lucide-react'

interface RestaurantCardProps {
  restaurant: {
    restaurant_id: string
    name: string
    description?: string
    cuisine_type: string
    price_range: number
    rating: number
    review_count?: number
    address: string
    images: string[]
    is_open: boolean
    distance?: number
    score?: number
    reasons?: string[]
    features?: Record<string, any>
  }
  onSwipe?: (direction: 'left' | 'right') => void
  onClick?: () => void
  disabled?: boolean
  isPreview?: boolean
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({ 
  restaurant, 
  onSwipe,
  onClick,
  disabled = false,
  isPreview = false
}) => {
  const getPriceRangeText = (range: number) => {
    return '₽'.repeat(range) + '◦'.repeat(4 - range)
  }

  const getStatusColor = (isOpen: boolean) => {
    return isOpen ? 'text-green-500' : 'text-red-500'
  }

  const getStatusText = (isOpen: boolean) => {
    return isOpen ? 'Открыто' : 'Закрыто'
  }

  const formatDistance = (distance?: number) => {
    if (!distance) return null
    return distance < 1000 
      ? `${distance}м`
      : `${(distance / 1000).toFixed(1)}км`
  }

  return (
    <motion.div
      className={`relative w-full h-full bg-card rounded-3xl shadow-glow overflow-hidden border border-border transition-all duration-300 hover:shadow-neon active:scale-[0.97] group ${
        disabled ? 'pointer-events-none' : 'cursor-pointer'
      } ${isPreview ? 'opacity-60' : ''}`}
      initial={{ scale: 0.9, opacity: 0, y: 30 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.9, opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      drag={!disabled && !isPreview ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      onDragEnd={(_, info) => {
        if (disabled || isPreview) return
        const threshold = 150
        if (info.offset.x > threshold && onSwipe) {
          onSwipe('right')
        } else if (info.offset.x < -threshold && onSwipe) {
          onSwipe('left')
        }
      }}
      onClick={onClick}
    >
      {/* Restaurant Image */}
      <div className="relative h-72 overflow-hidden">
        <img
          src={restaurant.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80'}
          alt={restaurant.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80'
          }}
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Status Badge */}
        <div className="absolute top-4 right-4">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-sm ${getStatusColor(restaurant.is_open)} shadow-md`}>
            <Clock size={14} />
            <span className="font-medium">{getStatusText(restaurant.is_open)}</span>
          </div>
        </div>

        {/* Distance Badge */}
        {restaurant.distance && (
          <div className="absolute top-4 left-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-sm text-gray-700 shadow-md">
              <MapPin size={14} />
              <span className="font-medium">{formatDistance(restaurant.distance)}</span>
            </div>
          </div>
        )}

        {/* Score Badge (if available) */}
        {restaurant.score && (
          <div className="absolute bottom-4 right-4">
            <div className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-500 to-indigo-600 text-white backdrop-blur-sm shadow-md">
              <span className="font-medium">{Math.round(restaurant.score * 100)}% Матч</span>
            </div>
          </div>
        )}
        
        {/* Favorite Indicator */}
        <div className="absolute bottom-4 left-4">
          <div className="p-2 rounded-full bg-white/95 backdrop-blur-sm shadow-md">
            <Heart size={18} className="text-gray-400" />
          </div>
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="p-6 space-y-4">
        {/* Header with name and rating */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-2xl font-extrabold bg-gradient-to-r from-primary to-accent text-transparent bg-clip-text mb-1.5 leading-tight drop-shadow-md select-none">
              {restaurant.name}
            </h3>
            <div className="flex items-center gap-2 text-base font-semibold text-accent drop-shadow-[0_1px_2px_rgba(251,113,133,0.22)]">
              <Utensils size={14} />
              <span>{restaurant.cuisine_type}</span>
              <span className="text-gray-400">•</span>
              <span className="text-highlight">{getPriceRangeText(restaurant.price_range)}</span>
            </div>
          </div>
          
          {/* Rating */}
          <div className="flex items-center gap-2 bg-gradient-to-r from-primary-light to-accent-light/80 px-3 py-1.5 rounded-2xl border border-primary/20 shadow">
            <Star size={18} className="text-highlight drop-shadow" />
            <span className="text-md font-bold text-primary-dark">
              {restaurant.rating.toFixed(1)}
            </span>
            {restaurant.review_count && (
              <span className="text-xs text-primary ml-1">
                ({restaurant.review_count})
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        {restaurant.description && (
          <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
            {restaurant.description}
          </p>
        )}

        {/* Address */}
        <div className="flex items-center gap-2.5 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
          <MapPin size={16} className="text-gray-500 flex-shrink-0" />
          <span className="truncate font-medium text-sm">{restaurant.address}</span>
        </div>

        {/* Reasons (if available) */}
        {restaurant.reasons && restaurant.reasons.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {restaurant.reasons.slice(0, 2).map((reason, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200 shadow-sm"
              >
                <span>{reason}</span>
              </span>
            ))}
          </div>
        )}

        {/* Features (if available) */}
        {restaurant.features && Object.keys(restaurant.features).length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {Object.entries(restaurant.features)
              .filter(([_, value]) => value)
              .slice(0, 3)
              .map(([feature, _], index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 shadow-sm"
                >
                  <span>
                    {feature === 'wifi' ? 'Wi-Fi' : 
                     feature === 'parking' ? 'Парковка' :
                     feature === 'delivery' ? 'Доставка' :
                     feature === 'takeout' ? 'Навынос' : 
                     feature}
                  </span>
                </span>
              ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default RestaurantCard