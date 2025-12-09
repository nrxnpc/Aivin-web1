import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

const WelcomePage: React.FC = () => {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#667eea',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      fontFamily: 'Arial, sans-serif',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
        🍽️ Aivin
      </h1>
      <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
        Откройте для себя лучшие рестораны с помощью ИИ
      </p>
      <button 
        style={{
          backgroundColor: 'white',
          color: '#667eea',
          border: 'none',
          padding: '15px 30px',
          borderRadius: '10px',
          fontSize: '1.1rem',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
        onClick={() => alert('Приложение работает! Роутинг подключен.')}
      >
        Начать поиск
      </button>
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