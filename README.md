# Aivin - AI-Powered Restaurant Discovery Platform

Telegram Web App with rule-based recommendations for restaurant discovery and booking.

## Project Structure

```
aivin/
├── frontend/                 # React Telegram Web App
├── backend/                  # NestJS API Server
├── ai-engine/               # FastAPI Recommendation Service
├── database/                # PostgreSQL schema and migrations
├── docker/                  # Docker configurations
├── docs/                    # API documentation
└── scripts/                 # Deployment and utility scripts
```

## Services

### Frontend (Telegram Web App)
- **Tech**: React + Vite + TypeScript
- **Features**: Tinder-style swipe, user profiles, payments
- **Port**: 3000

### Backend (NestJS)
- **Tech**: NestJS + PostgreSQL + Redis + JWT
- **Features**: User/Admin APIs, authentication, data management
- **Port**: 3001

### AI Engine (FastAPI)
- **Tech**: Python + FastAPI + SQLAlchemy
- **Features**: Rule-based recommendations, user behavior analysis
- **Port**: 8000

### Database
- **Tech**: PostgreSQL + Redis
- **Features**: User data, restaurants, menus, analytics
- **Ports**: 5432 (PostgreSQL), 6379 (Redis)

## Quick Start

```bash
# Clone and setup
git clone <repository>
cd aivin

# Start all services
docker-compose up -d

# Access services
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
# AI Engine: http://localhost:8000
# Docs: http://localhost:3001/api/docs
```

## Development

See individual service README files for detailed development instructions.

## Architecture

- **Frontend**: Telegram Web App with React
- **API Gateway**: NestJS with role-based authentication
- **AI Service**: Python FastAPI with recommendation engine
- **Database**: PostgreSQL with Redis caching
- **Files**: Local storage (S3-compatible in production)

## API Endpoints

### User API (`/api/user/`)
- `GET /profile` - User profile
- `GET /invites` - Get personalized invites
- `POST /swipe` - Record swipe action
- `GET /favorites` - User favorites
- `GET /history` - Visit history

### Restaurant Admin API (`/api/restaurant/`)
- `GET /dashboard` - Restaurant statistics
- `GET /menu` - Menu management
- `POST /campaign` - Create promotions
- `GET /analytics` - Performance analytics

### Super Admin API (`/api/admin/`)
- `GET /restaurants` - Manage all restaurants
- `POST /restaurant/verify` - Verify restaurants
- `GET /users` - User management
- `GET /analytics` - Platform analytics

## Roles

- **user**: Regular Telegram users
- **restaurant_admin**: Restaurant managers
- **super_admin**: Platform administrators