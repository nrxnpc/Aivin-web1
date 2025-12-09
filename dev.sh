#!/bin/bash

# Aivin Development Scripts
# Collection of utility scripts for development workflow

case "$1" in
    "start")
        echo "🚀 Starting Aivin development environment..."
        docker compose up -d
        echo "✅ All services started!"
        echo "📱 Frontend: http://localhost:3000"
        echo "🔧 Backend API: http://localhost:3001"
        echo "🤖 AI Engine: http://localhost:8000"
        echo "📖 API Docs: http://localhost:3001/api/docs"
        ;;
    
    "stop")
        echo "🛑 Stopping Aivin services..."
        docker compose down
        echo "✅ All services stopped!"
        ;;
    
    "restart")
        echo "🔄 Restarting Aivin services..."
        docker compose restart
        echo "✅ All services restarted!"
        ;;
    
    "logs")
        service=${2:-""}
        if [ -z "$service" ]; then
            echo "📋 Showing logs for all services..."
            docker compose logs -f
        else
            echo "📋 Showing logs for $service..."
            docker compose logs -f $service
        fi
        ;;
    
    "shell")
        service=${2:-"backend"}
        echo "🖥️  Opening shell in $service..."
        docker compose exec $service sh
        ;;
    
    "db-init")
        echo "🗄️  Initializing database with schema and mock data..."
        docker compose exec postgres psql -U aivin_user -d aivin -f /docker-entrypoint-initdb.d/init.sql
        echo "✅ Database initialized!"
        ;;
    
    "db-reset")
        echo "⚠️  Resetting database (this will delete all data)..."
        read -p "Are you sure? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            docker compose down -v
            docker compose up -d postgres redis
            sleep 5
            ./dev.sh db-init
            docker compose up -d
            echo "✅ Database reset complete!"
        else
            echo "❌ Database reset cancelled"
        fi
        ;;
    
    "install")
        echo "📦 Installing dependencies for all services..."
        echo "Installing backend dependencies..."
        cd backend && npm install && cd ..
        echo "Installing frontend dependencies..."
        cd frontend && npm install && cd ..
        echo "Installing AI engine dependencies..."
        cd ai-engine && pip install -r requirements.txt && cd ..
        echo "✅ All dependencies installed!"
        ;;
    
    "build")
        echo "🔨 Building all services..."
        docker compose build
        echo "✅ All services built!"
        ;;
    
    "test")
        service=${2:-"backend"}
        echo "🧪 Running tests for $service..."
        docker compose exec $service npm test
        ;;
    
    "lint")
        service=${2:-"backend"}
        echo "🔍 Running linter for $service..."
        docker compose exec $service npm run lint
        ;;
    
    "status")
        echo "📊 Checking service status..."
        docker compose ps
        ;;
    
    "clean")
        echo "🧹 Cleaning up Docker resources..."
        docker compose down -v --remove-orphans
        docker system prune -f
        echo "✅ Cleanup complete!"
        ;;
    
    "backup")
        timestamp=$(date +%Y%m%d_%H%M%S)
        echo "💾 Creating database backup..."
        docker compose exec postgres pg_dump -U aivin_user aivin > backup_${timestamp}.sql
        echo "✅ Backup saved as backup_${timestamp}.sql"
        ;;
    
    "restore")
        if [ -z "$2" ]; then
            echo "❌ Please specify backup file: ./dev.sh restore backup_file.sql"
            exit 1
        fi
        echo "🔄 Restoring database from $2..."
        docker compose exec -T postgres psql -U aivin_user aivin < $2
        echo "✅ Database restored!"
        ;;
    
    "help"|*)
        echo "🤖 Aivin Development Helper"
        echo ""
        echo "Available commands:"
        echo "  start          Start all services"
        echo "  stop           Stop all services"
        echo "  restart        Restart all services"
        echo "  logs [service] Show logs (optionally for specific service)"
        echo "  shell [service] Open shell in service (default: backend)"
        echo "  db-init        Initialize database with schema and data"
        echo "  db-reset       Reset database (WARNING: deletes all data)"
        echo "  install        Install dependencies for all services"
        echo "  build          Build all Docker images"
        echo "  test [service] Run tests (default: backend)"
        echo "  lint [service] Run linter (default: backend)"
        echo "  status         Show service status"
        echo "  clean          Clean up Docker resources"
        echo "  backup         Create database backup"
        echo "  restore <file> Restore database from backup"
        echo "  help           Show this help"
        echo ""
        echo "Examples:"
        echo "  ./dev.sh start"
        echo "  ./dev.sh logs backend"
        echo "  ./dev.sh shell frontend"
        echo "  ./dev.sh test backend"
        ;;
esac