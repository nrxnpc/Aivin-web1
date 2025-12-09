import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';

import { Restaurant } from '../database/entities/restaurant.entity';
import { MenuItem } from '../database/entities/menu-item.entity';
import { Campaign } from '../database/entities/campaign.entity';
import { UserAction } from '../database/entities/user-action.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { User } from '../database/entities/user.entity';
import { RestaurantAdmin } from '../database/entities/restaurant-admin.entity';

import { UserRole, CampaignStatus } from '../common/enums/user-role.enum';
import { 
  CreateMenuItemDto, 
  UpdateMenuItemDto,
  CreateCampaignDto,
  UpdateCampaignDto,
  RestaurantAnalyticsDto,
  DashboardStatsDto,
  IikoSettingsDto,
  UpdateRestaurantSettingsDto,
  AddRestaurantAdminDto,
  RemoveRestaurantAdminDto
} from './dto/restaurant.dto';
import { IikoService } from './iiko.service';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
    @InjectRepository(MenuItem)
    private menuItemRepository: Repository<MenuItem>,
    @InjectRepository(Campaign)
    private campaignRepository: Repository<Campaign>,
    @InjectRepository(UserAction)
    private userActionRepository: Repository<UserAction>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(RestaurantAdmin)
    private restaurantAdminRepository: Repository<RestaurantAdmin>,
    private iikoService: IikoService,
  ) {}

  /**
   * Get restaurant dashboard statistics
   */
  async getDashboardStats(userId: string, restaurantId?: string): Promise<DashboardStatsDto> {
    const restaurants = await this.getUserRestaurants(userId);
    
    if (restaurants.length === 0) {
      throw new NotFoundException('No restaurants found for this user');
    }

    const targetRestaurant = restaurantId 
      ? restaurants.find(r => r.id === restaurantId)
      : restaurants[0];

    if (!targetRestaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const today = new Date();
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const endOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 6));
    
    const [
      totalViews,
      weeklyViews,
      totalSwipes,
      weeklySwipes,
      totalBookings,
      weeklyBookings,
      totalRevenue,
      weeklyRevenue,
      conversionRate,
    ] = await Promise.all([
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

  /**
   * Get restaurant analytics with detailed metrics
   */
  async getAnalytics(userId: string, restaurantId: string, days: number = 30): Promise<RestaurantAnalyticsDto> {
    await this.verifyRestaurantOwnership(userId, restaurantId);

    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));

    const [
      dailyViews,
      hourlyData,
      topMenuItems,
      campaignPerformance,
      userDemographics
    ] = await Promise.all([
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

  /**
   * Get menu items for restaurant
   */
  async getMenuItems(userId: string, restaurantId: string) {
    await this.verifyRestaurantOwnership(userId, restaurantId);

    return this.menuItemRepository.find({
      where: { restaurant: { id: restaurantId } },
      order: { sort_order: 'ASC', created_at: 'DESC' },
    });
  }

  /**
   * Create new menu item
   */
  async createMenuItem(userId: string, restaurantId: string, createDto: CreateMenuItemDto) {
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

  /**
   * Update menu item
   */
  async updateMenuItem(userId: string, menuItemId: string, updateDto: UpdateMenuItemDto) {
    const menuItem = await this.menuItemRepository.findOne({
      where: { id: menuItemId },
      relations: ['restaurant'],
    });

    if (!menuItem) {
      throw new NotFoundException('Menu item not found');
    }

    await this.verifyRestaurantOwnership(userId, menuItem.restaurant.id);

    Object.assign(menuItem, updateDto);
    return this.menuItemRepository.save(menuItem);
  }

  /**
   * Delete menu item
   */
  async deleteMenuItem(userId: string, menuItemId: string) {
    const menuItem = await this.menuItemRepository.findOne({
      where: { id: menuItemId },
      relations: ['restaurant'],
    });

    if (!menuItem) {
      throw new NotFoundException('Menu item not found');
    }

    await this.verifyRestaurantOwnership(userId, menuItem.restaurant.id);

    await this.menuItemRepository.remove(menuItem);
    return { success: true, message: 'Menu item deleted' };
  }

  /**
   * Get campaigns for restaurant
   */
  async getCampaigns(userId: string, restaurantId: string) {
    await this.verifyRestaurantOwnership(userId, restaurantId);

    return this.campaignRepository.find({
      where: { restaurant: { id: restaurantId } },
      order: { created_at: 'DESC' },
    });
  }

  /**
   * Create new campaign
   */
  async createCampaign(userId: string, restaurantId: string, createDto: CreateCampaignDto) {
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
      status: CampaignStatus.DRAFT,
    });

    return this.campaignRepository.save(campaign);
  }

  /**
   * Update campaign
   */
  async updateCampaign(userId: string, campaignId: string, updateDto: UpdateCampaignDto) {
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
      relations: ['restaurant'],
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    await this.verifyRestaurantOwnership(userId, campaign.restaurant.id);

    Object.assign(campaign, updateDto);
    return this.campaignRepository.save(campaign);
  }

  /**
   * Delete campaign
   */
  async deleteCampaign(userId: string, campaignId: string) {
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
      relations: ['restaurant'],
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    await this.verifyRestaurantOwnership(userId, campaign.restaurant.id);

    await this.campaignRepository.remove(campaign);
    return { success: true, message: 'Campaign deleted' };
  }

  /**
   * Get iiko integration settings
   */
  async getIikoSettings(userId: string, restaurantId: string) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return {
      iiko_enabled: restaurant.iiko_enabled,
      iiko_api_key: restaurant.iiko_api_key ? '********' : null, // Don't expose the actual API key
      iiko_organization_id: restaurant.iiko_organization_id,
      iiko_terminal_id: restaurant.iiko_terminal_id,
      iiko_last_sync: restaurant.iiko_last_sync,
      iiko_sync_status: restaurant.iiko_sync_status,
    };
  }

  /**
   * Update iiko integration settings
   */
  async updateIikoSettings(userId: string, restaurantId: string, updateDto: IikoSettingsDto) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    // Update only provided fields
    const updateData: any = {};
    if (updateDto.iiko_enabled !== undefined) updateData.iiko_enabled = updateDto.iiko_enabled;
    if (updateDto.iiko_api_key !== undefined) updateData.iiko_api_key = updateDto.iiko_api_key;
    if (updateDto.iiko_organization_id !== undefined) updateData.iiko_organization_id = updateDto.iiko_organization_id;
    if (updateDto.iiko_terminal_id !== undefined) updateData.iiko_terminal_id = updateDto.iiko_terminal_id;

    await this.restaurantRepository.update(restaurantId, updateData);

    // Return updated settings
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

  /**
   * Sync menu items from iiko
   */
  async syncIikoMenu(userId: string, restaurantId: string) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    try {
      const result = await this.iikoService.syncMenuItems(restaurantId);
      
      return {
        status: 'success',
        message: `Successfully synced ${result.itemsSynced} menu items`,
        items_synced: result.itemsSynced,
        last_sync: result.lastSync,
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message,
      };
    }
  }

  /**
   * Test iiko connection
   */
  async testIikoConnection(userId: string, restaurantId: string) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (!restaurant.iiko_api_key || !restaurant.iiko_organization_id) {
      return {
        status: 'error',
        message: 'iiko API key and organization ID are required for testing',
      };
    }

    try {
      const isConnected = await this.iikoService.testConnection(
        restaurant.iiko_api_key,
        restaurant.iiko_organization_id
      );
      
      return {
        status: isConnected ? 'success' : 'error',
        message: isConnected 
          ? 'Successfully connected to iiko API' 
          : 'Failed to connect to iiko API',
      };
    } catch (error) {
      return {
        status: 'error',
        message: `Connection test failed: ${error.message}`,
      };
    }
  }

  /**
   * Update restaurant settings (name, address, images)
   */
  async updateRestaurantSettings(userId: string, restaurantId: string, updateDto: any) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    // Log the incoming data for debugging
    console.log('Update restaurant settings request:', { userId, restaurantId, updateDto });

    // Update only provided fields
    const updateData: any = {};
    if (updateDto.name !== undefined) updateData.name = updateDto.name;
    if (updateDto.address !== undefined) updateData.address = updateDto.address;
    if (updateDto.coordinates !== undefined) updateData.coordinates = updateDto.coordinates;
    if (updateDto.images !== undefined) updateData.images = updateDto.images;
    if (updateDto.cuisine_type !== undefined) updateData.cuisine_type = updateDto.cuisine_type;
    if (updateDto.phone !== undefined) updateData.phone = updateDto.phone;
    if (updateDto.email !== undefined) updateData.email = updateDto.email;

    console.log('Update data to be applied:', updateData);

    try {
      await this.restaurantRepository.update(restaurantId, updateData);
      
      // Return updated restaurant
      const updatedRestaurant = await this.restaurantRepository.findOne({
        where: { id: restaurantId },
      });
      
      console.log('Updated restaurant:', updatedRestaurant);
      return updatedRestaurant;
    } catch (error) {
      console.error('Error updating restaurant:', error);
      throw error;
    }
  }

  /**
   * Add restaurant admin
   */
  async addRestaurantAdmin(userId: string, restaurantId: string, addDto: any) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    // Check if user exists
    const user = await this.userRepository.findOne({
      where: { id: addDto.user_id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if already admin
    const existingAdmin = await this.restaurantAdminRepository.findOne({
      where: { user_id: addDto.user_id, restaurant_id: restaurantId },
    });

    if (existingAdmin) {
      throw new BadRequestException('User is already an admin for this restaurant');
    }

    // Create new restaurant admin
    const restaurantAdmin = this.restaurantAdminRepository.create({
      user_id: addDto.user_id,
      restaurant_id: restaurantId,
      permissions: addDto.permissions || {},
    });

    return this.restaurantAdminRepository.save(restaurantAdmin);
  }

  /**
   * Remove restaurant admin
   */
  async removeRestaurantAdmin(userId: string, restaurantId: string, removeDto: any) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    // Check if admin exists
    const restaurantAdmin = await this.restaurantAdminRepository.findOne({
      where: { id: removeDto.restaurant_admin_id, restaurant_id: restaurantId },
    });

    if (!restaurantAdmin) {
      throw new NotFoundException('Restaurant admin not found');
    }

    // Prevent removing the owner
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (restaurant && restaurant.owner && restaurant.owner.id === restaurantAdmin.user_id) {
      throw new BadRequestException('Cannot remove restaurant owner');
    }

    await this.restaurantAdminRepository.remove(restaurantAdmin);
    return { success: true, message: 'Restaurant admin removed' };
  }

  /**
   * Get restaurant admins
   */
  async getRestaurantAdmins(userId: string, restaurantId: string) {
    await this.verifyRestaurantAccess(userId, restaurantId);

    return this.restaurantAdminRepository.find({
      where: { restaurant_id: restaurantId },
      relations: ['user'],
    });
  }

  /**
   * Private helper methods
   */
  private async getUserRestaurants(userId: string): Promise<Restaurant[]> {
    return this.restaurantRepository.find({
      where: { owner: { id: userId } },
    });
  }

  private async verifyRestaurantOwnership(userId: string, restaurantId: string) {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId, owner: { id: userId } },
    });

    if (!restaurant) {
      throw new ForbiddenException('You do not have access to this restaurant');
    }

    return restaurant;
  }

  private async getRestaurantActionCount(
    restaurantId: string, 
    actionType: string, 
    startDate?: Date, 
    endDate?: Date
  ): Promise<number> {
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

  private async getRestaurantTransactionCount(
    restaurantId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<number> {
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

  private async getRestaurantRevenue(
    restaurantId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<number> {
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

  private async getConversionRate(restaurantId: string): Promise<number> {
    const [views, bookings] = await Promise.all([
      this.getRestaurantActionCount(restaurantId, 'view'),
      this.getRestaurantTransactionCount(restaurantId),
    ]);

    return views > 0 ? (bookings / views) * 100 : 0;
  }

  private async getDailyAnalytics(restaurantId: string, startDate: Date, endDate: Date) {
    // Placeholder for daily analytics - would need more complex query
    return [];
  }

  private async getHourlyAnalytics(restaurantId: string) {
    // Placeholder for hourly analytics
    return {};
  }

  private async getTopMenuItems(restaurantId: string) {
    // Placeholder for top menu items analysis
    return [];
  }

  private async getCampaignPerformance(restaurantId: string) {
    // Placeholder for campaign performance
    return [];
  }

  private async getUserDemographics(restaurantId: string) {
    // Placeholder for user demographics
    return {};
  }

  /**
   * Verify that user is either the owner or an admin of the restaurant
   */
  private async verifyRestaurantAccess(userId: string, restaurantId: string) {
    // First, get the user to check their role
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    // Allow super admins to access any restaurant
    if (user && user.role === UserRole.SUPER_ADMIN) {
      const restaurant = await this.restaurantRepository.findOne({
        where: { id: restaurantId },
      });
      
      if (restaurant) {
        return restaurant;
      }
    }

    // Check if user is the owner
    const ownedRestaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId, owner: { id: userId } },
    });

    if (ownedRestaurant) {
      return ownedRestaurant;
    }

    // Check if user is a restaurant admin
    const adminRecord = await this.restaurantAdminRepository.findOne({
      where: { user_id: userId, restaurant_id: restaurantId },
    });

    if (adminRecord) {
      // User is a restaurant admin, get the restaurant details
      const restaurant = await this.restaurantRepository.findOne({
        where: { id: restaurantId },
      });
      
      if (restaurant) {
        return restaurant;
      }
    }

    throw new ForbiddenException('You do not have access to this restaurant');
  }
}