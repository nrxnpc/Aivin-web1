import { RestaurantService } from './restaurant.service';
import { CreateMenuItemDto, UpdateMenuItemDto, CreateCampaignDto, UpdateCampaignDto, DashboardStatsDto, RestaurantAnalyticsDto, IikoSettingsDto, UpdateRestaurantSettingsDto, AddRestaurantAdminDto, RemoveRestaurantAdminDto } from './dto/restaurant.dto';
export declare class RestaurantController {
    private readonly restaurantService;
    constructor(restaurantService: RestaurantService);
    getDashboard(req: any, restaurantId?: string): Promise<DashboardStatsDto>;
    getAnalytics(req: any, restaurantId: string, days?: number): Promise<RestaurantAnalyticsDto>;
    getMenuItems(req: any, restaurantId: string): Promise<import("../database/entities/menu-item.entity").MenuItem[]>;
    createMenuItem(req: any, restaurantId: string, createDto: CreateMenuItemDto): Promise<import("../database/entities/menu-item.entity").MenuItem>;
    updateMenuItem(req: any, itemId: string, updateDto: UpdateMenuItemDto): Promise<import("../database/entities/menu-item.entity").MenuItem>;
    deleteMenuItem(req: any, itemId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getCampaigns(req: any, restaurantId: string): Promise<import("../database/entities/campaign.entity").Campaign[]>;
    createCampaign(req: any, restaurantId: string, createDto: CreateCampaignDto): Promise<import("../database/entities/campaign.entity").Campaign>;
    updateCampaign(req: any, campaignId: string, updateDto: UpdateCampaignDto): Promise<import("../database/entities/campaign.entity").Campaign>;
    deleteCampaign(req: any, campaignId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    getIikoSettings(req: any, restaurantId: string): Promise<{
        iiko_enabled: boolean;
        iiko_api_key: string;
        iiko_organization_id: string;
        iiko_terminal_id: string;
        iiko_last_sync: Date;
        iiko_sync_status: string;
    }>;
    updateIikoSettings(req: any, restaurantId: string, updateDto: IikoSettingsDto): Promise<{
        iiko_enabled: boolean;
        iiko_api_key: string;
        iiko_organization_id: string;
        iiko_terminal_id: string;
        iiko_last_sync: Date;
        iiko_sync_status: string;
    }>;
    syncIikoMenu(req: any, restaurantId: string): Promise<{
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
    updateRestaurantSettings(req: any, restaurantId: string, updateDto: UpdateRestaurantSettingsDto): Promise<import("../database/entities/restaurant.entity").Restaurant>;
    getRestaurantAdmins(req: any, restaurantId: string): Promise<import("../database/entities/restaurant-admin.entity").RestaurantAdmin[]>;
    addRestaurantAdmin(req: any, restaurantId: string, addDto: AddRestaurantAdminDto): Promise<import("../database/entities/restaurant-admin.entity").RestaurantAdmin>;
    removeRestaurantAdmin(req: any, restaurantId: string, removeDto: RemoveRestaurantAdminDto): Promise<{
        success: boolean;
        message: string;
    }>;
    testIikoConnection(req: any, restaurantId: string): Promise<{
        status: string;
        message: string;
    }>;
}
