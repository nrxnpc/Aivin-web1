import axios from 'axios'

// Use relative path to leverage Vite proxy
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// User Restaurant API Functions

export interface RestaurantFilters {
  cuisine_type?: string[]
  price_range?: [number, number]
  location?: {
    latitude: number
    longitude: number
    radius: number
  }
  rating_min?: number
  is_open?: boolean
  limit?: number
}

export interface Restaurant {
  id: string
  name: string
  description: string
  cuisine_type: string
  price_range: number
  rating: number
  address: string
  coordinates?: string
  images: string[]
  is_open: boolean
  distance?: number
}

export interface UserAction {
  restaurant_id: string
  action_type: 'view' | 'swipe_left' | 'swipe_right' | 'favorite' | 'unfavorite'
  context?: any
}

// Get restaurants for swipe interface
export const getRestaurants = async (filters?: RestaurantFilters) => {
  const response = await api.get('/restaurants', { params: filters })
  return response.data
}

// Get single restaurant details
export const getRestaurant = async (id: string) => {
  const response = await api.get(`/user/restaurant/${id}`)
  return response.data
}

// Log user action
export const logUserAction = async (userId: string, action: UserAction) => {
  // Convert action to match backend SwipeActionDto
  const swipeData = {
    restaurant_id: action.restaurant_id,
    direction: action.action_type === 'swipe_right' ? 'right' : 'left',
    metadata: action.context
  };
  
  console.log('Sending swipe action:', { userId, swipeData });
  
  try {
    const response = await api.post('/user/swipe', swipeData);
    console.log('Swipe action response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error sending swipe action:', error);
    throw error;
  }
}

// Get user's favorite restaurants
export const getFavoriteRestaurants = async () => {
  const response = await api.get('/user/favorites')
  return response.data
}

// Add restaurant to favorites
export const addToFavorites = async (restaurantId: string) => {
  const response = await api.post(`/user/favorites`, { restaurant_id: restaurantId })
  return response.data
}

// Remove restaurant from favorites
export const removeFromFavorites = async (restaurantId: string) => {
  const response = await api.delete(`/user/favorites/${restaurantId}`)
  return response.data
}

// Get personalized recommendations
export const getRecommendations = async (filters?: any) => {
  try {
    // Ensure limit is passed as a number
    const params = filters ? { ...filters } : {}
    if (params.limit) {
      params.limit = Number(params.limit)
    }
    
    const response = await api.get('/user/invites', { params })
    console.log('Raw recommendations response:', response)
    
    // Backend returns RecommendationResponse object with invites array
    // We need to extract the invites array from the response
    if (response.data && Array.isArray(response.data)) {
      // Direct array response (fallback case)
      console.log('Returning direct array response')
      return response.data
    } else if (response.data && response.data.invites) {
      // RecommendationResponse object with invites field
      console.log('Returning invites from RecommendationResponse object')
      return response.data.invites
    } else if (response.data && response.data.data && response.data.data.invites) {
      // Nested response structure
      console.log('Returning invites from nested response structure')
      return response.data.data.invites
    }
    
    // Fallback to empty array if structure is unexpected
    console.warn('Unexpected response structure, returning empty array:', response.data)
    return []
  } catch (error) {
    console.error('Error in getRecommendations:', error)
    if (error instanceof Error) {
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    if ((error as any).response) {
      console.error('Response data:', (error as any).response.data)
      console.error('Response status:', (error as any).response.status)
    }
    throw error
  }
}

// Mock data for development
export const mockRestaurants: Restaurant[] = [
  {
    id: '1',
    name: 'Pasta La Vista',
    description: 'Аутентичная итальянская кухня в сердце города',
    cuisine_type: 'Итальянская',
    price_range: 2,
    rating: 4.5,
    address: 'ул. Пушкина, 10',
    images: ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500'],
    is_open: true
  },
  {
    id: '2',
    name: 'Sushi Zen',
    description: 'Свежие суши и роллы от мастера из Японии',
    cuisine_type: 'Японская',
    price_range: 3,
    rating: 4.8,
    address: 'пр. Невский, 25',
    images: ['https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500'],
    is_open: true
  },
  {
    id: '3',
    name: 'Бургер Хаус',
    description: 'Сочные бургеры из мраморной говядины',
    cuisine_type: 'Американская',
    price_range: 2,
    rating: 4.2,
    address: 'ул. Рубинштейна, 15',
    images: ['https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=500'],
    is_open: true
  }
]

// Alias for logUserAction (for backward compatibility)
export const trackUserAction = logUserAction

// Fallback function for development
export const getMockRestaurants = () => mockRestaurants