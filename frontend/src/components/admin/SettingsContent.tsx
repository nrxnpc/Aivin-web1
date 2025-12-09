import React, { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-hot-toast'
import { adminAPI } from '../../api/admin'
import YandexMapPicker from '../YandexMapPicker'

interface Restaurant {
  id: string
  name: string
  description: string
  cuisine_type: string
  address: string
  coordinates: string
  phone: string
  email: string
  rating: number
  status: string
  created_at: string
  owner: {
    id: string
    name: string
    email: string
  }
  menu_items: any[]
  campaigns: any[]
  analytics: any
  images?: string[]
}

interface RestaurantAdmin {
  id: string
  user_id: string
  restaurant_id: string
  created_at: string
  user: {
    id: string
    first_name: string
    last_name: string
    email: string
  }
}

const SettingsContent: React.FC<{ restaurantId: string; restaurantName: string }> = ({ restaurantId, restaurantName }) => {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const { data: restaurant, isLoading } = useQuery(
    ['restaurant', restaurantId],
    () => adminAPI.getRestaurant(restaurantId),
    { enabled: !!restaurantId }
  )

  const { data: admins } = useQuery(
    ['restaurant-admins', restaurantId],
    () => adminAPI.getRestaurantAdmins(restaurantId),
    { enabled: !!restaurantId }
  )

  const updateRestaurantMutation = useMutation(
    (data: any) => adminAPI.updateRestaurantSettings(restaurantId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['restaurant', restaurantId])
        queryClient.invalidateQueries(['dashboard-stats'])
        toast.success('Настройки ресторана обновлены!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при обновлении настроек')
        console.error('Update restaurant error:', error)
        console.error('Error response:', error.response)
      }
    }
  )

  const uploadImageMutation = useMutation(
    (file: File) => adminAPI.uploadImage({
      file,
      type: 'restaurant_interior',
      entityId: restaurantId
    }),
    {
      onSuccess: (data) => {
        // Update restaurant with new image
        const currentImages = (restaurant as any)?.images || []
        const updatedImages = [...currentImages, data.url]
        updateRestaurantMutation.mutate({ images: updatedImages })
        toast.success('Изображение загружено!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при загрузке изображения')
        console.error('Upload image error:', error)
      }
    }
  )

  const removeImageMutation = useMutation(
    (imageUrl: string) => {
      // For now, we'll just update the restaurant with the image removed
      // In a real implementation, you might want to delete the image from storage
      const currentImages = (restaurant as any)?.images || []
      const updatedImages = currentImages.filter((img: string) => img !== imageUrl)
      return adminAPI.updateRestaurantSettings(restaurantId, { images: updatedImages })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['restaurant', restaurantId])
        toast.success('Изображение удалено!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при удалении изображения')
        console.error('Remove image error:', error)
      }
    }
  )

  const addAdminMutation = useMutation(
    (userId: string) => adminAPI.addRestaurantAdmin(restaurantId, { user_id: userId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['restaurant-admins', restaurantId])
        toast.success('Администратор добавлен!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при добавлении администратора')
        console.error('Add admin error:', error)
      }
    }
  )

  const removeAdminMutation = useMutation(
    (adminId: string) => adminAPI.removeRestaurantAdmin(restaurantId, { restaurant_admin_id: adminId }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['restaurant-admins', restaurantId])
        toast.success('Администратор удален!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при удалении администратора')
        console.error('Remove admin error:', error)
      }
    }
  )

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    cuisine_type: '',
    coordinates: '',
    phone: '',
    email: '',
  })

  const [newAdminEmail, setNewAdminEmail] = useState('')

  useEffect(() => {
    if (restaurant) {
      setFormData({
        name: restaurant.name || '',
        address: restaurant.address || '',
        cuisine_type: restaurant.cuisine_type || '',
        coordinates: restaurant.coordinates || '',
        phone: restaurant.phone || '',
        email: restaurant.email || '',
      })
    }
  }, [restaurant])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateRestaurantMutation.mutate(formData)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      uploadImageMutation.mutate(file)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newAdminEmail) {
      toast.error('Пожалуйста, введите email')
      return
    }
    
    try {
      // First, search for the user by email
      const userData = await adminAPI.getUsers({ search: newAdminEmail })
      const user = userData.users.find((u: any) => u.email === newAdminEmail)
      
      if (!user) {
        toast.error('Пользователь с таким email не найден')
        return
      }
      
      // Check if user is already an admin for this restaurant
      const isAdmin = admins?.some((admin: RestaurantAdmin) => admin.user_id === user.id)
      if (isAdmin) {
        toast.error('Этот пользователь уже является администратором ресторана')
        return
      }
      
      // Add the user as restaurant admin
      addAdminMutation.mutate(user.id)
      setNewAdminEmail('')
    } catch (error) {
      toast.error('Ошибка при поиске пользователя')
      console.error('Search user error:', error)
    }
  }

  if (isLoading) {
    return <div className="text-center py-8">Загрузка настроек...</div>
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Настройки ресторана</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Название ресторана
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
              Адрес
            </label>
            <input
              type="text"
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
          </div>

          <div>
            <label htmlFor="cuisine_type" className="block text-sm font-medium text-gray-700 mb-1">
              Тип кухни
            </label>
            <input
              type="text"
              id="cuisine_type"
              value={formData.cuisine_type}
              onChange={(e) => setFormData({ ...formData, cuisine_type: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="coordinates" className="block text-sm font-medium text-gray-700 mb-1">
              Координаты (lat,lon)
            </label>
            <input
              type="text"
              id="coordinates"
              value={formData.coordinates}
              onChange={(e) => setFormData({ ...formData, coordinates: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
            <YandexMapPicker
              coordinates={formData.coordinates && formData.coordinates.includes(',') ? { lat: parseFloat(formData.coordinates.split(',')[0]), lon: parseFloat(formData.coordinates.split(',')[1]) } : null}
              onChange={coords => setFormData({ ...formData, coordinates: coords.lat + ',' + coords.lon })}
            />
            <p className="text-xs text-gray-400 mt-1">Передвигайте маркер или кликните по карте, чтобы выбрать новые координаты. Изменение напрямую — через поле выше.</p>
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Телефон
            </label>
            <input
              type="text"
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              disabled={updateRestaurantMutation.isLoading}
            >
              {updateRestaurantMutation.isLoading ? 'Сохранение...' : 'Сохранить изменения'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Галерея фотографий</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {(restaurant as any)?.images?.map((image: string, index: number) => (
            <div key={index} className="relative group">
              <img 
                src={image} 
                alt={`Restaurant ${index + 1}`} 
                className="w-full h-48 object-cover rounded-lg"
              />
              <button
                onClick={() => removeImageMutation.mutate(image)}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                disabled={removeImageMutation.isLoading}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          ))}
        </div>
        
        <div className="mt-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            disabled={uploadImageMutation.isLoading}
          >
            {uploadImageMutation.isLoading ? 'Загрузка...' : 'Добавить фото'}
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Администраторы ресторана</h3>
        
        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                {restaurantName.charAt(0)}
              </div>
              <div className="ml-3">
                <p className="font-medium text-gray-900">Вы</p>
                <p className="text-sm text-gray-500">Владелец</p>
              </div>
            </div>
          </div>
          
          {admins?.map((admin: RestaurantAdmin) => (
            <div key={admin.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                  {admin.user.first_name?.charAt(0) || 'A'}
                </div>
                <div className="ml-3">
                  <p className="font-medium text-gray-900">
                    {admin.user.first_name} {admin.user.last_name}
                  </p>
                  <p className="text-sm text-gray-500">{admin.user.email}</p>
                </div>
              </div>
              <button
                onClick={() => removeAdminMutation.mutate(admin.id)}
                className="text-red-600 hover:text-red-800"
                disabled={removeAdminMutation.isLoading}
              >
                Удалить
              </button>
            </div>
          ))}
        </div>
        
        <form onSubmit={handleAddAdmin} className="flex space-x-2">
          <input
            type="email"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder="Email нового администратора"
            className="flex-1 border rounded-lg px-3 py-2"
            required
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            Добавить
          </button>
        </form>
      </div>
    </div>
  )
}

export default SettingsContent