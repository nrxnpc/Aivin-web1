import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { updateUserPreferences } from '../api/auth'

const FiltersPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, preferences, setUser, updatePreferences } = useAuthStore()

  // Initialize state with user preferences or defaults
  const [filters, setFilters] = useState({
    budget_min: preferences?.budget_min || 500,
    budget_max: preferences?.budget_max || 3000,
    max_distance: preferences?.max_distance || 2000,
    people_count: preferences?.people_count || 2,
    preferred_cuisines: [...(preferences?.preferred_cuisines || [])],
    dietary_restrictions: [...(preferences?.dietary_restrictions || [])],
  })

  // Update local state when preferences change
  useEffect(() => {
    setFilters({
      budget_min: preferences?.budget_min || 500,
      budget_max: preferences?.budget_max || 3000,
      max_distance: preferences?.max_distance || 2000,
      people_count: preferences?.people_count || 2,
      preferred_cuisines: [...(preferences?.preferred_cuisines || [])],
      dietary_restrictions: [...(preferences?.dietary_restrictions || [])],
    })
  }, [preferences])

  // Cuisine translations
  const cuisineTranslations: Record<string, string> = {
    'italian': 'Итальянская',
    'japanese': 'Японская',
    'russian': 'Русская',
    'georgian': 'Грузинская',
    'american': 'Американская',
    'chinese': 'Китайская',
    'french': 'Французская',
    'mexican': 'Мексиканская',
    'indian': 'Индийская',
    'thai': 'Тайская'
  }

  const [cuisines] = useState([
    'italian', 'japanese', 'russian', 'georgian', 'american',
    'chinese', 'french', 'mexican', 'indian', 'thai'
  ])

  // Dietary restriction translations
  const dietaryTranslations: Record<string, string> = {
    'vegetarian': 'Вегетарианское',
    'vegan': 'Веганское',
    'gluten_free': 'Без глютена',
    'kosher': 'Кошерное',
    'halal': 'Халяль'
  }

  const [dietaryOptions] = useState([
    'vegetarian', 'vegan', 'gluten_free', 'kosher', 'halal'
  ])

  const handleCuisineToggle = (cuisine: string) => {
    setFilters(prev => {
      const current = [...prev.preferred_cuisines]
      if (current.includes(cuisine)) {
        return {
          ...prev,
          preferred_cuisines: current.filter(c => c !== cuisine)
        }
      } else {
        return {
          ...prev,
          preferred_cuisines: [...current, cuisine]
        }
      }
    })
  }

  const handleDietaryToggle = (restriction: string) => {
    setFilters(prev => {
      const current = [...prev.dietary_restrictions]
      if (current.includes(restriction)) {
        return {
          ...prev,
          dietary_restrictions: current.filter(r => r !== restriction)
        }
      } else {
        return {
          ...prev,
          dietary_restrictions: [...current, restriction]
        }
      }
    })
  }

  const handleApplyFilters = async () => {
    try {
      if (user) {
        // Get token from localStorage
        const token = localStorage.getItem('auth_token')
        if (token) {
          // Update user preferences in backend
          await updateUserPreferences(token, filters)
          
          // Update local store
          updatePreferences(filters)
        }
      }
      
      // Navigate back to swipe page
      navigate('/swipe')
    } catch (error) {
      console.error('Error updating preferences:', error)
      // Still navigate back even if update fails
      navigate('/swipe')
    }
  }

  // Reset to default filters
  const handleResetFilters = () => {
    const defaultFilters = {
      budget_min: 500,
      budget_max: 3000,
      max_distance: 2000,
      people_count: 2,
      preferred_cuisines: [],
      dietary_restrictions: [],
    }
    
    setFilters(defaultFilters)
    // Update preferences in store immediately
    updatePreferences(defaultFilters)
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
          <h1 className="text-lg font-semibold text-visible">Фильтры поиска</h1>
          <button
            onClick={handleApplyFilters}
            className="px-4 py-2 bg-blue-500 text-white rounded-xl text-sm hover:bg-blue-600 transition-colors font-medium"
          >
            Применить
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6 pb-24">
        {/* Budget Range */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="text-lg font-bold mb-5 text-visible">Бюджет на человека (₽)</h3>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1">
              <label className="text-sm text-gray-600 mb-2 block text-visible-light">От</label>
              <input
                type="number"
                value={filters.budget_min}
                onChange={(e) => setFilters({...filters, budget_min: Number(e.target.value)})}
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                min="0"
              />
            </div>
            <div className="flex-1">
              <label className="text-sm text-gray-600 mb-2 block text-visible-light">До</label>
              <input
                type="number"
                value={filters.budget_max}
                onChange={(e) => setFilters({...filters, budget_max: Number(e.target.value)})}
                className="w-full p-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                min="0"
              />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500 text-visible-light">
            Текущий диапазон: {filters.budget_min}₽ - {filters.budget_max}₽
          </div>
        </motion.div>

        {/* Distance */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h3 className="text-lg font-bold mb-5 text-visible">Максимальное расстояние</h3>
          <div className="flex items-center mb-4">
            <input
              type="range"
              min="100"
              max="5000"
              step="100"
              value={filters.max_distance}
              onChange={(e) => setFilters({...filters, max_distance: Number(e.target.value)})}
              className="flex-1 h-3 bg-gray-200 rounded-full appearance-none cursor-pointer accent-blue-500"
            />
            <span className="ml-4 text-lg font-medium w-24 text-visible">
              {filters.max_distance >= 1000 
                ? `${(filters.max_distance / 1000).toFixed(1)} км` 
                : `${filters.max_distance} м`}
            </span>
          </div>
          <div className="mt-2 text-sm text-gray-500 text-visible-light">
            Показывать рестораны в радиусе {filters.max_distance >= 1000 
              ? `${(filters.max_distance / 1000).toFixed(1)} км` 
              : `${filters.max_distance} м`}
          </div>
        </motion.div>

        {/* People Count */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h3 className="text-lg font-bold mb-5 text-visible">Количество людей</h3>
          <div className="flex items-center justify-center mb-4">
            <button
              onClick={() => setFilters({...filters, people_count: Math.max(1, filters.people_count - 1)})}
              disabled={filters.people_count <= 1}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold transition-all ${
                filters.people_count <= 1 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 active:scale-95'
              }`}
            >
              -
            </button>
            <span className="mx-6 text-2xl font-bold w-12 text-center text-visible">
              {filters.people_count}
            </span>
            <button
              onClick={() => setFilters({...filters, people_count: Math.min(10, filters.people_count + 1)})}
              disabled={filters.people_count >= 10}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold transition-all ${
                filters.people_count >= 10 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 active:scale-95'
              }`}
            >
              +
            </button>
          </div>
          <div className="mt-2 text-center text-sm text-gray-500 text-visible-light">
            {filters.people_count} {filters.people_count === 1 ? 'человек' : 
              filters.people_count < 5 ? 'человека' : 'человек'}
          </div>
        </motion.div>

        {/* Preferred Cuisines */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h3 className="text-lg font-bold mb-5 text-visible">Предпочитаемая кухня</h3>
          <div className="flex flex-wrap gap-3">
            {cuisines.map(cuisine => (
              <button
                key={cuisine}
                onClick={() => handleCuisineToggle(cuisine)}
                className={`px-5 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
                  filters.preferred_cuisines.includes(cuisine)
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md transform scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-sm'
                }`}
              >
                {cuisineTranslations[cuisine] || cuisine}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Dietary Restrictions */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h3 className="text-lg font-bold mb-5 text-visible">Диетические ограничения</h3>
          <div className="flex flex-wrap gap-3">
            {dietaryOptions.map(option => (
              <button
                key={option}
                onClick={() => handleDietaryToggle(option)}
                className={`px-5 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
                  filters.dietary_restrictions.includes(option)
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-md transform scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-sm'
                }`}
              >
                {dietaryTranslations[option] || option}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="max-w-md mx-auto space-y-3">
          <button
            onClick={handleApplyFilters}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all font-medium shadow-lg active:scale-95"
          >
            Применить фильтры
          </button>
          <button
            onClick={handleResetFilters}
            className="w-full bg-gray-100 text-gray-700 py-4 rounded-2xl hover:bg-gray-200 transition-all font-medium active:scale-95"
          >
            Сбросить фильтры
          </button>
        </div>
      </div>
    </div>
  )
}

export default FiltersPage