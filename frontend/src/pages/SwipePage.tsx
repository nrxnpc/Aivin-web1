import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, MapPin, User, Heart, Filter, Search } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { useAuthStore, useSwipeStore, useFavoritesStore } from '../store/authStore'
import { useAuth } from '../hooks/useAuth'
import { useTelegramWebApp } from '../hooks/useTelegramWebApp'
import { getRecommendations, logUserAction } from '../api/restaurants'
import RestaurantCard from '../components/RestaurantCard'
import SwipeButtons from '../components/SwipeButtons'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

const SwipePage: React.FC = () => {
  const navigate = useNavigate()
  const { user, preferences, isAuthenticated } = useAuthStore()
  const { authenticate, isLoading: authLoading, error: authError } = useAuth()
  const { isLoading: telegramLoading } = useTelegramWebApp()
  const { currentIndex, incrementIndex, addSwipe } = useSwipeStore()
  const { addFavorite } = useFavoritesStore()
  
  // Check user role and redirect if not a regular user
  useEffect(() => {
    if (user && user.role) {
      if (user.role === 'restaurant_admin') {
        navigate('/admin/restaurant')
        return
      } else if (user.role === 'super_admin') {
        navigate('/admin/dashboard')
        return
      }
    }
  }, [user, navigate])

  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [isCardAnimating, setIsCardAnimating] = useState(false)
  const [hasAttemptedAuth, setHasAttemptedAuth] = useState(false)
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

  // Attempt authentication when user data is available
  useEffect(() => {
    if (user && !isAuthenticated && !hasAttemptedAuth) {
      setHasAttemptedAuth(true)
      authenticate()
    }
  }, [user, isAuthenticated, hasAttemptedAuth, authenticate])

  // If we don't have user data, redirect to welcome page
  useEffect(() => {
    if (!user && !telegramLoading) {
      navigate('/')
    }
  }, [user, telegramLoading, navigate])

  // Fetch recommendations
  const {
    data: recommendations,
    isLoading: recommendationsLoading,
    error: recommendationsError,
    refetch,
  } = useQuery(
    ['recommendations', user?.id, preferences, userLocation],
    () => {
      if (!user || !userLocation) return Promise.resolve([])
      
      // Prepare the filters correctly
      const filters: any = {
        user_id: user.id.toString(),
        location: {
          lat: userLocation.lat,
          lon: userLocation.lon
        },
        max_distance: preferences?.max_distance || 2000,
        budget_min: preferences?.budget_min || 500,
        budget_max: preferences?.budget_max || 5000,
        cuisines: preferences?.preferred_cuisines || [],
        people_count: preferences?.people_count || 2,
        limit: 20,
      }
      
      console.log('Fetching recommendations with filters:', filters)
      
      return getRecommendations(filters).then(data => {
        console.log('Recommendations data received:', data)
        return data
      })
    },
    {
      enabled: !!user && !!userLocation && isAuthenticated,
      refetchOnWindowFocus: false,
      retry: 1, // Only retry once to avoid endless retries
      onError: (error) => {
        console.error('Error fetching recommendations:', error)
        // Log detailed error information
        if (error instanceof Error) {
          console.error('Error message:', error.message)
          console.error('Error stack:', error.stack)
        }
        if ((error as any).response) {
          console.error('Response data:', (error as any).response.data)
          console.error('Response status:', (error as any).response.status)
        }
      }
    }
  )

  const currentRestaurant = recommendations?.[currentIndex]
  const hasMoreCards = recommendations && currentIndex < recommendations.length - 1

  const handleSwipe = async (direction: 'left' | 'right') => {
    if (!currentRestaurant || isCardAnimating) return

    setIsCardAnimating(true)
    const liked = direction === 'right'

    try {
      // Check if user is authenticated and has an ID
      if (!user?.id) {
        console.error('User not authenticated or missing ID')
        toast.error('Ошибка аутентификации')
        setIsCardAnimating(false)
        return
      }

      // Track user action
      await logUserAction(
        user.id.toString(),
        {
          restaurant_id: currentRestaurant.restaurant_id,
          action_type: liked ? 'swipe_right' : 'swipe_left',
          context: { direction, timestamp: new Date().toISOString() }
        }
      )

      // Update local state
      addSwipe(currentRestaurant.restaurant_id, liked)
      
      if (liked) {
        addFavorite(currentRestaurant.restaurant_id)
        // Show success message with option to book
        toast.success(
          <div className="flex flex-col items-center">
            <span>Добавлено в избранное! ❤️</span>
            <button 
              className="mt-2 px-3 py-1 bg-green-500 text-white rounded text-sm"
              onClick={() => navigate(`/payment/${currentRestaurant.restaurant_id}`)}
            >
              Забронировать
            </button>
          </div>,
          { duration: 5000 }
        )
      }

      // Move to next card
      setTimeout(() => {
        incrementIndex()
        setIsCardAnimating(false)
        
        // Show special offer notification for liked restaurants
        if (liked && currentRestaurant.special_offer) {
          toast.success(
            <div>
              <span>🎉 Специальное предложение: {currentRestaurant.special_offer.title}</span>
              <button 
                className="block mt-2 px-3 py-1 bg-green-500 text-white rounded text-sm"
                onClick={() => navigate(`/payment/${currentRestaurant.restaurant_id}`)}
              >
                Воспользоваться
              </button>
            </div>,
            { duration: 5000 }
          )
        }
      }, 300)

    } catch (error) {
      console.error('Error tracking swipe:', error)
      toast.error('Ошибка при обработке действия')
      setIsCardAnimating(false)
    }
  }

  const handleCardClick = () => {
    if (currentRestaurant) {
      navigate(`/restaurant/${currentRestaurant.restaurant_id}`)
    }
  }

  const handleFiltersClick = () => {
    navigate('/filters')
  }

  const handleMapClick = () => {
    navigate('/map')
  }

  const handleProfileClick = () => {
    navigate('/profile')
  }

  const handleAuthClick = () => {
    if (user) {
      authenticate()
    } else {
      // If no user data, go back to welcome page
      navigate('/')
    }
  }

  // Show loading state while authenticating or loading Telegram data
  if (telegramLoading || authLoading || recommendationsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
        <LoadingSpinner size="lg" message="Подбираем рестораны..." />
      </div>
    )
  }

  // Show authentication error
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4">
        <div className="text-center">
          <p className="text-red-500 mb-4 text-visible text-lg">Требуется аутентификация</p>
          <button
            onClick={handleAuthClick}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl font-semibold shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all"
          >
            Войти через Telegram
          </button>
        </div>
      </div>
    )
  }

  if (recommendationsError) {
    console.error('Recommendations error details:', recommendationsError)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-4">
        <div className="text-center">
          <p className="text-red-500 mb-4 text-visible text-lg">Ошибка загрузки рекомендаций</p>
          <p className="text-gray-600 mb-4 text-sm">
            {(recommendationsError as any)?.response?.data?.message || 
             (recommendationsError as any)?.message || 
             'Неизвестная ошибка'}
          </p>
          <button
            onClick={() => refetch()}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl font-semibold shadow-lg hover:from-blue-600 hover:to-indigo-700 transition-all"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    )
  }

  if (!recommendations || recommendations.length === 0) {
    console.log('No recommendations found or recommendations is empty:', recommendations)
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
        <EmptyState
          title="Нет доступных ресторанов"
          description="Попробуйте изменить фильтры поиска"
          actionText="Настроить фильтры"
          onAction={handleFiltersClick}
        />
      </div>
    )
  }

  if (currentIndex >= recommendations.length) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
        <EmptyState
          title="Вы просмотрели все рестораны!"
          description="Хотите посмотреть больше вариантов?"
          actionText="Обновить рекомендации"
          onAction={() => {
            refetch()
            useSwipeStore.getState().resetSwipes()
          }}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-20">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={handleProfileClick}
            className="p-3 rounded-2xl bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <User size={22} className="text-gray-700" />
          </button>
          
          <h1 className="text-xl font-bold text-gray-900">Aivin</h1>
          
          <div className="flex space-x-2">
            <button
              onClick={handleMapClick}
              className="p-3 rounded-2xl bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <MapPin size={22} className="text-gray-700" />
            </button>
            <button
              onClick={handleFiltersClick}
              className="p-3 rounded-2xl bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <Filter size={22} className="text-gray-700" />
            </button>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Поиск ресторанов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-gray-900"
            />
          </div>
        </div>
      </div>

      {/* Restaurant Stack */}
      <div className="relative h-[65vh] mx-4 mt-2 mb-4">
        {recommendationsLoading ? (
          <div className="flex items-center justify-center h-full">
            <LoadingSpinner size="lg" />
          </div>
        ) : recommendationsError ? (
          <div className="flex items-center justify-center h-full">
            <EmptyState
              title="Ошибка загрузки"
              description="Не удалось загрузить рекомендации. Проверьте подключение к интернету."
              actionText="Повторить"
              onAction={() => refetch()}
            />
          </div>
        ) : recommendations && recommendations.length > 0 ? (
          <>
            <AnimatePresence mode="popLayout">
              {recommendations.slice(currentIndex, currentIndex + 3).map((restaurant, index) => (
                <motion.div
                  key={`${restaurant.restaurant_id}-${currentIndex}`}
                  className="absolute inset-0"
                  initial={index === 0 ? { scale: 1, y: 0 } : { scale: 0.95, y: 20 }}
                  animate={index === 0 ? { scale: 1, y: 0 } : { scale: 0.95, y: 20 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ duration: 0.3 }}
                  style={{ zIndex: 3 - index }}
                >
                  <RestaurantCard
                    restaurant={restaurant}
                    onSwipe={index === 0 ? handleSwipe : undefined}
                    onClick={index === 0 ? handleCardClick : undefined}
                    disabled={isCardAnimating}
                    isPreview={index > 0}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
            
            {recommendations.length > 0 && currentIndex >= recommendations.length - 3 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute inset-0 flex items-center justify-center"
                style={{ zIndex: 0 }}
              >
                <EmptyState
                  title="Больше ресторанов"
                  description="Мы подобрали для вас все доступные варианты. Попробуйте изменить фильтры для большего выбора."
                  actionText="Изменить фильтры"
                  onAction={handleFiltersClick}
                  icon={
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
                      <Heart size={48} className="text-blue-500" />
                    </div>
                  }
                />
              </motion.div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <EmptyState
              title="Рестораны не найдены"
              description="Попробуйте изменить фильтры или расширить радиус поиска."
              actionText="Изменить фильтры"
              onAction={handleFiltersClick}
              icon={
                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mb-6 shadow-lg">
                  <MapPin size={48} className="text-gray-400" />
                </div>
              }
            />
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="px-4 pb-6">
        <SwipeButtons
          onDislike={() => handleSwipe('left')}
          onLike={() => handleSwipe('right')}
          onInfo={handleCardClick}
          onUndo={currentIndex > 0 ? () => {} : undefined}
          canUndo={false}
          disabled={recommendationsLoading || isCardAnimating || !currentRestaurant}
        />
      </div>
    </div>
  )
}

export default SwipePage