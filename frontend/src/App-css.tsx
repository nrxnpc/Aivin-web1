import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

// Styles
import './styles/global.css'

const WelcomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-center px-6 text-white">
      <div className="text-center max-w-md mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">
            🍽️ Aivin
          </h1>
          <p className="text-xl text-blue-100 mb-6">
            Откройте для себя лучшие рестораны с помощью ИИ
          </p>
          <p className="text-blue-200 mb-8">
            Swipe, открывайте и бронируйте столики в ресторанах, которые вам понравятся
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => alert('Приложение работает! CSS подключен.')}
            className="w-full bg-white text-blue-600 font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-200 hover:bg-blue-50 active:scale-95"
          >
            Начать поиск
          </button>
          
          <p className="text-sm text-blue-200">
            Персональные рекомендации на основе ваших предпочтений
          </p>
        </div>
      </div>

      <div className="absolute bottom-6 text-center">
        <p className="text-blue-200 text-sm">
          Powered by AI • Made for Telegram
        </p>
      </div>
    </div>
  )
}

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App