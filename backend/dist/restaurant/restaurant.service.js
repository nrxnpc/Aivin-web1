"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RestaurantService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const restaurant_entity_1 = require("../database/entities/restaurant.entity");
const menu_item_entity_1 = require("../database/entities/menu-item.entity");
const campaign_entity_1 = require("../database/entities/campaign.entity");
const user_action_entity_1 = require("../database/entities/user-action.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const user_entity_1 = require("../database/entities/user.entity");
const restaurant_admin_entity_1 = require("../database/entities/restaurant-admin.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const iiko_service_1 = require("./iiko.service");
let RestaurantService = class RestaurantService {
    constructor(restaurantRepository, menuItemRepository, campaignRepository, userActionRepository, transactionRepository, userRepository, restaurantAdminRepository, iikoService) {
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.campaignRepository = campaignRepository;
        this.userActionRepository = userActionRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.restaurantAdminRepository = restaurantAdminRepository;
        this.iikoService = iikoService;
    }
    async getDashboardStats(userId, restaurantId) {
        const restaurants = await this.getUserRestaurants(userId);
        if (restaurants.length === 0) {
            throw new common_1.NotFoundException('No restaurants found for this user');
        }
        const targetRestaurant = restaurantId
            ? restaurants.find(r => r.id === restaurantId)
            : restaurants[0];
        if (!targetRestaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        const today = new Date();
        const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
        const endOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 6));
        const [totalViews, weeklyViews, totalSwipes, weeklySwipes, totalBookings, weeklyBookings, totalRevenue, weeklyRevenue, conversionRate,] = await Promise.all([
            this.getRestaurantActionCount(targetRestaurant.id, 'view'),
            this.getRestaurantActionCount(targetRestaurant.id, 'view', startOfWeek, endOfWeek),
            this.getRestaurantActionCount(targetRestaurant.id, 'swipe_right'),
            this.getRestaurantActionCount(targetRestaurant.id, 'swipe_right', startOfWeek, endOfWeek),
            this.getRestaurantTransactionCount(targetRestaurant.id),
            this.getRestaurantTransactionCount(targetRestaurant.id, startOfWeek, endOfWeek),
            this.getRestaurantRevenue(targetRestaurant.id),
            this.getRestaurantRevenue(targetRestaurant.id, startOfWeek, endOfWeek),
            this.getConversionRate(targetRestaurant.id),
        ]);
        return {
            restaurant_id: targetRestaurant.id,
            restaurant_name: targetRestaurant.name,
            total_views: totalViews,
            weekly_views: weeklyViews,
            total_swipes: totalSwipes,
            weekly_swipes: weeklySwipes,
            total_bookings: totalBookings,
            weekly_bookings: weeklyBookings,
            total_revenue: totalRevenue,
            weekly_revenue: weeklyRevenue,
            conversion_rate: conversionRate,
            rating: targetRestaurant.rating,
            review_count: targetRestaurant.review_count,
        };
    }
    async getAnalytics(userId, restaurantId, days = 30) {
        await this.verifyRestaurantOwnership(userId, restaurantId);
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));
        const [dailyViews, hourlyData, topMenuItems, campaignPerformance, userDemographics] = await Promise.all([
            this.getDailyAnalytics(restaurantId, startDate, endDate),
            this.getHourlyAnalytics(restaurantId),
            this.getTopMenuItems(restaurantId),
            this.getCampaignPerformance(restaurantId),
            this.getUserDemographics(restaurantId)
        ]);
        return {
            restaurant_id: restaurantId,
            period_start: startDate,
            period_end: endDate,
            daily_views: dailyViews,
            hourly_distribution: hourlyData,
            top_menu_items: topMenuItems,
            campaign_performance: campaignPerformance,
            user_demographics: userDemographics,
        };
    }
    async getMenuItems(userId, restaurantId) {
        await this.verifyRestaurantOwnership(userId, restaurantId);
        return this.menuItemRepository.find({
            where: { restaurant: { id: restaurantId } },
            order: { sort_order: 'ASC', created_at: 'DESC' },
        });
    }
    async createMenuItem(userId, restaurantId, createDto) {
        await this.verifyRestaurantOwnership(userId, restaurantId);
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        const menuItem = this.menuItemRepository.create({
            ...createDto,
            restaurant,
        });
        return this.menuItemRepository.save(menuItem);
    }
    async updateMenuItem(userId, menuItemId, updateDto) {
        const menuItem = await this.menuItemRepository.findOne({
            where: { id: menuItemId },
            relations: ['restaurant'],
        });
        if (!menuItem) {
            throw new common_1.NotFoundException('Menu item not found');
        }
        await this.verifyRestaurantOwnership(userId, menuItem.restaurant.id);
        Object.assign(menuItem, updateDto);
        return this.menuItemRepository.save(menuItem);
    }
    async deleteMenuItem(userId, menuItemId) {
        const menuItem = await this.menuItemRepository.findOne({
            where: { id: menuItemId },
            relations: ['restaurant'],
        });
        if (!menuItem) {
            throw new common_1.NotFoundException('Menu item not found');
        }
        await this.verifyRestaurantOwnership(userId, menuItem.restaurant.id);
        await this.menuItemRepository.remove(menuItem);
        return { success: true, message: 'Menu item deleted' };
    }
    async getCampaigns(userId, restaurantId) {
        await this.verifyRestaurantOwnership(userId, restaurantId);
        return this.campaignRepository.find({
            where: { restaurant: { id: restaurantId } },
            order: { created_at: 'DESC' },
        });
    }
    async createCampaign(userId, restaurantId, createDto) {
        await this.verifyRestaurantOwnership(userId, restaurantId);
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        const campaign = this.campaignRepository.create({
            ...createDto,
            restaurant,
            created_by: user,
            status: user_role_enum_1.CampaignStatus.DRAFT,
        });
        return this.campaignRepository.save(campaign);
    }
    async updateCampaign(userId, campaignId, updateDto) {
        const campaign = await this.campaignRepository.findOne({
            where: { id: campaignId },
            relations: ['restaurant'],
        });
        if (!campaign) {
            throw new common_1.NotFoundException('Campaign not found');
        }
        await this.verifyRestaurantOwnership(userId, campaign.restaurant.id);
        Object.assign(campaign, updateDto);
        return this.campaignRepository.save(campaign);
    }
    async deleteCampaign(userId, campaignId) {
        const campaign = await this.campaignRepository.findOne({
            where: { id: campaignId },
            relations: ['restaurant'],
        });
        if (!campaign) {
            throw new common_1.NotFoundException('Campaign not found');
        }
        await this.verifyRestaurantOwnership(userId, campaign.restaurant.id);
        await this.campaignRepository.remove(campaign);
        return { success: true, message: 'Campaign deleted' };
    }
    async getIikoSettings(userId, restaurantId) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        return {
            iiko_enabled: restaurant.iiko_enabled,
            iiko_api_key: restaurant.iiko_api_key ? '********' : null,
            iiko_organization_id: restaurant.iiko_organization_id,
            iiko_terminal_id: restaurant.iiko_terminal_id,
            iiko_last_sync: restaurant.iiko_last_sync,
            iiko_sync_status: restaurant.iiko_sync_status,
        };
    }
    async updateIikoSettings(userId, restaurantId, updateDto) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        const updateData = {};
        if (updateDto.iiko_enabled !== undefined)
            updateData.iiko_enabled = updateDto.iiko_enabled;
        if (updateDto.iiko_api_key !== undefined)
            updateData.iiko_api_key = updateDto.iiko_api_key;
        if (updateDto.iiko_organization_id !== undefined)
            updateData.iiko_organization_id = updateDto.iiko_organization_id;
        if (updateDto.iiko_terminal_id !== undefined)
            updateData.iiko_terminal_id = updateDto.iiko_terminal_id;
        await this.restaurantRepository.update(restaurantId, updateData);
        const updatedRestaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        return {
            iiko_enabled: updatedRestaurant.iiko_enabled,
            iiko_api_key: updatedRestaurant.iiko_api_key ? '********' : null,
            iiko_organization_id: updatedRestaurant.iiko_organization_id,
            iiko_terminal_id: updatedRestaurant.iiko_terminal_id,
            iiko_last_sync: updatedRestaurant.iiko_last_sync,
            iiko_sync_status: updatedRestaurant.iiko_sync_status,
        };
    }
    async syncIikoMenu(userId, restaurantId) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        try {
            const result = await this.iikoService.syncMenuItems(restaurantId);
            return {
                status: 'success',
                message: `Successfully synced ${result.itemsSynced} menu items`,
                items_synced: result.itemsSynced,
                last_sync: result.lastSync,
            };
        }
        catch (error) {
            return {
                status: 'error',
                message: error.message,
            };
        }
    }
    async testIikoConnection(userId, restaurantId) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        if (!restaurant.iiko_api_key || !restaurant.iiko_organization_id) {
            return {
                status: 'error',
                message: 'iiko API key and organization ID are required for testing',
            };
        }
        try {
            const isConnected = await this.iikoService.testConnection(restaurant.iiko_api_key, restaurant.iiko_organization_id);
            return {
                status: isConnected ? 'success' : 'error',
                message: isConnected
                    ? 'Successfully connected to iiko API'
                    : 'Failed to connect to iiko API',
            };
        }
        catch (error) {
            return {
                status: 'error',
                message: `Connection test failed: ${error.message}`,
            };
        }
    }
    async updateRestaurantSettings(userId, restaurantId, updateDto) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        console.log('Update restaurant settings request:', { userId, restaurantId, updateDto });
        const updateData = {};
        if (updateDto.name !== undefined)
            updateData.name = updateDto.name;
        if (updateDto.address !== undefined)
            updateData.address = updateDto.address;
        if (updateDto.coordinates !== undefined)
            updateData.coordinates = updateDto.coordinates;
        if (updateDto.images !== undefined)
            updateData.images = updateDto.images;
        if (updateDto.cuisine_type !== undefined)
            updateData.cuisine_type = updateDto.cuisine_type;
        if (updateDto.phone !== undefined)
            updateData.phone = updateDto.phone;
        if (updateDto.email !== undefined)
            updateData.email = updateDto.email;
        console.log('Update data to be applied:', updateData);
        try {
            await this.restaurantRepository.update(restaurantId, updateData);
            const updatedRestaurant = await this.restaurantRepository.findOne({
                where: { id: restaurantId },
            });
            console.log('Updated restaurant:', updatedRestaurant);
            return updatedRestaurant;
        }
        catch (error) {
            console.error('Error updating restaurant:', error);
            throw error;
        }
    }
    async addRestaurantAdmin(userId, restaurantId, addDto) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        const user = await this.userRepository.findOne({
            where: { id: addDto.user_id },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const existingAdmin = await this.restaurantAdminRepository.findOne({
            where: { user_id: addDto.user_id, restaurant_id: restaurantId },
        });
        if (existingAdmin) {
            throw new common_1.BadRequestException('User is already an admin for this restaurant');
        }
        const restaurantAdmin = this.restaurantAdminRepository.create({
            user_id: addDto.user_id,
            restaurant_id: restaurantId,
            permissions: addDto.permissions || {},
        });
        return this.restaurantAdminRepository.save(restaurantAdmin);
    }
    async removeRestaurantAdmin(userId, restaurantId, removeDto) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        const restaurantAdmin = await this.restaurantAdminRepository.findOne({
            where: { id: removeDto.restaurant_admin_id, restaurant_id: restaurantId },
        });
        if (!restaurantAdmin) {
            throw new common_1.NotFoundException('Restaurant admin not found');
        }
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        if (restaurant && restaurant.owner && restaurant.owner.id === restaurantAdmin.user_id) {
            throw new common_1.BadRequestException('Cannot remove restaurant owner');
        }
        await this.restaurantAdminRepository.remove(restaurantAdmin);
        return { success: true, message: 'Restaurant admin removed' };
    }
    async getRestaurantAdmins(userId, restaurantId) {
        await this.verifyRestaurantAccess(userId, restaurantId);
        return this.restaurantAdminRepository.find({
            where: { restaurant_id: restaurantId },
            relations: ['user'],
        });
    }
    async getUserRestaurants(userId) {
        return this.restaurantRepository.find({
            where: { owner: { id: userId } },
        });
    }
    async verifyRestaurantOwnership(userId, restaurantId) {
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId, owner: { id: userId } },
        });
        if (!restaurant) {
            throw new common_1.ForbiddenException('You do not have access to this restaurant');
        }
        return restaurant;
    }
    async getRestaurantActionCount(restaurantId, actionType, startDate, endDate) {
        const query = this.userActionRepository.createQueryBuilder('action')
            .where('action.restaurant_id = :restaurantId', { restaurantId })
            .andWhere('action.action_type = :actionType', { actionType });
        if (startDate && endDate) {
            query.andWhere('action.created_at BETWEEN :startDate AND :endDate', {
                startDate,
                endDate,
            });
        }
        return query.getCount();
    }
    async getRestaurantTransactionCount(restaurantId, startDate, endDate) {
        const query = this.transactionRepository.createQueryBuilder('transaction')
            .where('transaction.restaurant_id = :restaurantId', { restaurantId })
            .andWhere('transaction.status = :status', { status: 'confirmed' });
        if (startDate && endDate) {
            query.andWhere('transaction.confirmed_at BETWEEN :startDate AND :endDate', {
                startDate,
                endDate,
            });
        }
        return query.getCount();
    }
    async getRestaurantRevenue(restaurantId, startDate, endDate) {
        const query = this.transactionRepository.createQueryBuilder('transaction')
            .select('SUM(transaction.final_amount)', 'total')
            .where('transaction.restaurant_id = :restaurantId', { restaurantId })
            .andWhere('transaction.status = :status', { status: 'confirmed' });
        if (startDate && endDate) {
            query.andWhere('transaction.confirmed_at BETWEEN :startDate AND :endDate', {
                startDate,
                endDate,
            });
        }
        const result = await query.getRawOne();
        return parseFloat(result?.total || '0');
    }
    async getConversionRate(restaurantId) {
        const [views, bookings] = await Promise.all([
            this.getRestaurantActionCount(restaurantId, 'view'),
            this.getRestaurantTransactionCount(restaurantId),
        ]);
        return views > 0 ? (bookings / views) * 100 : 0;
    }
    async getDailyAnalytics(restaurantId, startDate, endDate) {
        return [];
    }
    async getHourlyAnalytics(restaurantId) {
        return {};
    }
    async getTopMenuItems(restaurantId) {
        return [];
    }
    async getCampaignPerformance(restaurantId) {
        return [];
    }
    async getUserDemographics(restaurantId) {
        return {};
    }
    async verifyRestaurantAccess(userId, restaurantId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (user && user.role === user_role_enum_1.UserRole.SUPER_ADMIN) {
            const restaurant = await this.restaurantRepository.findOne({
                where: { id: restaurantId },
            });
            if (restaurant) {
                return restaurant;
            }
        }
        const ownedRestaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId, owner: { id: userId } },
        });
        if (ownedRestaurant) {
            return ownedRestaurant;
        }
        const adminRecord = await this.restaurantAdminRepository.findOne({
            where: { user_id: userId, restaurant_id: restaurantId },
        });
        if (adminRecord) {
            const restaurant = await this.restaurantRepository.findOne({
                where: { id: restaurantId },
            });
            if (restaurant) {
                return restaurant;
            }
        }
        throw new common_1.ForbiddenException('You do not have access to this restaurant');
    }
};
exports.RestaurantService = RestaurantService;
exports.RestaurantService = RestaurantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(restaurant_entity_1.Restaurant)),
    __param(1, (0, typeorm_1.InjectRepository)(menu_item_entity_1.MenuItem)),
    __param(2, (0, typeorm_1.InjectRepository)(campaign_entity_1.Campaign)),
    __param(3, (0, typeorm_1.InjectRepository)(user_action_entity_1.UserAction)),
    __param(4, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(5, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(6, (0, typeorm_1.InjectRepository)(restaurant_admin_entity_1.RestaurantAdmin)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        iiko_service_1.IikoService])
], RestaurantService);
//# sourceMappingURL=restaurant.service.js.map