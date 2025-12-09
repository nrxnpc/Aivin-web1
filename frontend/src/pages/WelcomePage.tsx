import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTelegramWebApp } from '../hooks/useTelegramWebApp'
import { useAuthStore } from '../store/authStore'
import { loginWithEmail, registerUser } from '../api/auth'

const WelcomePage: React.FC = () => {
  const navigate = useNavigate()
  const { webApp, user, isLoading, error, authenticate } = useTelegramWebApp()
  const { setUser, setIsAuthenticated } = useAuthStore()
  
  // Login form state
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  })
  
  // Registration form state
  const [registerForm, setRegisterForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  })
  
  // UI state
  const [isLoginMode, setIsLoginMode] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    console.log('=== WelcomePage Component Render ===');
    console.log('webApp:', webApp);
    console.log('user:', user);
    console.log('isLoading:', isLoading);
    console.log('error:', error);
  }, [webApp, user, isLoading, error]);

  const handleGetStarted = async () => {
    console.log('=== handleGetStarted Called ===')
    console.log('User:', user)
    console.log('WebApp:', webApp)
    
    if (user) {
      try {
        setUser(user)
        // Try to authenticate with backend
        console.log('Attempting authentication...')
        const authResponse = await authenticate()
        console.log('Authentication completed, response:', authResponse)
        
        // Handle navigation based on user role
        if (authResponse.user.role === 'restaurant_admin') {
          navigate('/admin/restaurant')
        } else if (authResponse.user.role === 'super_admin') {
          navigate('/admin/dashboard')
        } else {
          // Regular user
          navigate('/swipe')
        }
      } catch (err) {
        console.error('Authentication error:', err)
      }
    } else {
      console.log('No user data available')
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setFormError(null)
    
    try {
      console.log('Attempting login with:', loginForm)
      const response = await loginWithEmail({
        email: loginForm.email,
        password: loginForm.password
      })
      console.log('Login response:', response)
      
      // Store token in localStorage
      localStorage.setItem('auth_token', response.access_token)
      
      // Update user in store and set authenticated
      setUser(response.user)
      setIsAuthenticated(true)
      
      // Redirect based on user role
      if (response.user.role === 'restaurant_admin') {
        navigate('/admin/restaurant')
      } else if (response.user.role === 'super_admin') {
        navigate('/admin/dashboard')
      } else {
        // Regular user
        navigate('/swipe')
      }
    } catch (err: any) {
      console.error('Login error:', err)
      console.error('Error response:', err.response)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to login'
      setFormError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setFormError(null)
    
    try {
      console.log('Attempting registration with:', registerForm)
      const response = await registerUser({
        email: registerForm.email,
        password: registerForm.password,
        first_name: registerForm.firstName,
        last_name: registerForm.lastName
      })
      console.log('Registration response:', response)
      
      // Store token in localStorage
      localStorage.setItem('auth_token', response.access_token)
      
      // Update user in store and set authenticated
      setUser(response.user)
      setIsAuthenticated(true)
      
      // Regular users go to swipe page after registration
      navigate('/swipe')
    } catch (err: any) {
      console.error('Registration error:', err)
      console.error('Error response:', err.response)
      const errorMessage = err.response?.data?.message || err.message || 'Failed to register'
      setFormError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  console.log('=== WelcomePage Render Decision ===');
  console.log('isLoading:', isLoading);
  console.log('error:', error);

  if (isLoading) {
    console.log('Rendering loading state');
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <div className="text-white text-xl">Загрузка...</div>
      </div>
    )
  }

  // Show error regardless of login mode
  if (error) {
    console.log('Rendering error state:', error);
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-center px-6 text-white">
        <div className="text-center max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-4">Ошибка</h1>
          <p className="text-xl text-blue-100 mb-8">{error}</p>
          <p className="text-blue-200">
            Это приложение предназначено для работы в Telegram Web App.
          </p>
          <p className="text-blue-200 mt-4">
            Для локальной разработки используйте кнопку ниже.
          </p>
          <button
            onClick={handleGetStarted}
            className="mt-8 w-full bg-white text-blue-600 font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-200 hover:bg-blue-50 active:scale-95"
          >
            Продолжить в режиме разработки
          </button>
        </div>
      </div>
    )
  }

  console.log('Rendering main content');
  // Add error boundary for the main content
  try {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-center px-6 text-white">
        <div className="text-center max-w-md mx-auto">
          {/* Main content container with single animation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-8">
              <h1 className="text-5xl font-bold mb-4">
                🍽️ Aivin
              </h1>
              <p className="text-2xl text-blue-100 mb-6">
                Откройте для себя лучшие рестораны с помощью ИИ
              </p>
            </div>

            {isLoginMode ? (
              // Login Form
              <div className="space-y-4">
                <form onSubmit={handleLogin} className="space-y-4">
                  <input
                    type="email"
                    placeholder="Email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
                    required
                  />
                  <input
                    type="password"
                    placeholder="Пароль"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-white text-blue-600 font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-200 hover:bg-blue-50 active:scale-95 disabled:opacity-50 shadow-xl"
                  >
                    {isSubmitting ? 'Вход...' : 'Войти'}
                  </button>
                </form>
                
                {formError && (
                  <div className="text-red-300 bg-red-900/50 p-4 rounded-2xl">
                    {formError}
                  </div>
                )}
                
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-blue-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-3 bg-gradient-to-br from-blue-500 to-purple-600 text-blue-200 rounded-full">
                      Или
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={handleGetStarted}
                  className="w-full bg-white text-blue-600 font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-200 hover:bg-blue-50 active:scale-95 shadow-xl"
                >
                  Продолжить с Telegram
                </button>
                
                <p className="text-center text-blue-200 mt-4">
                  Нет аккаунта?{' '}
                  <button 
                    onClick={() => setIsLoginMode(false)}
                    className="font-semibold underline"
                  >
                    Зарегистрируйтесь
                  </button>
                </p>
              </div>
            ) : (
              // Registration Form
              <div className="space-y-4">
                <form onSubmit={handleRegister} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Имя"
                    value={registerForm.firstName}
                    onChange={(e) => setRegisterForm({...registerForm, firstName: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Фамилия"
                    value={registerForm.lastName}
                    onChange={(e) => setRegisterForm({...registerForm, lastName: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
                    required
                  />
                  <input
                    type="password"
                    placeholder="Пароль (минимум 6 символов)"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
                    minLength={6}
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-white text-blue-600 font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-200 hover:bg-blue-50 active:scale-95 disabled:opacity-50 shadow-xl"
                  >
                    {isSubmitting ? 'Регистрация...' : 'Зарегистрироваться'}
                  </button>
                </form>
                
                {formError && (
                  <div className="text-red-300 bg-red-900/50 p-4 rounded-2xl">
                    {formError}
                  </div>
                )}
                
                <p className="text-center text-blue-200 mt-4">
                  Уже есть аккаунт?{' '}
                  <button 
                    onClick={() => setIsLoginMode(true)}
                    className="font-semibold underline"
                  >
                    Войдите
                  </button>
                </p>
              </div>
            )}

            <div className="mt-8">
              <p className="text-sm text-blue-200">
                Swipe, открывайте и бронируйте столики в ресторанах, которые вам понравятся
              </p>
            </div>
          </motion.div>

          {/* Footer with simple animation */}
          <motion.div 
            className="absolute bottom-6 left-0 right-0 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-blue-200 text-sm">
              Powered by AI • Made for Telegram
            </p>
          </motion.div>
        </div>
      </div>
    )
  } catch (renderError) {
    console.error('Error rendering WelcomePage:', renderError);
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center px-6 text-white">
        <div className="text-center max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-4">Ошибка отображения</h1>
          <p className="text-xl text-blue-100 mb-8">
            Произошла ошибка при отображении страницы: {renderError instanceof Error ? renderError.message : 'Неизвестная ошибка'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-8 w-full bg-white text-blue-600 font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-200 hover:bg-blue-50 active:scale-95"
          >
            Перезагрузить страницу
          </button>
        </div>
      </div>
    );
  }
}

export default WelcomePage