#!/bin/bash

# Aivin Local Development Script (No Docker)
# Запуск всех сервисов локально

echo "🚀 Запуск Aivin в режиме локальной разработки..."

# Проверяем наличие необходимых инструментов
check_requirements() {
    echo "🔍 Проверка системных требований..."
    
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js не установлен. Установите Node.js 18+"
        exit 1
    fi
    
    if ! command -v python3 &> /dev/null; then
        echo "❌ Python3 не установлен. Установите Python 3.8+"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        echo "❌ npm не установлен. Установите npm"
        exit 1
    fi
    
    echo "✅ Все требования выполнены!"
}

# Установка зависимостей
install_dependencies() {
    echo "📦 Установка зависимостей..."
    
    # Backend dependencies
    echo "📦 Установка зависимостей backend..."
    cd backend && npm install && cd ..
    
    # Frontend dependencies  
    echo "📦 Установка зависимостей frontend..."
    cd frontend && npm install && cd ..
    
    # AI Engine dependencies
    echo "📦 Установка зависимостей AI engine..."
    cd ai-engine && pip3 install -r requirements.txt && cd ..
    
    echo "✅ Все зависимости установлены!"
}

# Настройка базы данных (SQLite для тестов)
setup_database() {
    echo "🗄️ Настройка базы данных..."
    
    # Создаем простую SQLite базу для тестирования
    mkdir -p data
    
    # Создаем .env файлы
    cat > backend/.env << EOL
DATABASE_URL=sqlite:../data/aivin.db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-here-aivin-2024
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
AI_ENGINE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
PORT=3001
EOL

    cat > frontend/.env << EOL
REACT_APP_API_URL=http://localhost:3001
REACT_APP_AI_ENGINE_URL=http://localhost:8000
REACT_APP_TELEGRAM_BOT_USERNAME=aivin_test_bot
EOL

    cat > ai-engine/.env << EOL
DATABASE_URL=sqlite:../data/aivin.db
REDIS_URL=redis://localhost:6379
BACKEND_URL=http://localhost:3001
PORT=8000
EOL

    echo "✅ База данных настроена!"
}

# Запуск сервисов
start_services() {
    echo "🚀 Запуск сервисов..."
    
    # Проверяем и устанавливаем Redis (если нужно)
    if ! command -v redis-server &> /dev/null; then
        echo "⚠️ Redis не установлен. Сервис будет работать без кеширования."
    else
        echo "🔴 Запуск Redis..."
        redis-server --daemonize yes --port 6379
    fi
    
    # Запуск AI Engine
    echo "🤖 Запуск AI Engine на порту 8000..."
    cd ai-engine
    python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
    AI_PID=$!
    cd ..
    
    # Ждем запуска AI Engine
    sleep 3
    
    # Запуск Backend
    echo "🔧 Запуск Backend API на порту 3001..."
    cd backend
    npm run start:dev &
    BACKEND_PID=$!
    cd ..
    
    # Ждем запуска Backend
    sleep 5
    
    # Запуск Frontend
    echo "📱 Запуск Frontend на порту 3000..."
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    # Сохраняем PID процессов
    echo $AI_PID > .ai_pid
    echo $BACKEND_PID > .backend_pid  
    echo $FRONTEND_PID > .frontend_pid
    
    echo ""
    echo "✅ Все сервисы запущены!"
    echo ""
    echo "📱 Frontend (Telegram Web App): http://localhost:3000"
    echo "🔧 Backend API: http://localhost:3001"
    echo "🤖 AI Engine: http://localhost:8000"
    echo "📖 API Documentation: http://localhost:3001/api/docs"
    echo ""
    echo "🛑 Для остановки используйте: ./local-dev.sh stop"
}

# Остановка сервисов
stop_services() {
    echo "🛑 Остановка сервисов..."
    
    if [ -f .ai_pid ]; then
        kill $(cat .ai_pid) 2>/dev/null
        rm .ai_pid
        echo "🤖 AI Engine остановлен"
    fi
    
    if [ -f .backend_pid ]; then
        kill $(cat .backend_pid) 2>/dev/null
        rm .backend_pid
        echo "🔧 Backend остановлен"
    fi
    
    if [ -f .frontend_pid ]; then
        kill $(cat .frontend_pid) 2>/dev/null
        rm .frontend_pid
        echo "📱 Frontend остановлен"
    fi
    
    # Останавливаем Redis если запущен
    redis-cli shutdown 2>/dev/null
    
    echo "✅ Все сервисы остановлены!"
}

# Показать статус
show_status() {
    echo "📊 Статус сервисов:"
    
    # Проверяем порты
    if lsof -i:3000 &> /dev/null; then
        echo "✅ Frontend: http://localhost:3000"
    else
        echo "❌ Frontend не запущен"
    fi
    
    if lsof -i:3001 &> /dev/null; then
        echo "✅ Backend: http://localhost:3001"
    else
        echo "❌ Backend не запущен"
    fi
    
    if lsof -i:8000 &> /dev/null; then
        echo "✅ AI Engine: http://localhost:8000"
    else
        echo "❌ AI Engine не запущен"
    fi
}

# Основная логика
case "$1" in
    "install")
        check_requirements
        install_dependencies
        setup_database
        echo "✅ Установка завершена! Теперь запустите: ./local-dev.sh start"
        ;;
    "start")
        check_requirements
        start_services
        ;;
    "stop")
        stop_services
        ;;
    "status")
        show_status
        ;;
    "restart")
        stop_services
        sleep 2
        start_services
        ;;
    *)
        echo "🤖 Aivin Local Development Helper"
        echo ""
        echo "Команды:"
        echo "  install    Установить зависимости и настроить окружение"
        echo "  start      Запустить все сервисы"
        echo "  stop       Остановить все сервисы"
        echo "  status     Показать статус сервисов"
        echo "  restart    Перезапустить все сервисы"
        echo ""
        echo "Примеры:"
        echo "  ./local-dev.sh install"
        echo "  ./local-dev.sh start"
        echo "  ./local-dev.sh status"
        ;;
esac