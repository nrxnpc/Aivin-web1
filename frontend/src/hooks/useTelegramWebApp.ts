  import { useState, useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import { authenticateWithTelegram, getUserPreferences } from '../api/auth'
import { toast } from 'react-hot-toast'

// Telegram WebApp types
interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    user?: TelegramUser;
  };
  ready: () => void;
  expand: () => void;
  close: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
}

interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  is_premium?: boolean
  photo_url?: string
}

interface UseTelegramWebAppReturn {
  webApp: TelegramWebApp | null
  user: TelegramUser | null
  isLoading: boolean
  error: string | null
  authenticate: () => Promise<any> // Return the auth response
}

export const useTelegramWebApp = (): UseTelegramWebAppReturn => {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null)
  const [user, setUser] = useState<TelegramUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { setUser: setAuthUser, setIsAuthenticated } = useAuthStore()

  useEffect(() => {
    try {
      console.log('=== Telegram WebApp Initialization ===');
      console.log('Environment:', process.env.NODE_ENV);
      
      // Check if we're running in Telegram
      const telegramWindow = window as any;
      console.log('Window object available:', typeof window !== 'undefined');
      console.log('Telegram object:', telegramWindow.Telegram);
      console.log('WebApp object:', telegramWindow.Telegram?.WebApp);
      
      if (typeof window !== 'undefined' && telegramWindow.Telegram?.WebApp) {
        const tgWebApp = telegramWindow.Telegram.WebApp
        console.log('Telegram WebApp found:', tgWebApp);
        setWebApp(tgWebApp)
        
        // Get user data from Telegram
        console.log('initDataUnsafe:', tgWebApp.initDataUnsafe);
        if (tgWebApp.initDataUnsafe?.user) {
          const telegramUser = tgWebApp.initDataUnsafe.user as TelegramUser
          console.log('Telegram user data:', telegramUser);
          setUser(telegramUser)
        } else {
          console.log('No user data in Telegram WebApp initDataUnsafe');
          // For development/testing, use mock user
          if (process.env.NODE_ENV === 'development') {
            console.log('Using mock user for development');
            const mockUser = {
              id: 12345678,
              first_name: 'Test',
              last_name: 'User',
              username: 'testuser',
              language_code: 'ru'
            }
            setUser(mockUser)
          } else {
            // After webhook setup, we might still want to show the app
            // rather than an error message
            console.log('Using mock user for production outside Telegram');
            const mockUser = {
              id: 12345678,
              first_name: 'Test',
              last_name: 'User',
              username: 'testuser',
              language_code: 'ru'
            }
            setUser(mockUser)
            // Don't set error - just use mock user
            // setError('This app works only in Telegram')
          }
        }
      } else {
        console.log('Not running in Telegram context');
        // For development outside Telegram
        if (process.env.NODE_ENV === 'development') {
          console.log('Using mock user for development outside Telegram');
          const mockUser = {
            id: 12345678,
            first_name: 'Test',
            last_name: 'User',
            username: 'testuser',
            language_code: 'ru'
          }
          setUser(mockUser)
        } else {
          // After webhook setup, we might still want to show the app
          // rather than an error message
          console.log('Using mock user for production outside Telegram');
          const mockUser = {
            id: 12345678,
            first_name: 'Test',
            last_name: 'User',
            username: 'testuser',
            language_code: 'ru'
          }
          setUser(mockUser)
          // Don't set error - just use mock user
          // setError('This app works only in Telegram')
        }
      }
    } catch (err) {
      const errorMsg = 'Failed to initialize Telegram Web App'
      console.error('Telegram WebApp initialization error:', err)
      setError(errorMsg)
    } finally {
      console.log('Telegram WebApp initialization complete');
      setIsLoading(false)
    }
  }, [])

  const authenticate = async () => {
    console.log('=== Authentication Process ===');
    if (!user) {
      const errorMsg = 'No Telegram user data available'
      setError(errorMsg)
      throw new Error(errorMsg)
    }

    try {
      setIsLoading(true)
      setError(null)
      console.log('User for authentication:', user);

      // Prepare Telegram auth data
      let telegramData: any = {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name || '',
        username: user.username || '',
        photo_url: user.photo_url || '',
      }

      // If we're in Telegram, use the actual initData for authentication
      if (webApp && webApp.initData) {
        console.log('Using actual Telegram initData for authentication');
        // Parse the initData to extract auth parameters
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
      } else if (process.env.NODE_ENV === 'development' || !webApp) {
        // For development, use dev login
        console.log('Using dev login in development mode')
        telegramData = {
          id: user.id,
          first_name: user.first_name,
          last_name: user.last_name || '',
          username: user.username || '',
        }
      }

      console.log('Authentication data:', telegramData);
      // Authenticate with backend
      const authResponse = await authenticateWithTelegram(telegramData)
      console.log('Authentication response:', authResponse);
      
      // Store token in localStorage
      localStorage.setItem('auth_token', authResponse.access_token)
      
      // Fetch user preferences
      try {
        const preferences = await getUserPreferences(authResponse.access_token)
        console.log('User preferences:', preferences);
        // Update preferences in store
        useAuthStore.getState().updatePreferences(preferences)
      } catch (prefError) {
        console.warn('Failed to fetch user preferences:', prefError)
        // Continue with default preferences if fetch fails
      }
      
      // Update user in store
      setAuthUser({
        ...user,
        role: authResponse.user?.role || 'user'  // Set role from auth response
      })
      setIsAuthenticated(true)

      toast.success('Authentication successful!')
      return authResponse; // Return the response so caller can handle navigation
    } catch (err: any) {
      console.error('Authentication error:', err)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to authenticate'
      setError(errorMessage)
      toast.error('Authentication failed')
      throw err; // Re-throw the error so caller knows it failed
    } finally {
      setIsLoading(false)
    }
  }

  return { webApp, user, isLoading, error, authenticate }
}