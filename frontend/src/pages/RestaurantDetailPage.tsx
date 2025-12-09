import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { motion } from 'framer-motion'
import { MapPin, Star, Clock, Phone, Globe, Utensils, Heart, Share2, Bookmark } from 'lucide-react'
import { getRestaurant } from '../api/restaurants'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-hot-toast'

const RestaurantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [isFavorite, setIsFavorite] = useState(false)

  const { data: restaurant, isLoading, error } = useQuery(
    ['restaurant', id],
    () => getRestaurant(id!),
    {
      enabled: !!id,
    }
  )

  const handleShare = async () => {
    const shareData = {
      title: restaurant?.name,
      text: `Посмотри этот ресторан: ${restaurant?.name}`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Ссылка скопирована в буфер обмена')
      }
    } catch (err) {
      console.error('Error sharing:', err)
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href)
        toast.success('Ссылка скопирована в буфер обмена')
      } catch (clipboardErr) {
        console.error('Error copying to clipboard:', clipboardErr)
        toast.error('Не удалось скопировать ссылку')
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !restaurant) {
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
            <h1 className="text-lg font-semibold text-visible">Ошибка</h1>
            <div className="w-10"></div>
          </div>
        </div>

        <div className="p-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-red-600">Ошибка загрузки</h2>
            <p className="text-gray-600 mb-8 text-visible-light">
              Не удалось загрузить информацию о ресторане
            </p>
            
            <button
              onClick={() => navigate('/swipe')}
              className="btn-primary"
            >
              Вернуться к поиску
            </button>
          </div>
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
          <h1 className="text-lg font-semibold text-visible">Детали ресторана</h1>
          <div className="flex space-x-2">
            <button 
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              onClick={handleShare}
            >
              <Share2 size={20} className="text-gray-600" />
            </button>
            <button 
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Bookmark size={20} className={`text-${isFavorite ? 'red-500 fill-current' : 'gray-600'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Restaurant Header */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Restaurant Image */}
          <div className="h-52 bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center relative">
            <span className="text-white text-5xl font-bold">
              {restaurant.name.charAt(0)}
            </span>
            <div className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-md">
              <Heart size={20} className="text-gray-400" />
            </div>
          </div>
          
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-gray-900 text-visible">{restaurant.name}</h2>
              <div className="flex items-center bg-gradient-to-r from-amber-50 to-amber-100 px-4 py-2 rounded-xl border border-amber-200 shadow-sm">
                <Star className="text-amber-500 fill-current" size={20} />
                <span className="ml-1.5 font-bold text-amber-700 text-lg">{restaurant.rating}</span>
                <span className="text-amber-600 text-sm ml-1.5 text-visible-light">({restaurant.review_count})</span>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="flex items-center bg-gray-100 px-3 py-1.5 rounded-full">
                <Utensils size={16} className="text-gray-600 mr-2" />
                <span className="capitalize font-medium text-gray-700 text-sm">{restaurant.cuisine_type}</span>
              </div>
              
              <div className="flex items-center bg-gray-100 px-3 py-1.5 rounded-full">
                <MapPin size={16} className="text-gray-600 mr-2" />
                <span className="font-medium text-gray-700 text-sm">{restaurant.address}</span>
              </div>
            </div>
            
            <div className="flex items-center text-green-600 mb-4">
              <Clock size={18} className="mr-2" />
              <span className="font-medium">Открыто сейчас</span>
            </div>
          </div>
        </motion.div>

        {/* Menu Items */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-6 border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-visible">Меню</h3>
            <span className="text-sm text-gray-500">Популярные блюда</span>
          </div>
          
          {restaurant.menu_items && restaurant.menu_items.length > 0 ? (
            <div className="space-y-5">
              {restaurant.menu_items.map((item: any) => (
                <motion.div 
                  key={item.id} 
                  className="border-b border-gray-100 pb-5 last:border-0 last:pb-0"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-visible">{item.name}</h4>
                      <p className="text-sm text-gray-600 mt-1 text-visible-light line-clamp-2">{item.description}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold text-gray-900 text-visible">{item.price}₽</p>
                      {item.original_price && item.original_price !== item.price && (
                        <p className="text-sm text-gray-500 line-through text-visible-light">{item.original_price}₽</p>
                      )}
                    </div>
                  </div>
                  
                  {item.is_featured && (
                    <span className="inline-block mt-3 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 text-xs font-medium rounded-full border border-blue-200">
                      Популярное
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-6 text-visible-light">Меню пока не добавлено</p>
          )}
        </motion.div>

        {/* Special Offers */}
        {restaurant.active_campaigns && restaurant.active_campaigns.length > 0 && (
          <motion.div 
            className="bg-white rounded-3xl shadow-lg p-6 border border-gray-100"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h3 className="text-xl font-bold mb-5 text-visible">Специальные предложения</h3>
            
            <div className="space-y-4">
              {restaurant.active_campaigns.map((campaign: any) => (
                <motion.div 
                  key={campaign.id} 
                  className="border border-green-200 rounded-2xl p-5 bg-gradient-to-r from-green-50 to-emerald-50"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-green-800 text-visible">{campaign.name}</h4>
                      <p className="text-green-700 text-sm mt-2 text-visible-light">{campaign.description}</p>
                    </div>
                    <div className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                      АКЦИЯ
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm font-medium text-green-600 text-visible-light">
                      {campaign.discount_type === 'percentage' ? (
                        <span>Скидка {campaign.discount_value}%</span>
                      ) : (
                        <span>Скидка {campaign.discount_value}₽</span>
                      )}
                    </div>
                    <button className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-full hover:bg-green-700 transition-colors">
                      Активировать
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Contact Info */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-6 border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h3 className="text-xl font-bold mb-5 text-visible">Контактная информация</h3>
          
          <div className="space-y-4">
            <div className="flex items-center text-visible p-4 rounded-2xl hover:bg-gray-50 transition-colors">
              <div className="p-3 bg-blue-100 rounded-xl mr-4">
                <MapPin size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Адрес</p>
                <p className="text-gray-600 text-sm mt-1">{restaurant.address}</p>
              </div>
            </div>
            
            {restaurant.phone && (
              <div className="flex items-center text-visible p-4 rounded-2xl hover:bg-gray-50 transition-colors">
                <div className="p-3 bg-green-100 rounded-xl mr-4">
                  <Phone size={20} className="text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Телефон</p>
                  <p className="text-gray-600 text-sm mt-1">{restaurant.phone}</p>
                </div>
              </div>
            )}
            
            <div className="flex items-center text-visible p-4 rounded-2xl hover:bg-gray-50 transition-colors">
              <div className="p-3 bg-purple-100 rounded-xl mr-4">
                <Clock size={20} className="text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Часы работы</p>
                <p className="text-gray-600 text-sm mt-1">Ежедневно 10:00 - 23:00</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="space-y-4 pb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <button
            onClick={() => navigate(`/payment/${id}`)}
            className="w-full btn-primary py-4 text-lg font-semibold rounded-2xl"
          >
            Забронировать столик
          </button>
          
          <button
            onClick={() => navigate('/swipe')}
            className="w-full btn-secondary py-4 text-lg font-semibold rounded-2xl"
          >
            Вернуться к поиску
          </button>
        </motion.div>
      </div>
    </div>
  )
}

export default RestaurantDetailPage