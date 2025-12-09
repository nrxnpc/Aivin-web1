import { AdminService } from './admin.service';
import { UserRole, RestaurantStatus } from '../common/enums/user-role.enum';
import { PlatformAnalyticsDto, UserManagementDto, RestaurantModerationDto, UpdateRestaurantStatusDto, CreateUserDto, UpdateUserDto } from './dto/admin.dto';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    createSuperAdmin(createSuperAdminDto: any): Promise<import("../database/entities/user.entity").User>;
    getPlatformAnalytics(days?: number): Promise<PlatformAnalyticsDto>;
    getUsers(page?: string, limit?: string, role?: UserRole, search?: string): Promise<UserManagementDto>;
    updateUserStatus(req: any, userId: string, isActive: boolean): Promise<{
        success: boolean;
        message: string;
        user_id: string;
        is_active: boolean;
    }>;
    createUser(createUserDto: CreateUserDto): Promise<import("../database/entities/user.entity").User>;
    updateUser(userId: string, updateUserDto: UpdateUserDto): Promise<import("../database/entities/user.entity").User>;
    updateUserPassword(userId: string, password: string): Promise<{
        message: string;
    }>;
    getRestaurantsForModeration(page?: string, limit?: string, status?: RestaurantStatus): Promise<RestaurantModerationDto>;
    updateRestaurantStatus(req: any, restaurantId: string, updateDto: UpdateRestaurantStatusDto): Promise<{
        success: boolean;
        message: string;
        restaurant_id: string;
        new_status: RestaurantStatus;
    }>;
    getFinancialSummary(startDate?: string, endDate?: string): Promise<{
        total_transactions: number;
        gross_revenue: number;
        net_revenue: number;
        total_discounts: number;
        avg_order_value: number;
        platform_commission: number;
    }>;
    getUserActivityReport(days?: number): Promise<{
        period_start: Date;
        period_end: Date;
        activity_data: any[];
    }>;
    getRestaurantDetails(restaurantId: string): Promise<any>;
    getDashboard(): Promise<{
        analytics: {
            total_users: number;
            total_restaurants: number;
            weekly_new_users: number;
            weekly_revenue: number;
        };
        pending_moderation: number;
        recent_activity: any[];
    }>;
}
