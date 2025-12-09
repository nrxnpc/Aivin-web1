import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Restaurant } from '../database/entities/restaurant.entity';
import { UserAction } from '../database/entities/user-action.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { Campaign } from '../database/entities/campaign.entity';
import { RestaurantAdmin } from '../database/entities/restaurant-admin.entity';
import { UserRole, RestaurantStatus } from '../common/enums/user-role.enum';
import { PlatformAnalyticsDto, UserManagementDto, RestaurantModerationDto, UpdateRestaurantStatusDto, CreateUserDto, UpdateUserDto } from './dto/admin.dto';
export declare class AdminService {
    private userRepository;
    private restaurantRepository;
    private userActionRepository;
    private transactionRepository;
    private campaignRepository;
    private restaurantAdminRepository;
    constructor(userRepository: Repository<User>, restaurantRepository: Repository<Restaurant>, userActionRepository: Repository<UserAction>, transactionRepository: Repository<Transaction>, campaignRepository: Repository<Campaign>, restaurantAdminRepository: Repository<RestaurantAdmin>);
    createSuperAdmin(createSuperAdminDto: {
        email: string;
        password: string;
        first_name: string;
        last_name: string;
    }): Promise<User>;
    getPlatformAnalytics(days?: number): Promise<PlatformAnalyticsDto>;
    getUsers(page?: number, limit?: number, role?: UserRole, search?: string): Promise<UserManagementDto>;
    getRestaurantsForModeration(page?: number, limit?: number, status?: RestaurantStatus): Promise<RestaurantModerationDto>;
    getRestaurantDetails(restaurantId: string): Promise<any>;
    updateRestaurantStatus(restaurantId: string, updateDto: UpdateRestaurantStatusDto, adminId: string): Promise<{
        success: boolean;
        message: string;
        restaurant_id: string;
        new_status: RestaurantStatus;
    }>;
    updateUserStatus(userId: string, isActive: boolean, adminId: string): Promise<{
        success: boolean;
        message: string;
        user_id: string;
        is_active: boolean;
    }>;
    getFinancialSummary(startDate?: Date, endDate?: Date): Promise<{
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
    createUser(createUserDto: CreateUserDto): Promise<User>;
    updateUser(userId: string, updateUserDto: UpdateUserDto): Promise<User>;
    updateUserPassword(userId: string, newPassword: string): Promise<void>;
    private getTotalRevenue;
    private getNewUsers;
    private getNewRestaurants;
    private getActiveUsers;
    private getTopRestaurants;
    private getTopCuisines;
    private getConversionMetrics;
}
