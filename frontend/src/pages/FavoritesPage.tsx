import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { motion } from 'framer-motion'
import { Heart, Star, MapPin, Share2, Filter } from 'lucide-react'
import { getFavoriteRestaurants } from '../api/restaurants'
import { useAuthStore } from '../store/authStore'
import LoadingSpinner from '../components/LoadingSpinner'

const FavoritesPage: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')

  const { data: favorites, isLoading, error, refetch } = useQuery(
    ['favorites', user?.id],
    () => getFavoriteRestaurants(),
    {
      enabled: !!user,
    }
  )

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={() => navigate(-1)}
              className="back-button"
            >
              ← Назад
            </button>
            <h1 className="text-lg font-semibold text-visible">Избранное</h1>
            <div className="w-10"></div>
          </div>
        </div>
        
        <div className="p-6 flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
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
          <h1 className="text-lg font-semibold text-visible">Избранное</h1>
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <Filter size={20} className="text-gray-600" />
          </button>
        </div>
        
        {/* Search Bar */}
        <div className="px-4 pb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Поиск в избранном..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-3 bg-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
            <Heart className="absolute right-4 top-1/2 transform -translate-y-1/2 text-red-400" size={20} fill="currentColor" />
          </div>
        </div>
      </div>

      <div className="p-4">
        {error ? (
          <motion.div 
            className="bg-white rounded-3xl shadow-lg p-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-red-500 mb-4 text-visible">Ошибка загрузки избранных ресторанов</p>
            <button
              onClick={() => refetch()}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg"
            >
              Попробовать снова
            </button>
          </motion.div>
        ) : favorites && favorites.length > 0 ? (
          <div className="space-y-4">
            <motion.p 
              className="text-gray-600 mb-2 text-visible-light"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              Найдено {favorites.length} {favorites.length === 1 ? 'ресторан' : 
                favorites.length < 5 ? 'ресторана' : 'ресторанов'}
            </motion.p>
            
            {favorites.map((restaurant: any) => (
              <motion.div 
                key={restaurant.id}
                className="bg-white rounded-3xl shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex">
                  <div className="w-28 h-28 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center rounded-2xl m-4">
                    <span className="text-white text-2xl font-bold">
                      {restaurant.name.charAt(0)}
                    </span>
                  </div>
                  
                  <div className="flex-1 p-4 pr-2">
                    <div className="flex justify-between">
                      <h3 className="font-bold text-gray-900 text-visible">{restaurant.name}</h3>
                      <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <Share2 size={18} className="text-gray-500" />
                      </button>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mt-2">
                      <Star size={16} className="text-amber-500 fill-current mr-1" />
                      <span className="text-visible font-medium">{restaurant.rating}</span>
                      <span className="mx-2">•</span>
                      <span className="capitalize text-visible-light">{restaurant.cuisine_type}</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mt-2">
                      <MapPin size={16} className="text-gray-500 mr-1" />
                      <span className="text-visible">{restaurant.address}</span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-green-600 text-visible">
                          {'₽'.repeat(restaurant.price_range)}
                        </span>
                      </div>
                      
                      <button className="p-2 rounded-full hover:bg-red-50 transition-colors">
                        <Heart size={20} className="text-red-500 fill-current" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div 
            className="bg-white rounded-3xl shadow-lg p-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Heart size={56} className="text-gray-300 mx-auto mb-4" fill="currentColor" />
            <h2 className="text-xl font-bold text-gray-900 mb-2 text-visible">Пока нет избранных ресторанов</h2>
            <p className="text-gray-600 mb-6 text-visible-light">
              Начните свайпать и добавляйте рестораны в избранное, нажимая на сердечко
            </p>
            <button
              onClick={() => navigate('/swipe')}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg"
            >
              Найти рестораны
            </button>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default FavoritesPage