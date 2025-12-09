import { RestaurantStatus, UserRole } from '../../common/enums/user-role.enum';
export declare class UpdateRestaurantStatusDto {
    status: RestaurantStatus;
    comment?: string;
}
export declare class PlatformAnalyticsDto {
    period_start: Date;
    period_end: Date;
    total_users: number;
    total_restaurants: number;
    total_transactions: number;
    total_revenue: number;
    new_users_period: number;
    new_restaurants_period: number;
    active_users_period: number;
    top_restaurants: any[];
    top_cuisines: any[];
    conversion_metrics: {
        view_to_swipe_rate: number;
        swipe_to_booking_rate: number;
        overall_conversion_rate: number;
    };
}
export declare class UserSummaryDto {
    id: string;
    telegram_id?: number;
    email?: string;
    first_name: string;
    last_name?: string;
    username?: string;
    role: string;
    is_active: boolean;
    created_at: Date;
    last_active_at?: Date;
}
export declare class UserManagementDto {
    users: UserSummaryDto[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}
export declare class RestaurantModerationSummaryDto {
    id: string;
    name: string;
    description: string;
    cuisine_type: string;
    address: string;
    phone: string;
    email: string;
    status: RestaurantStatus;
    rating: number;
    review_count: number;
    images: string[];
    owner?: {
        id: string;
        name: string;
        email: string;
    };
    created_at: Date;
}
export declare class RestaurantModerationDto {
    restaurants: RestaurantModerationSummaryDto[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}
export declare class FinancialSummaryDto {
    total_transactions: number;
    gross_revenue: number;
    net_revenue: number;
    total_discounts: number;
    avg_order_value: number;
    platform_commission: number;
}
export declare class UserActivityReportDto {
    period_start: Date;
    period_end: Date;
    activity_data: Array<{
        action_type: string;
        date: string;
        count: number;
    }>;
}
export declare class CreateUserDto {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role: UserRole;
    is_active: boolean;
}
export declare class UpdateUserDto {
    email?: string;
    first_name?: string;
    last_name?: string;
    role?: UserRole;
    is_active?: boolean;
}
