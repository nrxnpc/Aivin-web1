import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authenticateWithTelegram, getUserPreferences } from '../api/auth'
import { toast } from 'react-hot-toast'

interface UseAuthReturn {
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  authenticate: () => Promise<void>
}

export const useAuth = (): UseAuthReturn => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, isAuthenticated, setUser, setIsAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  const authenticate = async () => {
    if (!user) {
      setError('No Telegram user data available')
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Prepare Telegram auth data
      let telegramData: any = {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name || '',
        username: user.username || '',
        photo_url: user.photo_url || '',
      }

      // If we're in development mode, use dev login
      if (process.env.NODE_ENV === 'development') {
        // For development, use dev login
        telegramData = {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name || '',
          username: user.username || '',
        }
      } else if (typeof window !== 'undefined' && window.Telegram?.WebApp?.initData) {
        // If we're in Telegram, use the actual initData for authentication
        const webApp = window.Telegram.WebApp
        const params = new URLSearchParams(webApp.initData)
        telegramData = {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name || '',
          username: user.username || '',
          photo_url: user.photo_url || '',
          auth_date: params.get('auth_date') ? parseInt(params.get('auth_date')!) : Math.floor(Date.now() / 1000),
          hash: params.get('hash') || '',
        }
      }

      // Authenticate with backend
      const authResponse = await authenticateWithTelegram(telegramData)
      
      // Store token in localStorage
      localStorage.setItem('auth_token', authResponse.access_token)
      
      // Fetch user preferences
      try {
        const preferences = await getUserPreferences(authResponse.access_token)
        // Update preferences in store
        useAuthStore.getState().updatePreferences(preferences)
      } catch (prefError) {
        console.warn('Failed to fetch user preferences:', prefError)
        // Continue with default preferences if fetch fails
      }
      
      // Update user in store and set authenticated
      setUser(authResponse.user)
      setIsAuthenticated(true)

      // Redirect based on user role
      if (authResponse.user.role === 'restaurant_admin') {
        navigate('/admin/restaurant')
      } else if (authResponse.user.role === 'super_admin') {
        navigate('/admin/dashboard')
      } else {
        // Regular user
        navigate('/swipe')
      }

      toast.success('Authentication successful!')
    } catch (err: any) {
      console.error('Authentication error:', err)
      setError(err.response?.data?.message || err.message || 'Failed to authenticate')
      toast.error('Authentication failed: ' + (err.response?.data?.message || err.message || 'Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }

  return {
    isAuthenticated,
    isLoading,
    error,
    authenticate,
  }
}