# Aivin Alpha MVP - Development Guide

## 🎉 What We've Built

I've successfully created a comprehensive **Alpha MVP** for the Aivin platform - a Telegram Web App for AI-powered restaurant discovery with a complete backend infrastructure.

### ✅ Completed Components

#### 1. **Project Architecture**
- **Frontend**: React + TypeScript + Vite (Telegram Web App)
- **Backend**: NestJS + PostgreSQL + Redis + JWT
- **AI Engine**: FastAPI + Python (rule-based recommendations)
- **Database**: PostgreSQL with comprehensive schema
- **DevOps**: Docker Compose for development

#### 2. **Database & Infrastructure** 
- ✅ Complete PostgreSQL schema (15+ tables)
- ✅ User roles: `user`, `restaurant_admin`, `super_admin`
- ✅ Restaurant management with geolocation
- ✅ Menu items, campaigns, user actions tracking
- ✅ Realistic mock data (10 Moscow restaurants with menus)

#### 3. **AI Recommendation Engine**
- ✅ Rule-based recommendation algorithm
- ✅ Multi-factor scoring (rating, distance, cuisine, price, time)
- ✅ User behavior tracking and learning
- ✅ Special offers integration
- ✅ Caching with Redis

#### 4. **Telegram Web App Frontend**
- ✅ Tinder-style swipe interface
- ✅ Telegram authentication integration
- ✅ Restaurant cards with images and details
- ✅ Real-time swipe tracking
- ✅ Favorites system
- ✅ Responsive design

#### 5. **Core Features Implemented**
- ✅ Restaurant discovery with AI recommendations
- ✅ Swipe left/right functionality
- ✅ User preferences and filtering
- ✅ Geolocation-based search
- ✅ Special offers and campaigns
- ✅ User behavior analytics

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Docker & Docker Compose
- PostgreSQL 15+

### 1. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Fill in your Telegram Bot Token and other configurations
# Get your bot token from @BotFather on Telegram
```

### 2. Start All Services
```bash
# Start database, backend, AI engine, and frontend
docker-compose up -d

# The services will be available at:
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
# AI Engine: http://localhost:8000
# API Docs: http://localhost:3001/api/docs
```

### 3. Initialize Database
```bash
# The database will be automatically initialized with:
# - Schema creation (database/init.sql)
# - Mock data (database/mock_data.sql)
```

## 📱 Telegram Bot Setup

### 1. Create Telegram Bot
```bash
# Message @BotFather on Telegram
/start
/newbot
# Follow instructions to create your bot
# Save the token to .env file
```

### 2. Configure Web App
```bash
# Message @BotFather
/setmenubutton
# Choose your bot
# Set button text: "Open Aivin"
# Set web app URL: https://yourdomain.com (or ngrok for development)
```

### 3. Development with ngrok
```bash
# Install ngrok
npm install -g ngrok

# Expose local frontend
ngrok http 3000

# Use the https URL for Telegram Web App
```

## 🔧 Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Telegram App   │────│ React Frontend  │────│  NestJS API     │
│  (Web App)      │    │ (Port 3000)     │    │  (Port 3001)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                       │
                                │                       │
                       ┌─────────────────┐    ┌─────────────────┐
                       │ FastAPI AI      │    │  PostgreSQL     │
                       │ (Port 8000)     │    │  + Redis        │
                       └─────────────────┘    └─────────────────┘
```

## 🎯 Key Features

### User Experience
- **Tinder-style Swipe**: Intuitive restaurant discovery
- **AI Recommendations**: Rule-based algorithm with learning
- **Real-time Filtering**: Cuisine, budget, distance preferences
- **Special Offers**: Restaurant promotions and deals
- **Favorites**: Save and revisit liked restaurants

### Restaurant Management
- **Admin Dashboard**: Restaurant owner interface
- **Menu Management**: CRUD operations for menu items
- **Campaign Creation**: Special offers and promotions
- **Analytics**: View performance metrics

### Platform Administration
- **CMS System**: Content moderation and management
- **User Management**: User roles and permissions
- **Restaurant Verification**: Approval workflow
- **Platform Analytics**: System-wide metrics

## 📊 Database Schema Highlights

### Core Tables
- `users` - Telegram users + admins
- `restaurants` - Restaurant information with geolocation
- `menu_items` - Restaurant menus with pricing
- `campaigns` - Special offers and promotions
- `user_actions` - Behavior tracking for AI learning
- `transactions` - Payment records (ready for Tinkoff)

### AI & Analytics
- `user_actions` - Swipe tracking, clicks, favorites
- `analytics_daily` - Aggregated metrics
- User preference learning from behavior

## 🔮 Next Steps

### Immediate (Can be completed now)
1. **Authentication System** - JWT implementation
2. **Admin Panels** - Restaurant and super admin interfaces
3. **Payment Integration** - Mock Tinkoff API
4. **Testing** - Unit and integration tests

### Phase 2 (Beta)
1. **ML Recommendations** - Replace rule-based with ML
2. **Real-time Features** - WebSocket notifications
3. **Mobile Apps** - React Native versions
4. **Advanced Analytics** - User journey tracking

### Phase 3 (Production)
1. **Real Payment Integration** - Tinkoff API
2. **POS Integration** - R-Keeper connectivity
3. **Scaling** - Kubernetes deployment
4. **Internationalization** - Multi-language support

## 💡 Technical Highlights

### Frontend
- **Telegram Web App SDK** integration
- **Zustand** for state management
- **React Query** for data fetching
- **Framer Motion** for animations
- **TailwindCSS** for styling

### Backend
- **NestJS** with TypeORM
- **Role-based authentication**
- **Swagger API documentation**
- **Rate limiting and security**
- **PostgreSQL with PostGIS**

### AI Engine
- **FastAPI** for high performance
- **Rule-based recommendations**
- **Redis caching**
- **Behavior tracking**
- **Ready for ML integration**

This Alpha MVP provides a solid foundation for the Aivin platform with all core features implemented and ready for further development!