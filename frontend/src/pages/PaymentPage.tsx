import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { getRestaurant } from '../api/restaurants'
import { useAuthStore } from '../store/authStore'
import { toast } from 'react-hot-toast'
import { MapPin, Clock, User, Calendar, CreditCard } from 'lucide-react'

const PaymentPage: React.FC = () => {
  const { restaurantId } = useParams<{ restaurantId: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const { data: restaurant, isLoading, error } = useQuery(
    ['restaurant', restaurantId],
    () => getRestaurant(restaurantId!),
    {
      enabled: !!restaurantId,
    }
  )

  const [reservationData, setReservationData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    guests: 2,
    name: user?.first_name ? `${user.first_name} ${user.last_name || ''}` : '',
    phone: '',
    email: '',
    specialRequests: '',
  })

  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (user) {
      setReservationData(prev => ({
        ...prev,
        name: `${user.first_name} ${user.last_name || ''}`,
        email: (user as any).email || '',
      }))
    }
  }, [user])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setReservationData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Show success message
      toast.success('Бронирование успешно оформлено!')
      
      // Navigate to success page or back to search
      setTimeout(() => {
        navigate('/swipe')
      }, 2000)
    } catch (error) {
      console.error('Error processing reservation:', error)
      toast.error('Ошибка при оформлении бронирования')
    } finally {
      setIsProcessing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка информации о ресторане...</p>
        </div>
      </div>
    )
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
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
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
            >
              Вернуться к поиску
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => navigate(-1)}
            className="back-button"
          >
            ← Назад
          </button>
          <h1 className="text-lg font-semibold text-visible">Бронирование столика</h1>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="p-4 max-w-2xl mx-auto">
        {/* Restaurant Info */}
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-6">
          <div className="flex items-center">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
            <div className="ml-4">
              <h2 className="text-xl font-bold text-gray-900">{restaurant.name}</h2>
              <div className="flex items-center text-gray-600 mt-1">
                <MapPin size={16} className="mr-1" />
                <span className="text-sm">{restaurant.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reservation Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-xl font-bold mb-6 text-gray-900">Информация о бронировании</h2>
          
          <div className="space-y-5">
            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar size={16} className="inline mr-1" />
                  Дата
                </label>
                <input
                  type="date"
                  name="date"
                  value={reservationData.date}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock size={16} className="inline mr-1" />
                  Время
                </label>
                <input
                  type="time"
                  name="time"
                  value={reservationData.time}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>
            
            {/* Guests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User size={16} className="inline mr-1" />
                Количество гостей
              </label>
              <select
                name="guests"
                value={reservationData.guests}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'человек' : num < 5 ? 'человека' : 'человек'}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Имя
              </label>
              <input
                type="text"
                name="name"
                value={reservationData.name}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ваше имя"
                required
              />
            </div>
            
            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Телефон
              </label>
              <input
                type="tel"
                name="phone"
                value={reservationData.phone}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="+7 (XXX) XXX-XX-XX"
                required
              />
            </div>
            
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={reservationData.email}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="your@email.com"
                required
              />
            </div>
            
            {/* Special Requests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Особые пожелания
              </label>
              <textarea
                name="specialRequests"
                value={reservationData.specialRequests}
                onChange={handleInputChange}
                rows={3}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Детские стульчики, аллергии, пожелания по расположению столика и т.д."
              />
            </div>
          </div>
          
          {/* Payment Info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-bold mb-4 text-gray-900">Стоимость бронирования</h3>
            
            <div className="bg-blue-50 rounded-xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">Предоплата за бронирование</span>
                <span className="font-bold text-gray-900">500₽</span>
              </div>
              <p className="text-sm text-gray-600">
                Предоплата будет списана при подтверждении бронирования и будет зачтена в счёт заказа
              </p>
            </div>
            
            <div className="flex items-center text-gray-700 mb-6 p-3 bg-gray-50 rounded-lg">
              <CreditCard size={20} className="mr-2" />
              <span>Безопасная оплата картой</span>
            </div>
          </div>
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={isProcessing}
            className={`w-full py-4 px-6 rounded-xl font-bold text-white transition-all ${
              isProcessing 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-lg'
            }`}
          >
            {isProcessing ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Обработка...
              </span>
            ) : (
              'Оплатить и забронировать'
            )}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/swipe')}
            className="text-gray-600 hover:text-gray-800 text-sm"
          >
            Вернуться к поиску
          </button>
        </div>
      </div>
    </div>
  )
}

export default PaymentPage