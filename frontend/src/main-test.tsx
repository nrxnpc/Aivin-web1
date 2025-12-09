import React from 'react'
import ReactDOM from 'react-dom/client'

// Simple test component
const TestApp: React.FC = () => {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#667eea',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
        🍽️ Aivin Test
      </h1>
      <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
        React успешно загружен!
      </p>
      <p style={{ fontSize: '1rem', opacity: 0.8 }}>
        Если вы видите этот текст, значит JavaScript работает
      </p>
    </div>
  )
}

// Initialize app when DOM is ready
const initApp = () => {
  const root = ReactDOM.createRoot(document.getElementById('root')!)
  root.render(
    <React.StrictMode>
      <TestApp />
    </React.StrictMode>,
  )
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp)
} else {
  initApp()
}