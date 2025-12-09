import { UserService } from './user.service';
import { GetInvitesDto, SwipeActionDto, UserStatsDto, RestaurantSummaryDto } from './dto/user.dto';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    getInvites(req: any, limit?: string, filters?: Omit<GetInvitesDto, 'limit'>): Promise<any>;
    recordSwipe(req: any, swipeData: SwipeActionDto): Promise<{
        success: boolean;
        message: string;
    }>;
    getFavorites(req: any): Promise<RestaurantSummaryDto[]>;
    addToFavorites(req: any, restaurantId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    removeFromFavorites(req: any, restaurantId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getVisitHistory(req: any): Promise<{
        id: string;
        restaurant: RestaurantSummaryDto;
        amount: number;
        discount_amount: number;
        currency: string;
        visit_date: Date;
        items: any[];
    }[]>;
    getUserStats(req: any): Promise<UserStatsDto>;
    getRestaurantDetails(req: any, restaurantId: string): Promise<{
        is_favorite: boolean;
        menu_items: import("../database/entities/menu-item.entity").MenuItem[];
        active_campaigns: import("../database/entities/campaign.entity").Campaign[];
        id: string;
        name: string;
        description: string;
        cuisine_type: import("../common/enums/user-role.enum").CuisineType;
        address: string;
        coordinates: string;
        phone: string;
        email: string;
        website: string;
        instagram: string;
        telegram: string;
        status: import("../common/enums/user-role.enum").RestaurantStatus;
        rating: number;
        review_count: number;
        price_range: number;
        features: Record<string, any>;
        opening_hours: Record<string, any>;
        images: string[];
        verified_at: Date;
        iiko_enabled: boolean;
        iiko_api_key: string;
        iiko_organization_id: string;
        iiko_terminal_id: string;
        iiko_last_sync: Date;
        iiko_sync_status: string;
        created_at: Date;
        updated_at: Date;
        owner: import("../database/entities/user.entity").User;
        verified_by: import("../database/entities/user.entity").User;
        campaigns: import("../database/entities/campaign.entity").Campaign[];
        actions: import("../database/entities/user-action.entity").UserAction[];
        transactions: import("../database/entities/transaction.entity").Transaction[];
        reviews: import("../database/entities/review.entity").Review[];
        restaurant_admins: import("../database/entities/restaurant-admin.entity").RestaurantAdmin[];
    }>;
    recordView(req: any, restaurantId: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
