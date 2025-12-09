import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { motion } from 'framer-motion'
import { MapPin, Star, Clock, Filter, Search } from 'lucide-react'
import { getRecommendations } from '../api/restaurants'
import { useAuthStore } from '../store/authStore'
import LoadingSpinner from '../components/LoadingSpinner'
import YandexMap from '../components/YandexMap'

const MapPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, preferences } = useAuthStore()
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          })
        },
        () => {
          // Default to Moscow center if location is denied
          setUserLocation({
            lat: 55.7558,
            lon: 37.6173,
          })
        }
      )
    }
  }, [])

  // Fetch recommendations for map
  const { data: recommendations, isLoading, error } = useQuery(
    ['map-restaurants', user?.id, preferences, userLocation],
    () => {
      if (!user || !userLocation) return Promise.resolve([])
      
      return getRecommendations({
        user_id: user.id.toString(),
        location: userLocation,
        preferences,
        limit: 50, // Show more restaurants on map
      })
    },
    {
      enabled: !!user && !!userLocation,
      refetchOnWindowFocus: false,
    }
  )

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => navigate(-1)}
            className="back-button"
          >
            ← Назад
          </button>
          <h1 className="text-lg font-semibold text-visible">Карта</h1>
          <button 
            onClick={() => navigate('/filters')}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Filter size={20} className="text-gray-600" />
          </button>
        </div>
        
        {/* Search Bar */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Поиск ресторанов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Map Container */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <YandexMap 
            restaurants={recommendations || []}
            userLocation={userLocation}
            onRestaurantSelect={(restaurantId) => navigate(`/restaurant/${restaurantId}`)}
          />
          
          {/* Restaurant List */}
          <div className="p-5">
            <h3 className="text-lg font-bold mb-4 text-visible">Рестораны поблизости</h3>
            
            {recommendations && recommendations.length > 0 ? (
              <div className="space-y-4">
                {recommendations.slice(0, 10).map((restaurant: any) => (
                  <motion.div 
                    key={restaurant.restaurant_id}
                    className="flex items-center p-4 border border-gray-200 rounded-2xl hover:bg-gray-50 cursor-pointer transition-all"
                    onClick={() => navigate(`/restaurant/${restaurant.restaurant_id}`)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl w-16 h-16 flex items-center justify-center">
                      <span className="text-white text-xl font-bold">
                        {restaurant.name.charAt(0)}
                      </span>
                    </div>
                    <div className="ml-4 flex-1">
                      <h4 className="font-bold text-gray-900 text-visible">{restaurant.name}</h4>
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <Star size={14} className="text-amber-500 fill-current mr-1" />
                        <span className="text-visible">{restaurant.rating}</span>
                        <span className="mx-2">•</span>
                        <span className="capitalize text-visible-light">{restaurant.cuisine_type}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{restaurant.distance}м от вас</p>
                    </div>
                    <div className="flex items-center">
                      <Clock size={16} className="text-gray-400 mr-1" />
                      <span className="text-xs text-gray-500">Открыто</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4 text-visible-light">Рестораны не найдены</p>
            )}
          </div>
        </motion.div>
        
        <motion.div 
          className="mt-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <button
            onClick={() => navigate('/swipe')}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all font-medium shadow-lg active:scale-95"
          >
            Вернуться к поиску
          </button>
        </motion.div>
      </div>
    </div>
  )
}

export default MapPage