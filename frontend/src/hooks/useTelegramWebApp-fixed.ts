import { useState, useEffect } from 'react'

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
  webApp: any | null
  user: TelegramUser | null
  isLoading: boolean
  error: string | null
}

export const useTelegramWebApp = (): UseTelegramWebAppReturn => {
  const [webApp, setWebApp] = useState<any | null>(null)
  const [user, setUser] = useState<TelegramUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      // Check if we're running in Telegram
      if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
        const tgWebApp = window.Telegram.WebApp
        setWebApp(tgWebApp)
        
        // Get user data from Telegram
        if (tgWebApp.initDataUnsafe?.user) {
          setUser(tgWebApp.initDataUnsafe.user as TelegramUser)
        } else {
          // For development/testing, use mock user
          setUser({
            id: 12345678,
            first_name: 'Test',
            last_name: 'User',
            username: 'testuser',
            language_code: 'ru'
          })
        }
      } else {
        // For development outside Telegram, always use mock user
        setUser({
          id: 12345678,
          first_name: 'Test',
          last_name: 'User',
          username: 'testuser',
          language_code: 'ru'
        })
      }
    } catch (err) {
      console.error('Telegram WebApp initialization error:', err)
      // Even if there's an error, set a mock user so the app continues to work
      setUser({
        id: 12345678,
        first_name: 'Test',
        last_name: 'User',
        username: 'testuser',
        language_code: 'ru'
      })
      setError('Using test mode')
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { webApp, user, isLoading, error }
}

// Type declarations for Telegram Web App
declare global {
  interface Window {
    Telegram?: {
      WebApp: any
    }
  }
}