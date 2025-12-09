from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import logging
import os
from datetime import datetime
import redis
import json
from src.recommendation_engine import RecommendationEngine
from src.database import DatabaseManager
from src.models import UserPreferences, RecommendationRequest, RecommendationResponse

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Aivin AI Recommendation Engine",
    description="AI-powered restaurant recommendation service for Aivin platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure properly for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize components
db_manager = DatabaseManager()
recommendation_engine = RecommendationEngine(db_manager)

# Redis connection with fallback
try:
    redis_client = redis.Redis.from_url(
        os.getenv("REDIS_URL", "redis://localhost:6379"),
        decode_responses=True
    )
    # Test the connection
    redis_client.ping()
    redis_available = True
except:
    logger.warning("Redis not available, using in-memory cache")
    redis_available = False
    redis_client = None

# Simple in-memory cache as fallback
memory_cache = {}

@app.on_event("startup")
async def startup_event():
    """Initialize connections on startup"""
    logger.info("🚀 AI Recommendation Engine starting up...")
    await db_manager.connect()
    logger.info("✅ Database connected")

@app.on_event("shutdown")
async def shutdown_event():
    """Clean up connections on shutdown"""
    logger.info("🔄 AI Recommendation Engine shutting down...")
    await db_manager.disconnect()

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "Aivin AI Recommendation Engine",
        "version": "1.0.0",
        "status": "running",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    try:
        # Check database
        db_status = await db_manager.health_check()
        
        # Check Redis
        redis_status = False
        if redis_available and redis_client:
            try:
                redis_status = redis_client.ping()
            except:
                redis_status = False
        
        return {
            "status": "healthy",
            "database": "connected" if db_status else "disconnected",
            "redis": "connected" if redis_status else "disconnected",
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(status_code=503, detail="Service unhealthy")

@app.post("/recommend", response_model=RecommendationResponse)
async def get_recommendations(request: RecommendationRequest):
    """
    Get personalized restaurant recommendations based on user preferences and context
    """
    try:
        logger.info(f"Processing recommendation request for user {request.user_id}")
        
        # Check cache first
        cache_key = f"recommendations:{request.user_id}:{hash(str(request.dict()))}"
        
        # Use Redis if available, otherwise use memory cache
        cached_result = None
        if redis_available and redis_client:
            cached_result = redis_client.get(cache_key)
        else:
            cached_result = memory_cache.get(cache_key)
        
        if cached_result:
            logger.info("Returning cached recommendations")
            if isinstance(cached_result, str):
                return RecommendationResponse.parse_raw(cached_result)
            else:
                return cached_result
        
        # Generate new recommendations
        recommendations = await recommendation_engine.get_recommendations(request)
        
        # Cache result for 5 minutes
        if redis_available and redis_client:
            redis_client.setex(
                cache_key, 
                300, 
                recommendations.json()
            )
        else:
            # Simple in-memory cache with no expiration for fallback
            memory_cache[cache_key] = recommendations
        
        logger.info(f"Generated {len(recommendations.invites)} recommendations")
        return recommendations
        
    except Exception as e:
        logger.error(f"Recommendation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/track-action")
async def track_user_action(
    user_id: str,
    restaurant_id: str,
    action_type: str,
    metadata: Optional[Dict[str, Any]] = None
):
    """
    Track user actions for improving recommendations
    """
    try:
        await recommendation_engine.track_action(
            user_id=user_id,
            restaurant_id=restaurant_id,
            action_type=action_type,
            metadata=metadata or {}
        )
        
        return {"status": "success", "message": "Action tracked"}
        
    except Exception as e:
        logger.error(f"Action tracking error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/user/{user_id}/preferences")
async def get_user_preferences(user_id: str):
    """
    Get user preferences and behavior patterns
    """
    try:
        preferences = await recommendation_engine.get_user_preferences(user_id)
        return preferences
        
    except Exception as e:
        logger.error(f"Error fetching user preferences: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/update-preferences")
async def update_user_preferences(
    user_id: str,
    preferences: UserPreferences
):
    """
    Update user preferences
    """
    try:
        await recommendation_engine.update_user_preferences(user_id, preferences)
        return {"status": "success", "message": "Preferences updated"}
        
    except Exception as e:
        logger.error(f"Error updating preferences: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/analytics/recommendations")
async def get_recommendation_analytics(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """
    Get recommendation engine analytics
    """
    try:
        analytics = await recommendation_engine.get_analytics(start_date, end_date)
        return analytics
        
    except Exception as e:
        logger.error(f"Analytics error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )