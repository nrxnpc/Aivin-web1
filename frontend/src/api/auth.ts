import axios from 'axios'

// Use relative path to leverage Vite proxy
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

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

// Authentication API Functions

export const loginWithEmail = async (credentials: { email: string; password: string }) => {
  try {
    console.log('Making login request to:', `${API_BASE_URL}/auth/login`)
    console.log('Login credentials:', credentials)
    const response = await api.post('/auth/login', credentials)
    console.log('Login response:', response)
    return response.data
  } catch (error) {
    console.error('Login API error:', error)
    throw error
  }
}

export const registerUser = async (data: {
  email: string
  password: string
  first_name: string
  last_name: string
}) => {
  try {
    console.log('Making registration request to:', `${API_BASE_URL}/auth/register-user`)
    console.log('Registration data:', data)
    const response = await api.post('/auth/register-user', data)
    console.log('Registration response:', response)
    return response.data
  } catch (error) {
    console.error('Registration API error:', error)
    throw error
  }
}

export const registerRestaurantAdmin = async (data: {
  email: string
  password: string
  first_name: string
  last_name: string
  phone?: string
}) => {
  const response = await api.post('/auth/register', data)
  return response.data
}

export const authenticateWithTelegram = async (telegramData: any) => {
  // Check if we're in Telegram by looking for initData
  const isTelegramEnvironment = typeof window !== 'undefined' && window.Telegram?.WebApp?.initData;
  
  console.log('authenticateWithTelegram called')
  console.log('Environment:', process.env.NODE_ENV)
  console.log('Is Telegram environment:', isTelegramEnvironment)
  console.log('Telegram data:', telegramData)
  
  // In development or when not in Telegram environment, use the dev-login endpoint
  if (process.env.NODE_ENV === 'development' || !isTelegramEnvironment) {
    console.log('Using dev-login endpoint')
    const response = await api.post('/auth/dev-login', {
      id: telegramData.id,
      first_name: telegramData.first_name,
      last_name: telegramData.last_name,
      username: telegramData.username,
    })
    console.log('Dev login response:', response.data)
    return response.data
  }
  
  // In production/Telegram, use the regular telegram endpoint with full data
  console.log('Using regular telegram endpoint')
  const response = await api.post('/auth/telegram', telegramData)
  console.log('Telegram auth response:', response.data)
  return response.data
}

export const getUserProfile = async (token: string) => {
  const response = await api.get('/auth/profile', {
    headers: { Authorization: `Bearer ${token}` }
  })
  return response.data
}

export const getUserPreferences = async (token: string) => {
  const response = await api.get('/auth/preferences', {
    headers: { Authorization: `Bearer ${token}` }
  })
  return response.data
}

export const updateUserPreferences = async (token: string, preferences: any) => {
  const response = await api.put('/auth/preferences', preferences, {
    headers: { Authorization: `Bearer ${token}` }
  })
  return response.data
}

export const refreshToken = async (token: string) => {
  const response = await api.post('/auth/refresh', {}, {
    headers: { Authorization: `Bearer ${token}` }
  })
  return response.data
}