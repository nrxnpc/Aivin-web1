import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { User, Settings, Heart, History, LogOut, ChevronRight, Edit3, Bell, Shield, MapPin } from 'lucide-react'

const ProfilePage: React.FC = () => {
  const navigate = useNavigate()
  const { user, preferences, logout } = useAuthStore()

  // Check if user data is available
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Ошибка загрузки профиля</h1>
          <p className="text-gray-600 mb-6">Не удалось загрузить данные пользователя</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Вернуться на главную
          </button>
        </div>
      </div>
    )
  }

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

  // Dietary restriction translations
  const dietaryTranslations: Record<string, string> = {
    'vegetarian': 'Вегетарианское',
    'vegan': 'Веганское',
    'gluten_free': 'Без глютена',
    'kosher': 'Кошерное',
    'halal': 'Халяль'
  }

  const handleLogout = () => {
    logout()
    navigate('/')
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
          <h1 className="text-lg font-semibold text-visible">Профиль</h1>
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <Edit3 size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* User Info */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-6 border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
              <User size={32} className="text-white" />
            </div>
            <div className="ml-5 flex-1">
              <h2 className="text-2xl font-bold text-visible">
                {user?.first_name} {user?.last_name}
              </h2>
              <p className="text-gray-600 text-visible-light mt-1">{user?.email}</p>
              <div className="flex items-center mt-2">
                <span className="text-xs bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">
                  {user?.telegram_id ? 'Telegram' : 'Email'}
                </span>
                <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full ml-2">
                  Активен
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Preferences */}
        {preferences && (
          <motion.div 
            className="bg-white rounded-3xl shadow-lg p-6 border border-gray-100"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold flex items-center text-visible">
                <Settings size={20} className="mr-2" />
                Ваши предпочтения
              </h3>
              <button 
                onClick={() => navigate('/filters')}
                className="text-sm text-blue-600 font-medium"
              >
                Изменить
              </button>
            </div>
            
            <div className="space-y-5">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div className="flex items-center">
                  <div className="p-2 bg-amber-100 rounded-lg mr-3">
                    <span className="text-amber-600 font-bold">₽</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 text-visible">Бюджет</h4>
                    <p className="text-sm text-gray-500 mt-1">На человека</p>
                  </div>
                </div>
                <p className="text-gray-600 text-visible-light font-medium">
                  {preferences.budget_min}₽ - {preferences.budget_max}₽
                </p>
              </div>
              
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg mr-3">
                    <MapPin size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 text-visible">Расстояние</h4>
                    <p className="text-sm text-gray-500 mt-1">Максимум</p>
                  </div>
                </div>
                <p className="text-gray-600 text-visible-light font-medium">
                  {preferences.max_distance >= 1000 
                    ? `${(preferences.max_distance / 1000).toFixed(1)} км` 
                    : `${preferences.max_distance} м`}
                </p>
              </div>
              
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg mr-3">
                    <User size={16} className="text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 text-visible">Количество людей</h4>
                    <p className="text-sm text-gray-500 mt-1">В компании</p>
                  </div>
                </div>
                <p className="text-gray-600 text-visible-light font-medium">
                  {preferences.people_count} {preferences.people_count === 1 ? 'человек' : 
                    preferences.people_count < 5 ? 'человека' : 'человек'}
                </p>
              </div>
              
              {preferences.preferred_cuisines && preferences.preferred_cuisines.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 text-visible mb-3">Предпочитаемая кухня</h4>
                  <div className="flex flex-wrap gap-2">
                    {preferences.preferred_cuisines.map(cuisine => (
                      <span 
                        key={cuisine}
                        className="px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 rounded-full text-sm font-medium border border-blue-200"
                      >
                        {cuisineTranslations[cuisine] || cuisine}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {preferences.dietary_restrictions && preferences.dietary_restrictions.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 text-visible mb-3">Диетические ограничения</h4>
                  <div className="flex flex-wrap gap-2">
                    {preferences.dietary_restrictions.map(restriction => (
                      <span 
                        key={restriction}
                        className="px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 text-green-800 rounded-full text-sm font-medium border border-green-200"
                      >
                        {dietaryTranslations[restriction] || restriction}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Navigation */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-5 border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h3 className="text-lg font-bold mb-5 text-visible">Настройки и действия</h3>
          
          <div className="space-y-3">
            <button
              onClick={() => navigate('/filters')}
              className="flex items-center justify-between w-full p-4 rounded-2xl hover:bg-gray-50 transition-all duration-200"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-blue-100">
                  <Settings size={20} className="text-blue-600" />
                </div>
                <div className="ml-4 text-left">
                  <span className="text-gray-900 text-visible font-medium">Изменить фильтры</span>
                  <p className="text-sm text-gray-500 mt-1">Настройте параметры поиска</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </button>
            
            <button
              onClick={() => navigate('/favorites')}
              className="flex items-center justify-between w-full p-4 rounded-2xl hover:bg-gray-50 transition-all duration-200"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-red-100">
                  <Heart size={20} className="text-red-600" />
                </div>
                <div className="ml-4 text-left">
                  <span className="text-gray-900 text-visible font-medium">Избранные рестораны</span>
                  <p className="text-sm text-gray-500 mt-1">Ваши сохраненные заведения</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </button>
            
            <button
              onClick={() => navigate('/history')}
              className="flex items-center justify-between w-full p-4 rounded-2xl hover:bg-gray-50 transition-all duration-200"
            >
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-amber-100">
                  <History size={20} className="text-amber-600" />
                </div>
                <div className="ml-4 text-left">
                  <span className="text-gray-900 text-visible font-medium">История посещений</span>
                  <p className="text-sm text-gray-500 mt-1">Ваши прошлые бронирования</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </button>
            
            <button className="flex items-center justify-between w-full p-4 rounded-2xl hover:bg-gray-50 transition-all duration-200">
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-purple-100">
                  <Bell size={20} className="text-purple-600" />
                </div>
                <div className="ml-4 text-left">
                  <span className="text-gray-900 text-visible font-medium">Уведомления</span>
                  <p className="text-sm text-gray-500 mt-1">Настройки оповещений</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </button>
            
            <button className="flex items-center justify-between w-full p-4 rounded-2xl hover:bg-gray-50 transition-all duration-200">
              <div className="flex items-center">
                <div className="p-3 rounded-xl bg-gray-100">
                  <Shield size={20} className="text-gray-600" />
                </div>
                <div className="ml-4 text-left">
                  <span className="text-gray-900 text-visible font-medium">Конфиденциальность</span>
                  <p className="text-sm text-gray-500 mt-1">Политика и безопасность</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </button>
          </div>
        </motion.div>

        {/* Logout */}
        <motion.div 
          className="bg-white rounded-3xl shadow-lg p-5 border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <button
            onClick={handleLogout}
            className="flex items-center justify-between w-full p-4 rounded-2xl hover:bg-red-50 transition-all duration-200 text-red-600"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-red-100">
                <LogOut size={20} className="text-red-600" />
              </div>
              <span className="ml-4 font-medium text-visible">Выйти из аккаунта</span>
            </div>
            <ChevronRight size={20} className="text-red-400" />
          </button>
        </motion.div>
      </div>
    </div>
  )
}

export default ProfilePage