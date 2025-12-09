# 🚀 Развертывание Aivin на удаленном сервере

## 📋 **Данные сервера**
- **IP:** 109.120.187.4
- **Пользователь:** root
- **Пароль:** NuLcXtdP9eWz

## 🔧 **Пошаговое развертывание**

### **Шаг 1: Подключение к серверу**
```bash
ssh root@109.120.187.4
# Пароль: NuLcXtdP9eWz
```

### **Шаг 2: Проверка системы и подготовка**
```bash
# Проверяем систему
uname -a
lsb_release -a

# Обновляем пакеты
apt update && apt upgrade -y

# Устанавливаем базовые утилиты
apt install -y curl wget git vim htop unzip software-properties-common net-tools
```

### **Шаг 3: Установка Docker**
```bash
# Удаляем старые версии Docker (если есть)
apt remove -y docker docker-engine docker.io containerd runc

# Устанавливаем зависимости
apt install -y apt-transport-https ca-certificates curl gnupg lsb-release

# Добавляем GPG ключ Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Добавляем репозиторий Docker
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Устанавливаем Docker
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Запускаем и включаем автозапуск
systemctl start docker
systemctl enable docker

# Проверяем установку
docker --version
docker compose version
```

### **Шаг 4: Создание директории проекта**
```bash
# Создаем директорию для Aivin
mkdir -p /opt/aivin
cd /opt/aivin

# Создаем структуру
mkdir -p {backend,frontend,ai-engine,database,nginx}
```

### **Шаг 5: Загрузка файлов проекта**

Теперь нужно загрузить файлы с локальной машины на сервер.

#### **С локальной машины выполните:**
```bash
# Создаем архив проекта (выполнить на Mac)
cd "/Users/aleksandrpestrakov/Desktop/Aivin web"
tar -czf aivin-project.tar.gz --exclude=node_modules --exclude=.git --exclude=venv .

# Загружаем на сервер
scp aivin-project.tar.gz root@109.120.187.4:/opt/aivin/
```

#### **На сервере распаковываем:**
```bash
cd /opt/aivin
tar -xzf aivin-project.tar.gz
ls -la
```

### **Шаг 6: Настройка окружения для продакшена**
```bash
cd /opt/aivin

# Создаем production конфигурацию
cat > .env.production << 'EOF'
# Database Configuration
POSTGRES_DB=aivin
POSTGRES_USER=aivin_user  
POSTGRES_PASSWORD=aivin_secure_password_2024
DATABASE_URL=postgresql://aivin_user:aivin_secure_password_2024@postgres:5432/aivin

# Redis Configuration
REDIS_URL=redis://redis:6379

# JWT Configuration
JWT_SECRET=aivin_super_secret_jwt_key_production_$(openssl rand -hex 32)

# API URLs
AI_ENGINE_URL=http://ai-engine:8000
BACKEND_URL=http://backend:3001
FRONTEND_URL=http://109.120.187.4:3000

# External URLs
EXTERNAL_BACKEND_URL=http://109.120.187.4:3001
EXTERNAL_AI_ENGINE_URL=http://109.120.187.4:8000

# Telegram Configuration
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here

# Ports
POSTGRES_PORT=5432
REDIS_PORT=6379
BACKEND_PORT=3001
AI_ENGINE_PORT=8000
FRONTEND_PORT=3000

# Environment
NODE_ENV=production
PYTHON_ENV=production
EOF

chmod 600 .env.production
```

### **Шаг 7: Создание production docker-compose**
```bash
cat > docker-compose.production.yml << 'EOF'
services:
  postgres:
    image: postgres:15-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: aivin
      POSTGRES_USER: aivin_user
      POSTGRES_PASSWORD: aivin_secure_password_2024
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U aivin_user -d aivin"]
      interval: 30s
      timeout: 10s
      retries: 5

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 5

  ai-engine:
    build:
      context: ./ai-engine
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      - DATABASE_URL=postgresql://aivin_user:aivin_secure_password_2024@postgres:5432/aivin
      - REDIS_URL=redis://redis:6379
      - PYTHON_ENV=production
    ports:
      - "8000:8000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      - DATABASE_URL=postgresql://aivin_user:aivin_secure_password_2024@postgres:5432/aivin
      - REDIS_URL=redis://redis:6379
      - AI_ENGINE_URL=http://ai-engine:8000
      - JWT_SECRET=aivin_super_secret_jwt_key_production
      - NODE_ENV=production
      - FRONTEND_URL=http://109.120.187.4:3000
    ports:
      - "3001:3001"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      ai-engine:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 5

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        - REACT_APP_API_URL=http://109.120.187.4:3001
        - REACT_APP_AI_ENGINE_URL=http://109.120.187.4:8000
    restart: unless-stopped
    ports:
      - "3000:3000"
    depends_on:
      - backend
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 5

volumes:
  postgres_data:
  redis_data:
EOF
```

### **Шаг 8: Создание Dockerfile для каждого сервиса**

#### **Backend Dockerfile:**
```bash
cat > backend/Dockerfile << 'EOF'
FROM node:18-alpine

WORKDIR /app

# Копируем package files
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем исходный код
COPY . .

# Собираем приложение
RUN npm run build

# Открываем порт
EXPOSE 3001

# Команда запуска
CMD ["npm", "run", "start:prod"]
EOF
```

#### **AI Engine Dockerfile:**
```bash
cat > ai-engine/Dockerfile << 'EOF'
FROM python:3.11-slim

WORKDIR /app

# Устанавливаем системные зависимости
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Копируем requirements
COPY requirements.txt .

# Устанавливаем Python зависимости
RUN pip install --no-cache-dir -r requirements.txt

# Копируем исходный код
COPY . .

# Создаем health check endpoint
RUN echo 'from fastapi import FastAPI\nfrom fastapi.responses import JSONResponse\n\ndef health_check():\n    return JSONResponse({"status": "healthy"})' > health.py

# Открываем порт
EXPOSE 8000

# Команда запуска
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
EOF
```

#### **Frontend Dockerfile:**
```bash
cat > frontend/Dockerfile << 'EOF'
FROM node:18-alpine as builder

WORKDIR /app

# Копируем package files
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci

# Копируем исходный код
COPY . .

# Получаем аргументы сборки
ARG REACT_APP_API_URL
ARG REACT_APP_AI_ENGINE_URL

# Устанавливаем переменные окружения
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV REACT_APP_AI_ENGINE_URL=$REACT_APP_AI_ENGINE_URL

# Собираем приложение
RUN npm run build

# Production stage
FROM nginx:alpine

# Копируем собранное приложение
COPY --from=builder /app/dist /usr/share/nginx/html

# Копируем конфигурацию nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Открываем порт
EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
EOF
```

#### **Nginx конфигурация для frontend:**
```bash
cat > frontend/nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server {
        listen 3000;
        server_name _;
        
        root /usr/share/nginx/html;
        index index.html;

        # Gzip compression
        gzip on;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

        location / {
            try_files $uri $uri/ /index.html;
            add_header Cache-Control "public, max-age=3600";
        }

        location /static/ {
            add_header Cache-Control "public, max-age=31536000";
        }

        # Health check
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
    }
}
EOF
```

### **Шаг 9: Настройка firewall**
```bash
# Устанавливаем ufw если не установлен
apt install -y ufw

# Базовые правила
ufw default deny incoming
ufw default allow outgoing

# Разрешаем SSH
ufw allow 22

# Разрешаем порты приложения
ufw allow 3000  # Frontend
ufw allow 3001  # Backend API
ufw allow 8000  # AI Engine

# Включаем firewall
ufw --force enable

# Проверяем статус
ufw status
```

### **Шаг 10: Запуск приложения**
```bash
cd /opt/aivin

# Собираем и запускаем все сервисы
docker compose -f docker-compose.production.yml up -d --build

# Проверяем статус сервисов
docker compose -f docker-compose.production.yml ps

# Смотрим логи если нужно
docker compose -f docker-compose.production.yml logs -f
```

### **Шаг 11: Проверка работы**
```bash
# Проверяем доступность сервисов
curl http://localhost:3000  # Frontend
curl http://localhost:3001/health  # Backend
curl http://localhost:8000/health  # AI Engine

# Проверяем базу данных
docker compose -f docker-compose.production.yml exec postgres psql -U aivin_user -d aivin -c "SELECT version();"
```

### **Шаг 12: Инициализация базы данных**
```bash
# Если нужно запустить инициализацию БД вручную
docker compose -f docker-compose.production.yml exec postgres psql -U aivin_user -d aivin -f /docker-entrypoint-initdb.d/init.sql
```

## 🌐 **Доступ к приложению**

После успешного развертывания:

- **Frontend (Telegram Web App):** http://109.120.187.4:3000
- **Backend API:** http://109.120.187.4:3001
- **AI Engine:** http://109.120.187.4:8000
- **API Documentation:** http://109.120.187.4:3001/api/docs

## 📊 **Мониторинг**

```bash
# Просмотр статуса всех контейнеров
docker compose -f docker-compose.production.yml ps

# Просмотр логов
docker compose -f docker-compose.production.yml logs -f [service_name]

# Просмотр ресурсов
docker stats

# Перезапуск сервиса
docker compose -f docker-compose.production.yml restart [service_name]
```

## 🔧 **Управление**

```bash
# Остановка всех сервисов
docker compose -f docker-compose.production.yml down

# Остановка с удалением volumes (ОСТОРОЖНО!)
docker compose -f docker-compose.production.yml down -v

# Обновление образов
docker compose -f docker-compose.production.yml pull
docker compose -f docker-compose.production.yml up -d

# Резервное копирование БД
docker compose -f docker-compose.production.yml exec postgres pg_dump -U aivin_user aivin > backup_$(date +%Y%m%d_%H%M%S).sql
```

## ✅ **Готово!**

Ваше приложение Aivin развернуто и готово к использованию!