// Простой тест - если этот скрипт выполнится, мы увидим alert
console.log('JavaScript загружается...')

// Добавим видимый элемент сразу в DOM
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM готов')
  
  const root = document.getElementById('root')
  if (root) {
    root.innerHTML = `
      <div style="
        min-height: 100vh;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        font-family: Arial, sans-serif;
        padding: 20px;
      ">
        <h1 style="font-size: 3rem; margin-bottom: 1rem;">🍽️ Aivin</h1>
        <p style="font-size: 1.5rem; margin-bottom: 2rem;">JavaScript работает!</p>
        <p style="font-size: 1rem; opacity: 0.8;">Если вы видите этот текст, значит проблема не в JavaScript</p>
        <button onclick="alert('React будет загружен через 3 секунды'); setTimeout(loadReact, 3000)" 
                style="
                  background: white;
                  color: #667eea;
                  border: none;
                  padding: 15px 30px;
                  border-radius: 10px;
                  font-size: 1.1rem;
                  font-weight: bold;
                  cursor: pointer;
                  margin-top: 2rem;
                ">
          Загрузить React
        </button>
      </div>
    `
    
    // Функция для загрузки React
    window.loadReact = () => {
      console.log('Загружаем React...')
      import('./main.tsx').then(() => {
        console.log('React загружен')
      }).catch(err => {
        console.error('Ошибка загрузки React:', err)
        alert('Ошибка загрузки React: ' + err.message)
      })
    }
  } else {
    console.error('Элемент #root не найден!')
  }
})

// Глобальная обработка ошибок
window.addEventListener('error', (e) => {
  console.error('JavaScript error:', e.error)
  alert('JavaScript ошибка: ' + e.error.message)
})

console.log('Тестовый скрипт загружен')