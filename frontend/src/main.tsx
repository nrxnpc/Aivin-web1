import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'

// Ensure Telegram WebApp is available
declare global {
  interface Window {
    Telegram?: {
      WebApp?: any;
    };
  }
}

// Wait for Telegram WebApp to be ready
const initApp = () => {
  console.log('Initializing app...');
  const rootElement = document.getElementById('root');
  console.log('Root element:', rootElement);
  
  if (rootElement) {
    try {
      const root = ReactDOM.createRoot(rootElement);
      root.render(
        <React.StrictMode>
          <App />
        </React.StrictMode>,
      )
      console.log('App rendered successfully');
    } catch (error) {
      console.error('Error rendering app:', error);
      rootElement.innerHTML = `
        <div style="padding: 20px; background: #fee; color: #c33; border: 1px solid #c33;">
          <h2>Application Error</h2>
          <p>Failed to render the application:</p>
          <pre>${error instanceof Error ? error.message : 'Unknown error'}</pre>
        </div>
      `;
    }
  } else {
    console.error('Root element not found');
    document.body.innerHTML = `
      <div style="padding: 20px; background: #fee; color: #c33; border: 1px solid #c33;">
        <h2>Application Error</h2>
        <p>Root element not found. Make sure index.html contains a div with id="root"</p>
      </div>
    `;
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  console.log('DOM is loading, waiting for DOMContentLoaded event');
  document.addEventListener('DOMContentLoaded', initApp)
} else {
  console.log('DOM is already loaded, initializing app');
  initApp()
}

// Add global error handler
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  const rootElement = document.getElementById('root');
  if (rootElement) {
    rootElement.innerHTML += `
      <div style="padding: 20px; background: #fee; color: #c33; border: 1px solid #c33; margin-top: 10px;">
        <h2>Global Error</h2>
        <p>${event.error?.message || 'Unknown error'}</p>
        <pre>${event.error?.stack || ''}</pre>
      </div>
    `;
  }
});