import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { Toaster } from 'react-hot-toast'
import { useTelegramWebApp } from './hooks/useTelegramWebApp'
import { useAuthStore } from './store/authStore'

// Pages
import WelcomePage from './pages/WelcomePage'
import SwipePage from './pages/SwipePage'
import RestaurantDetailPage from './pages/RestaurantDetailPage'
import ProfilePage from './pages/ProfilePage'
import FiltersPage from './pages/FiltersPage'
import MapPage from './pages/MapPage'
import FavoritesPage from './pages/FavoritesPage'
import PaymentPage from './pages/PaymentPage'

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin'
import RestaurantDashboard from './pages/admin/RestaurantDashboard'
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard'

// Components
import LoadingScreen from './components/LoadingScreen'
import ErrorBoundary from './components/ErrorBoundary'

// Styles
import './styles/global.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
})

const App: React.FC = () => {
  const { webApp, isLoading: telegramLoading, error: telegramError } = useTelegramWebApp()
  const { user: authUser, isAuthenticated } = useAuthStore()
  const { setWebApp } = useAuthStore()

  useEffect(() => {
    console.log('App component rendered');
    console.log('webApp:', webApp);
    console.log('telegramLoading:', telegramLoading);
    console.log('telegramError:', telegramError);
    console.log('authUser:', authUser);
    console.log('isAuthenticated:', isAuthenticated);
    
    if (telegramError) {
      console.error('Telegram WebApp error:', telegramError);
    }
    
    if (webApp) {
      try {
        setWebApp(webApp)
        webApp.ready()
        
        // Configure Telegram Web App appearance
        webApp.setHeaderColor('#667eea')
        webApp.setBackgroundColor('#f8fafc')
        
        // Expand the web app to full height
        webApp.expand()
        console.log('Telegram WebApp initialized successfully');
      } catch (error) {
        console.error('Error initializing Telegram WebApp:', error);
      }
    }
  }, [webApp, setWebApp, telegramError])

  // Don't show loading screen - always render the app
  // if (isLoading) {
  //   return <LoadingScreen />
  // }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <div className="app min-h-screen bg-gray-50">
            <Routes>
              <Route path="/" element={<WelcomePage />} />
              <Route path="/swipe" element={<SwipePage />} />
              <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/filters" element={<FiltersPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/payment/:restaurantId" element={<PaymentPage />} />
              
              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/restaurant" element={<RestaurantDashboard />} />
              <Route path="/admin/dashboard" element={<SuperAdminDashboard />} />
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
                borderRadius: '12px',
              },
            }}
          />
        </Router>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App