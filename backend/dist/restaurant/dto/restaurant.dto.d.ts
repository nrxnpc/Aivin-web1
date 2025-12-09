export declare class CreateMenuItemDto {
    name: string;
    description?: string;
    price: number;
    original_price?: number;
    ingredients?: string[];
    allergens?: string[];
    images?: string[];
    is_available?: boolean;
    is_featured?: boolean;
    preparation_time?: number;
    sort_order?: number;
}
export declare class UpdateMenuItemDto {
    name?: string;
    description?: string;
    price?: number;
    original_price?: number;
    ingredients?: string[];
    allergens?: string[];
    images?: string[];
    is_available?: boolean;
    is_featured?: boolean;
    preparation_time?: number;
    sort_order?: number;
}
export declare class CreateCampaignDto {
    name: string;
    description?: string;
    discount_type: string;
    discount_value: number;
    min_order_amount?: number;
    max_discount_amount?: number;
    menu_items?: string[];
    starts_at?: string;
    ends_at?: string;
    usage_limit?: number;
}
export declare class UpdateCampaignDto {
    name?: string;
    description?: string;
    discount_type?: string;
    discount_value?: number;
    status?: string;
    starts_at?: string;
    ends_at?: string;
    usage_limit?: number;
}
export declare class DashboardStatsDto {
    restaurant_id: string;
    restaurant_name: string;
    total_views: number;
    weekly_views: number;
    total_swipes: number;
    weekly_swipes: number;
    total_bookings: number;
    weekly_bookings: number;
    total_revenue: number;
    weekly_revenue: number;
    conversion_rate: number;
    rating: number;
    review_count: number;
}
export declare class RestaurantAnalyticsDto {
    restaurant_id: string;
    period_start: Date;
    period_end: Date;
    daily_views: any[];
    hourly_distribution: Record<string, number>;
    top_menu_items: any[];
    campaign_performance: any[];
    user_demographics: Record<string, any>;
}
export declare class IikoSettingsDto {
    iiko_enabled?: boolean;
    iiko_api_key?: string;
    iiko_organization_id?: string;
    iiko_terminal_id?: string;
}
export declare class IikoSyncResponseDto {
    status: string;
    message: string;
    items_synced?: number;
    last_sync?: Date;
}
export declare class UpdateRestaurantSettingsDto {
    name?: string;
    address?: string;
    coordinates?: string;
    images?: string[];
    cuisine_type?: string;
    phone?: string;
    email?: string;
}
export declare class AddRestaurantAdminDto {
    user_id: string;
    permissions?: string[];
}
export declare class RemoveRestaurantAdminDto {
    restaurant_admin_id: string;
}
