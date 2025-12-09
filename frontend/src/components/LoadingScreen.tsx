import React from 'react'

const LoadingScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-center">
      <div className="text-center text-white">
        <div className="mb-6">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent mx-auto"></div>
        </div>
        <h2 className="text-2xl font-bold mb-2">🍽️ Aivin</h2>
        <p className="text-blue-100">Загружаем ваши рестораны...</p>
      </div>
    </div>
  )
}

export default LoadingScreen