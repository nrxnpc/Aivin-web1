export declare class LocationDto {
    lat: number;
    lon: number;
}
export declare class GetInvitesDto {
    location?: LocationDto;
    budget_min?: number;
    budget_max?: number;
    cuisines?: string[];
    max_distance?: number;
    people_count?: number;
    time_slot?: string;
    limit?: number;
}
export declare class SwipeActionDto {
    restaurant_id: string;
    direction: 'left' | 'right';
    session_id?: string;
    metadata?: Record<string, any>;
}
export declare class RestaurantSummaryDto {
    id: string;
    name: string;
    cuisine_type: string;
    rating: number;
    review_count: number;
    price_range: number;
    address: string;
    images: string[];
    features: Record<string, any>;
}
export declare class UserStatsDto {
    total_visits: number;
    favorite_places: number;
    total_savings: number;
    swipe_stats: {
        swipe_left: number;
        swipe_right: number;
        favorites: number;
    };
}
export declare class VisitHistoryDto {
    id: string;
    restaurant: RestaurantSummaryDto;
    amount: number;
    discount_amount: number;
    currency: string;
    visit_date: Date;
    items: any[];
}
export declare class InviteResponseDto {
    user_id: string;
    request_id: string;
    invites: RestaurantInviteDto[];
    total_count: number;
    filters_applied: Record<string, any>;
    generated_at: Date;
}
export declare class RestaurantInviteDto {
    restaurant_id: string;
    name: string;
    cuisine_type: string;
    rating: number;
    review_count: number;
    distance: number;
    price_range: number;
    images: string[];
    address: string;
    coordinates?: string;
    score: number;
    reasons: string[];
    special_offer?: {
        id: string;
        title: string;
        description: string;
        discount_type: string;
        discount_value: number;
        valid_until?: Date;
    };
    is_open: boolean;
    features: Record<string, any>;
}
