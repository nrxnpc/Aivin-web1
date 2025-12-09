from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class CuisineType(str, Enum):
    RUSSIAN = "russian"
    ITALIAN = "italian"
    ASIAN = "asian"
    EUROPEAN = "european"
    AMERICAN = "american"
    MEXICAN = "mexican"
    INDIAN = "indian"
    JAPANESE = "japanese"
    CHINESE = "chinese"
    MEDITERRANEAN = "mediterranean"
    FRENCH = "french"
    GEORGIAN = "georgian"
    THAI = "thai"
    KOREAN = "korean"

class TimeSlot(str, Enum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    DINNER = "dinner"
    LATE_NIGHT = "late_night"

class UserLocation(BaseModel):
    lat: float = Field(..., description="Latitude")
    lon: float = Field(..., description="Longitude")

class UserPreferences(BaseModel):
    budget_min: Optional[int] = Field(500, description="Minimum budget in rubles")
    budget_max: Optional[int] = Field(5000, description="Maximum budget in rubles")
    preferred_cuisines: Optional[List[CuisineType]] = Field([], description="Preferred cuisine types")
    max_distance: Optional[int] = Field(2000, description="Maximum distance in meters")
    people_count: Optional[int] = Field(1, description="Number of people")
    dietary_restrictions: Optional[List[str]] = Field([], description="Dietary restrictions")
    favorite_restaurants: Optional[List[str]] = Field([], description="Favorite restaurant IDs")

class RecommendationRequest(BaseModel):
    user_id: str = Field(..., description="User ID")
    location: UserLocation = Field(..., description="User current location")
    preferences: UserPreferences = Field(..., description="User preferences")
    time_slot: Optional[TimeSlot] = Field(None, description="Time of visit")
    context: Optional[Dict[str, Any]] = Field({}, description="Additional context")
    limit: Optional[int] = Field(10, description="Number of recommendations to return")

class SpecialOffer(BaseModel):
    id: str
    title: str
    description: str
    discount_type: str  # "percentage", "fixed_amount", "combo_deal"
    discount_value: float
    original_price: Optional[float] = None
    discounted_price: Optional[float] = None
    valid_until: Optional[datetime] = None

class RestaurantRecommendation(BaseModel):
    restaurant_id: str = Field(..., description="Restaurant ID")
    name: str = Field(..., description="Restaurant name")
    cuisine_type: CuisineType = Field(..., description="Cuisine type")
    rating: float = Field(..., description="Restaurant rating")
    review_count: int = Field(..., description="Number of reviews")
    distance: int = Field(..., description="Distance in meters")
    price_range: int = Field(..., description="Price range (1-4)")
    images: List[str] = Field([], description="Restaurant images")
    address: str = Field(..., description="Restaurant address")
    
    # Recommendation specific
    score: float = Field(..., description="Recommendation score (0-1)")
    reasons: List[str] = Field([], description="Reasons for recommendation")
    special_offer: Optional[SpecialOffer] = None
    estimated_wait_time: Optional[int] = Field(None, description="Estimated wait time in minutes")
    is_open: bool = Field(True, description="Is restaurant currently open")
    
    # Features
    features: Dict[str, Any] = Field({}, description="Restaurant features")
    opening_hours: Dict[str, Any] = Field({}, description="Opening hours")

class RecommendationResponse(BaseModel):
    user_id: str
    request_id: str = Field(..., description="Unique request ID for tracking")
    invites: List[RestaurantRecommendation] = Field(..., description="List of recommendations")
    total_count: int = Field(..., description="Total number of available restaurants")
    filters_applied: Dict[str, Any] = Field({}, description="Applied filters summary")
    generated_at: datetime = Field(default_factory=datetime.now)
    cache_ttl: int = Field(300, description="Cache time-to-live in seconds")

class UserActionEvent(BaseModel):
    user_id: str
    restaurant_id: str
    action_type: str  # "view", "swipe_left", "swipe_right", "favorite", etc.
    timestamp: datetime = Field(default_factory=datetime.now)
    session_id: Optional[str] = None
    metadata: Dict[str, Any] = Field({}, description="Additional action metadata")

class UserBehaviorProfile(BaseModel):
    user_id: str
    cuisine_preferences: Dict[str, float] = Field({}, description="Cuisine preference scores")
    price_sensitivity: float = Field(0.5, description="Price sensitivity (0-1)")
    distance_tolerance: int = Field(2000, description="Maximum preferred distance")
    avg_rating_threshold: float = Field(4.0, description="Minimum rating preference")
    favorite_time_slots: List[TimeSlot] = Field([], description="Preferred time slots")
    swipe_patterns: Dict[str, int] = Field({}, description="Swipe behavior statistics")
    last_updated: datetime = Field(default_factory=datetime.now)

class RecommendationAnalytics(BaseModel):
    total_requests: int
    total_recommendations: int
    avg_score: float
    top_cuisines: Dict[str, int]
    conversion_rate: float
    cache_hit_rate: float
    period_start: datetime
    period_end: datetime

# Chat and Conversation Models
class ChatMessage(BaseModel):
    message_id: str = Field(..., description="Unique message ID")
    user_id: str = Field(..., description="User ID")
    message_type: str = Field(..., description="Message type: user, assistant, system")
    content: str = Field(..., description="Message content")
    timestamp: datetime = Field(default_factory=datetime.now, description="Timestamp")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional metadata")

class ChatConversation(BaseModel):
    conversation_id: str = Field(..., description="Unique conversation ID")
    user_id: str = Field(..., description="User ID")
    messages: List[ChatMessage] = Field(default_factory=list, description="List of messages")
    created_at: datetime = Field(default_factory=datetime.now, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.now, description="Last update timestamp")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Conversation metadata")

class ChatRequest(BaseModel):
    conversation_id: Optional[str] = Field(None, description="Existing conversation ID")
    user_id: str = Field(..., description="User ID")
    message: str = Field(..., description="User message")
    context: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional context")

class ChatResponse(BaseModel):
    conversation_id: str = Field(..., description="Conversation ID")
    message_id: str = Field(..., description="Message ID")
    response: str = Field(..., description="Assistant response")
    timestamp: datetime = Field(default_factory=datetime.now, description="Response timestamp")