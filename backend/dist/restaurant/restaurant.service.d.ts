import { Repository } from 'typeorm';
import { Restaurant } from '../database/entities/restaurant.entity';
import { MenuItem } from '../database/entities/menu-item.entity';
import { Campaign } from '../database/entities/campaign.entity';
import { UserAction } from '../database/entities/user-action.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { User } from '../database/entities/user.entity';
import { RestaurantAdmin } from '../database/entities/restaurant-admin.entity';
import { CreateMenuItemDto, UpdateMenuItemDto, CreateCampaignDto, UpdateCampaignDto, RestaurantAnalyticsDto, DashboardStatsDto, IikoSettingsDto } from './dto/restaurant.dto';
import { IikoService } from './iiko.service';
export declare class RestaurantService {
    private restaurantRepository;
    private menuItemRepository;
    private campaignRepository;
    private userActionRepository;
    private transactionRepository;
    private userRepository;
    private restaurantAdminRepository;
    private iikoService;
    constructor(restaurantRepository: Repository<Restaurant>, menuItemRepository: Repository<MenuItem>, campaignRepository: Repository<Campaign>, userActionRepository: Repository<UserAction>, transactionRepository: Repository<Transaction>, userRepository: Repository<User>, restaurantAdminRepository: Repository<RestaurantAdmin>, iikoService: IikoService);
    getDashboardStats(userId: string, restaurantId?: string): Promise<DashboardStatsDto>;
    getAnalytics(userId: string, restaurantId: string, days?: number): Promise<RestaurantAnalyticsDto>;
    getMenuItems(userId: string, restaurantId: string): Promise<MenuItem[]>;
    createMenuItem(userId: string, restaurantId: string, createDto: CreateMenuItemDto): Promise<MenuItem>;
    updateMenuItem(userId: string, menuItemId: string, updateDto: UpdateMenuItemDto): Promise<MenuItem>;
    deleteMenuItem(userId: string, menuItemId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getCampaigns(userId: string, restaurantId: string): Promise<Campaign[]>;
    createCampaign(userId: string, restaurantId: string, createDto: CreateCampaignDto): Promise<Campaign>;
    updateCampaign(userId: string, campaignId: string, updateDto: UpdateCampaignDto): Promise<Campaign>;
    deleteCampaign(userId: string, campaignId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getIikoSettings(userId: string, restaurantId: string): Promise<{
        iiko_enabled: boolean;
        iiko_api_key: string;
        iiko_organization_id: string;
        iiko_terminal_id: string;
        iiko_last_sync: Date;
        iiko_sync_status: string;
    }>;
    updateIikoSettings(userId: string, restaurantId: string, updateDto: IikoSettingsDto): Promise<{
        iiko_enabled: boolean;
        iiko_api_key: string;
        iiko_organization_id: string;
        iiko_terminal_id: string;
        iiko_last_sync: Date;
        iiko_sync_status: string;
    }>;
    syncIikoMenu(userId: string, restaurantId: string): Promise<{
        status: string;
        message: string;
        items_synced: number;
        last_sync: Date;
    } | {
        status: string;
        message: any;
        items_synced?: undefined;
        last_sync?: undefined;
    }>;
    testIikoConnection(userId: string, restaurantId: string): Promise<{
        status: string;
        message: string;
    }>;
    updateRestaurantSettings(userId: string, restaurantId: string, updateDto: any): Promise<Restaurant>;
    addRestaurantAdmin(userId: string, restaurantId: string, addDto: any): Promise<RestaurantAdmin>;
    removeRestaurantAdmin(userId: string, restaurantId: string, removeDto: any): Promise<{
        success: boolean;
        message: string;
    }>;
    getRestaurantAdmins(userId: string, restaurantId: string): Promise<RestaurantAdmin[]>;
    private getUserRestaurants;
    private verifyRestaurantOwnership;
    private getRestaurantActionCount;
    private getRestaurantTransactionCount;
    private getRestaurantRevenue;
    private getConversionRate;
    private getDailyAnalytics;
    private getHourlyAnalytics;
    private getTopMenuItems;
    private getCampaignPerformance;
    private getUserDemographics;
    private verifyRestaurantAccess;
}
