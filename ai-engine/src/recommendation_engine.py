import math
import random
import uuid
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
import logging
from geopy.distance import geodesic
from .models import (
    RecommendationRequest, 
    RecommendationResponse, 
    RestaurantRecommendation,
    UserBehaviorProfile,
    SpecialOffer,
    CuisineType,
    TimeSlot
)
from .database import DatabaseManager

logger = logging.getLogger(__name__)

class RecommendationEngine:
    """
    Rule-based recommendation engine for restaurant suggestions.
    Future versions will incorporate ML models for personalization.
    """
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager
        self.cuisine_weights = self._init_cuisine_weights()
        self.time_slot_preferences = self._init_time_preferences()
        
    def _init_cuisine_weights(self) -> Dict[str, float]:
        """Initialize base popularity weights for different cuisines"""
        return {
            "russian": 0.9,
            "italian": 0.95,
            "asian": 0.85,
            "european": 0.8,
            "american": 0.75,
            "japanese": 0.9,
            "chinese": 0.8,
            "georgian": 0.85,
            "mediterranean": 0.7,
            "indian": 0.7,
            "thai": 0.75,
            "korean": 0.8,
            "mexican": 0.7,
            "french": 0.75
        }
    
    def _init_time_preferences(self) -> Dict[TimeSlot, Dict[str, float]]:
        """Initialize cuisine preferences by time of day"""
        return {
            TimeSlot.BREAKFAST: {
                "european": 1.2, "american": 1.1, "russian": 1.0
            },
            TimeSlot.LUNCH: {
                "asian": 1.2, "italian": 1.1, "russian": 1.0, "european": 1.0
            },
            TimeSlot.DINNER: {
                "italian": 1.3, "georgian": 1.2, "japanese": 1.1, "french": 1.1
            },
            TimeSlot.LATE_NIGHT: {
                "american": 1.2, "asian": 1.1, "russian": 1.0
            }
        }
    
    async def get_recommendations(self, request: RecommendationRequest) -> RecommendationResponse:
        """
        Generate personalized restaurant recommendations based on user preferences
        """
        logger.info(f"Generating recommendations for user {request.user_id}")
        
        # Get user behavior profile
        user_profile = await self.get_user_preferences(request.user_id)
        
        # Fetch restaurants based on basic filters
        restaurants = await self._fetch_restaurants(request)
        
        # Score and rank restaurants
        scored_restaurants = []
        for restaurant in restaurants:
            score = await self._calculate_score(restaurant, request, user_profile)
            if score > 0.3:  # Minimum relevance threshold
                recommendation = await self._build_recommendation(restaurant, score, request)
                scored_restaurants.append(recommendation)
        
        # Sort by score and apply limit
        scored_restaurants.sort(key=lambda x: x.score, reverse=True)
        final_recommendations = scored_restaurants[:request.limit]
        
        # Generate response
        request_id = str(uuid.uuid4())
        return RecommendationResponse(
            user_id=request.user_id,
            request_id=request_id,
            invites=final_recommendations,
            total_count=len(restaurants),
            filters_applied=self._get_applied_filters(request),
            generated_at=datetime.now(),
            cache_ttl=300
        )
    
    async def _fetch_restaurants(self, request: RecommendationRequest) -> List[Dict[str, Any]]:
        """
        Fetch restaurants that match basic filters (location, budget, cuisine)
        """
        filters = []
        params = []
        param_index = 1
        
        # Location filter (within radius)
        if request.preferences.max_distance:
            # Using simplified distance calculation for now
            # In production, use PostGIS ST_DWithin for better performance
            lat_offset = float(request.preferences.max_distance) / 111000.0  # ~111km per degree
            lon_offset = lat_offset / math.cos(math.radians(float(request.location.lat)))
            
            # Use SQLite-compatible approach for parsing coordinates
            filters.append(f"""
                (CAST(SUBSTR(coordinates, 1, INSTR(coordinates, ',') - 1) AS REAL) BETWEEN ? AND ?) AND 
                (CAST(SUBSTR(coordinates, INSTR(coordinates, ',') + 1) AS REAL) BETWEEN ? AND ?)
            """)
            params.extend([
                float(request.location.lat) - lat_offset,
                float(request.location.lat) + lat_offset,
                float(request.location.lon) - lon_offset,
                float(request.location.lon) + lon_offset
            ])
            param_index += 4
        
        # Cuisine filter
        if request.preferences.preferred_cuisines:
            placeholders = ','.join(['?' for _ in range(len(request.preferences.preferred_cuisines))])
            filters.append(f"cuisine_type IN ({placeholders})")
            params.extend([cuisine.value for cuisine in request.preferences.preferred_cuisines])
            param_index += len(request.preferences.preferred_cuisines)
        
        # Status filter
        filters.append(f"status = ?")
        params.append("verified")
        
        # Build query
        where_clause = " AND ".join(filters) if filters else "1=1"
        query = f"""
            SELECT id, name, cuisine_type, address, coordinates, rating, review_count,
                   price_range, features, opening_hours, images, phone, website
            FROM restaurants
            WHERE {where_clause}
            ORDER BY rating DESC, review_count DESC
            LIMIT 100
        """
        
        return await self.db.fetch_all(query, params)
    
    async def _calculate_score(
        self, 
        restaurant: Dict[str, Any], 
        request: RecommendationRequest,
        user_profile: UserBehaviorProfile
    ) -> float:
        """
        Calculate recommendation score based on multiple factors
        """
        score = 0.0
        
        # Base rating score (30% weight)
        rating_score = min(float(restaurant['rating']) / 5.0, 1.0)
        score += rating_score * 0.3
        
        # Distance score (20% weight)
        distance = self._calculate_distance(
            restaurant['coordinates'],
            request.location
        )
        max_distance = request.preferences.max_distance or 5000
        distance_score = max(0, 1.0 - (distance / float(max_distance)))
        score += distance_score * 0.2
        
        # Cuisine preference score (25% weight)
        cuisine_score = self._get_cuisine_score(
            restaurant['cuisine_type'],
            request,
            user_profile
        )
        score += cuisine_score * 0.25
        
        # Price range score (15% weight)
        price_score = self._get_price_score(
            restaurant['price_range'],
            request.preferences,
            user_profile
        )
        score += price_score * 0.15
        
        # Time of day bonus (10% weight)
        time_score = self._get_time_score(
            restaurant['cuisine_type'],
            request.time_slot
        )
        score += time_score * 0.1
        
        # Popularity bonus based on review count
        if restaurant['review_count'] > 100:
            score += 0.05
        elif restaurant['review_count'] > 50:
            score += 0.02
        
        # Random factor for diversity (small)
        score += random.uniform(0, 0.05)
        
        return min(score, 1.0)
    
    def _calculate_distance(self, coordinates: str, user_location) -> float:
        """Calculate distance between restaurant and user"""
        if not coordinates:
            return float('inf')
        
        try:
            # Parse coordinates format "lat,lon"
            coords_str = coordinates
            lat, lon = map(float, coords_str.split(','))
            
            restaurant_location = (lat, lon)
            user_coords = (float(user_location.lat), float(user_location.lon))
            
            distance = geodesic(user_coords, restaurant_location).meters
            return distance
        except Exception:
            return float('inf')
    
    def _get_cuisine_score(
        self,
        cuisine_type: str,
        request: RecommendationRequest,
        user_profile: UserBehaviorProfile
    ) -> float:
        """Calculate cuisine preference score"""
        base_score = self.cuisine_weights.get(cuisine_type, 0.5)
        
        # User's explicit preferences
        if request.preferences.preferred_cuisines:
            if cuisine_type in [c.value for c in request.preferences.preferred_cuisines]:
                base_score += 0.3
        
        # User's historical preferences
        if cuisine_type in user_profile.cuisine_preferences:
            historical_score = user_profile.cuisine_preferences[cuisine_type]
            base_score = (base_score + historical_score) / 2
        
        return min(base_score, 1.0)
    
    def _get_price_score(
        self,
        price_range: int,
        preferences,
        user_profile: UserBehaviorProfile
    ) -> float:
        """Calculate price compatibility score"""
        if not price_range:
            return 0.5
        
        # Map price range to approximate costs
        price_mapping = {1: 800, 2: 1500, 3: 2500, 4: 4000}
        estimated_cost = price_mapping.get(price_range, 2000)
        
        budget_min = float(preferences.budget_min or 500)
        budget_max = float(preferences.budget_max or 5000)
        
        if budget_min <= estimated_cost <= budget_max:
            return 1.0
        elif estimated_cost < budget_min:
            return 0.8  # Slightly lower score for under-budget
        else:
            # Penalize over-budget options
            overage = (estimated_cost - budget_max) / budget_max
            return max(0.2, 1.0 - overage)
    
    def _get_time_score(self, cuisine_type: str, time_slot: Optional[TimeSlot]) -> float:
        """Get time-based cuisine preference score"""
        if not time_slot:
            return 0.5
        
        time_prefs = self.time_slot_preferences.get(time_slot, {})
        return time_prefs.get(cuisine_type, 1.0)
    
    async def _build_recommendation(
        self,
        restaurant: Dict[str, Any],
        score: float,
        request: RecommendationRequest
    ) -> RestaurantRecommendation:
        """Build a complete recommendation object"""
        
        # Calculate distance
        distance = self._calculate_distance(restaurant['coordinates'], request.location)
        
        # Generate reasons
        reasons = await self._generate_reasons(restaurant, score, request)
        
        # Check for special offers
        special_offer = await self._get_special_offer(restaurant['id'])
        
        # Check if restaurant is currently open
        is_open = self._is_restaurant_open(restaurant.get('opening_hours', {}))
        
        return RestaurantRecommendation(
            restaurant_id=str(restaurant['id']),
            name=restaurant['name'],
            cuisine_type=restaurant['cuisine_type'],
            rating=float(restaurant['rating']),
            review_count=restaurant['review_count'],
            distance=int(distance),
            price_range=restaurant['price_range'] or 2,
            images=eval(restaurant.get('images', '[]')),
            address=restaurant['address'],
            score=score,
            reasons=reasons,
            special_offer=special_offer,
            estimated_wait_time=None,
            is_open=is_open,
            features=eval(restaurant.get('features', '{}')),
            opening_hours=eval(restaurant.get('opening_hours', '{}'))
        )
    
    async def _generate_reasons(
        self,
        restaurant: Dict[str, Any],
        score: float,
        request: RecommendationRequest
    ) -> List[str]:
        """Generate human-readable reasons for recommendation"""
        reasons = []
        
        if restaurant['rating'] >= 4.5:
            reasons.append("Высокий рейтинг")
        
        distance = self._calculate_distance(restaurant['coordinates'], request.location)
        if distance <= 500:
            reasons.append("Очень близко")
        elif distance <= 1000:
            reasons.append("Рядом")
        
        if request.preferences.preferred_cuisines:
            if restaurant['cuisine_type'] in [c.value for c in request.preferences.preferred_cuisines]:
                reasons.append("Любимая кухня")
        
        if restaurant['review_count'] > 100:
            reasons.append("Популярное место")
        
        # Check for special offers
        special_offer = await self._get_special_offer(restaurant['id'])
        if special_offer:
            reasons.append("Специальное предложение")
        
        return reasons[:3]  # Limit to 3 reasons
    
    async def _get_special_offer(self, restaurant_id: str) -> Optional[SpecialOffer]:
        """Get active special offers for restaurant"""
        query = """
            SELECT id, name, description, discount_type, discount_value, ends_at
            FROM campaigns
            WHERE restaurant_id = $1 AND status = 'active'
            AND (starts_at IS NULL OR starts_at <= datetime('now'))
            AND (ends_at IS NULL OR ends_at >= datetime('now'))
            ORDER BY discount_value DESC
            LIMIT 1
        """
        
        result = await self.db.fetch_one(query, [restaurant_id])
        if result:
            return SpecialOffer(
                id=str(result['id']),
                title=result['name'],
                description=result['description'],
                discount_type=result['discount_type'],
                discount_value=float(result['discount_value']),
                valid_until=result.get('ends_at')
            )
        return None
    
    def _is_restaurant_open(self, opening_hours: Dict[str, Any]) -> bool:
        """Check if restaurant is currently open"""
        if not opening_hours:
            return True  # Assume open if no hours specified
        
        # Simplified logic - in production, implement proper time checking
        current_hour = datetime.now().hour
        return 9 <= current_hour <= 23  # Assume most restaurants open 9-23
    
    def _get_applied_filters(self, request: RecommendationRequest) -> Dict[str, Any]:
        """Get summary of applied filters"""
        return {
            "budget_range": [request.preferences.budget_min, request.preferences.budget_max],
            "max_distance": request.preferences.max_distance,
            "cuisines": [c.value for c in request.preferences.preferred_cuisines] if request.preferences.preferred_cuisines else [],
            "people_count": request.preferences.people_count,
            "time_slot": request.time_slot.value if request.time_slot else None
        }
    
    async def track_action(
        self,
        user_id: str,
        restaurant_id: str,
        action_type: str,
        metadata: Dict[str, Any]
    ):
        """Track user action for learning preferences"""
        query = """
            INSERT INTO user_actions (user_id, restaurant_id, action_type, metadata, created_at)
            VALUES ($1, $2, $3, $4, datetime('now'))
        """
        
        await self.db.execute(query, [user_id, restaurant_id, action_type, metadata])
        
        # Update user preferences based on action
        await self._update_user_learning(user_id, restaurant_id, action_type)
    
    async def _update_user_learning(self, user_id: str, restaurant_id: str, action_type: str):
        """Update user preferences based on actions"""
        # Get restaurant cuisine
        restaurant = await self.db.fetch_one(
            "SELECT cuisine_type FROM restaurants WHERE id = $1",
            [restaurant_id]
        )
        
        if not restaurant:
            return
        
        cuisine = restaurant['cuisine_type']
        
        # Update cuisine preferences based on action
        current_prefs = await self.get_user_preferences(user_id)
        
        if action_type == 'swipe_right' or action_type == 'favorite':
            # Positive signal - increase cuisine preference
            current_score = current_prefs.cuisine_preferences.get(cuisine, 0.5)
            new_score = min(1.0, current_score + 0.1)
            current_prefs.cuisine_preferences[cuisine] = new_score
        elif action_type == 'swipe_left':
            # Negative signal - decrease cuisine preference
            current_score = current_prefs.cuisine_preferences.get(cuisine, 0.5)
            new_score = max(0.0, current_score - 0.05)
            current_prefs.cuisine_preferences[cuisine] = new_score
        
        # Save updated preferences
        await self.update_user_preferences(user_id, current_prefs)
    
    async def get_user_preferences(self, user_id: str) -> UserBehaviorProfile:
        """Get user behavior profile and preferences"""
        # Try to get from cache first
        # For now, return default profile
        return UserBehaviorProfile(
            user_id=user_id,
            cuisine_preferences={},
            price_sensitivity=0.5,
            distance_tolerance=2000,
            avg_rating_threshold=4.0,
            favorite_time_slots=[],
            swipe_patterns={}
        )
    
    async def update_user_preferences(self, user_id: str, preferences: UserBehaviorProfile):
        """Update user preferences in database"""
        # In a real implementation, save to database
        # For now, this is a placeholder
        pass
    
    async def get_analytics(self, start_date: Optional[str], end_date: Optional[str]) -> Dict[str, Any]:
        """Get recommendation engine analytics"""
        # Placeholder for analytics
        return {
            "total_requests": 0,
            "total_recommendations": 0,
            "avg_score": 0.0,
            "top_cuisines": {},
            "conversion_rate": 0.0,
            "cache_hit_rate": 0.0
        }