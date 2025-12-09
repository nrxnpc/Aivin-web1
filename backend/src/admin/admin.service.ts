import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { User } from '../database/entities/user.entity';
import { Restaurant } from '../database/entities/restaurant.entity';
import { UserAction } from '../database/entities/user-action.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { Campaign } from '../database/entities/campaign.entity';
import { RestaurantAdmin } from '../database/entities/restaurant-admin.entity';

import { UserRole, RestaurantStatus, ActionType, TransactionStatus } from '../common/enums/user-role.enum';
import { 
  PlatformAnalyticsDto,
  UserManagementDto,
  RestaurantModerationDto,
  UpdateRestaurantStatusDto,
  CreateUserDto,
  UpdateUserDto
} from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
    @InjectRepository(UserAction)
    private userActionRepository: Repository<UserAction>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(Campaign)
    private campaignRepository: Repository<Campaign>,
    @InjectRepository(RestaurantAdmin)
    private restaurantAdminRepository: Repository<RestaurantAdmin>,
  ) {}

  /**
   * Create super admin user
   */
  async createSuperAdmin(createSuperAdminDto: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: createSuperAdminDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createSuperAdminDto.password, 12);

    // Create new super admin user
    const user = this.userRepository.create({
      email: createSuperAdminDto.email,
      first_name: createSuperAdminDto.first_name,
      last_name: createSuperAdminDto.last_name,
      password: hashedPassword,
      role: UserRole.SUPER_ADMIN,
      is_active: true,
    });

    await this.userRepository.save(user);
    return user;
  }

  /**
   * Get platform-wide analytics
   */
  async getPlatformAnalytics(days: number = 30): Promise<PlatformAnalyticsDto> {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));

    const [
      totalUsers,
      totalRestaurants,
      totalTransactions,
      totalRevenue,
      newUsersThisPeriod,
      newRestaurantsThisPeriod,
      activeUsers,
      topRestaurants,
      topCuisines,
      conversionMetrics
    ] = await Promise.all([
      this.userRepository.count({ where: { role: UserRole.USER } }),
      this.restaurantRepository.count({ where: { status: RestaurantStatus.VERIFIED } }),
      this.transactionRepository.count({ where: { status: TransactionStatus.CONFIRMED } }),
      this.getTotalRevenue(),
      this.getNewUsers(startDate, endDate),
      this.getNewRestaurants(startDate, endDate),
      this.getActiveUsers(startDate, endDate),
      this.getTopRestaurants(),
      this.getTopCuisines(),
      this.getConversionMetrics()
    ]);

    return {
      period_start: startDate,
      period_end: endDate,
      total_users: totalUsers,
      total_restaurants: totalRestaurants,
      total_transactions: totalTransactions,
      total_revenue: totalRevenue,
      new_users_period: newUsersThisPeriod,
      new_restaurants_period: newRestaurantsThisPeriod,
      active_users_period: activeUsers,
      top_restaurants: topRestaurants,
      top_cuisines: topCuisines,
      conversion_metrics: conversionMetrics,
    };
  }

  /**
   * Get all users with pagination and filtering
   */
  async getUsers(
    page: number = 1,
    limit: number = 20,
    role?: UserRole,
    search?: string
  ): Promise<UserManagementDto> {
    const offset = (page - 1) * limit;
    const query = this.userRepository.createQueryBuilder('user');

    if (role) {
      query.andWhere('user.role = :role', { role });
    }

    if (search) {
      query.andWhere(
        '(user.first_name ILIKE :search OR user.last_name ILIKE :search OR user.email ILIKE :search OR user.username ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [users, total] = await query
      .orderBy('user.created_at', 'DESC')
      .take(limit)
      .skip(offset)
      .getManyAndCount();

    return {
      users: users.map(user => ({
        id: user.id,
        telegram_id: user.telegram_id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        role: user.role,
        is_active: user.is_active,
        created_at: user.created_at,
        last_active_at: user.last_active_at,
      })),
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    };
  }

  /**
   * Get restaurants for moderation
   */
  async getRestaurantsForModeration(
    page: number = 1,
    limit: number = 20,
    status?: RestaurantStatus
  ): Promise<RestaurantModerationDto> {
    const offset = (page - 1) * limit;
    const query = this.restaurantRepository.createQueryBuilder('restaurant')
      .leftJoinAndSelect('restaurant.owner', 'owner');

    if (status) {
      query.where('restaurant.status = :status', { status });
    }

    const [restaurants, total] = await query
      .orderBy('restaurant.created_at', 'DESC')
      .take(limit)
      .skip(offset)
      .getManyAndCount();

    return {
      restaurants: restaurants.map(restaurant => ({
        id: restaurant.id,
        name: restaurant.name,
        description: restaurant.description,
        cuisine_type: restaurant.cuisine_type,
        address: restaurant.address,
        coordinates: restaurant.coordinates,
        phone: restaurant.phone,
        email: restaurant.email,
        status: restaurant.status,
        rating: restaurant.rating,
        review_count: restaurant.review_count,
        images: restaurant.images,
        owner: restaurant.owner ? {
          id: restaurant.owner.id,
          name: `${restaurant.owner.first_name} ${restaurant.owner.last_name}`,
          email: restaurant.owner.email,
        } : null,
        created_at: restaurant.created_at,
      })),
      total,
      page,
      limit,
      total_pages: Math.ceil(total / limit),
    };
  }

  /**
   * Get detailed restaurant information
   */
  async getRestaurantDetails(restaurantId: string): Promise<any> {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
      relations: ['owner'],
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    // Get restaurant admins
    const restaurantAdmins = await this.restaurantAdminRepository.find({
      where: { restaurant: { id: restaurantId } },
      relations: ['user'],
    });

    return {
      id: restaurant.id,
      name: restaurant.name,
      description: restaurant.description,
      cuisine_type: restaurant.cuisine_type,
      address: restaurant.address,
      coordinates: restaurant.coordinates,
      phone: restaurant.phone,
      email: restaurant.email,
      website: restaurant.website,
      instagram: restaurant.instagram,
      telegram: restaurant.telegram,
      status: restaurant.status,
      rating: restaurant.rating,
      review_count: restaurant.review_count,
      price_range: restaurant.price_range,
      features: restaurant.features,
      opening_hours: restaurant.opening_hours,
      images: restaurant.images,
      iiko_enabled: restaurant.iiko_enabled,
      iiko_organization_id: restaurant.iiko_organization_id,
      iiko_terminal_id: restaurant.iiko_terminal_id,
      iiko_last_sync: restaurant.iiko_last_sync,
      iiko_sync_status: restaurant.iiko_sync_status,
      owner: restaurant.owner ? {
        id: restaurant.owner.id,
        name: `${restaurant.owner.first_name} ${restaurant.owner.last_name}`,
        email: restaurant.owner.email,
      } : null,
      restaurant_admins: restaurantAdmins.map(admin => ({
        id: admin.id,
        user: admin.user ? {
          id: admin.user.id,
          name: `${admin.user.first_name} ${admin.user.last_name}`,
          email: admin.user.email,
        } : null,
      })),
      created_at: restaurant.created_at,
      updated_at: restaurant.updated_at,
    };
  }

  /**
   * Update restaurant status (verify/reject/suspend)
   */
  async updateRestaurantStatus(
    restaurantId: string,
    updateDto: UpdateRestaurantStatusDto,
    adminId: string
  ) {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    restaurant.status = updateDto.status;
    
    if (updateDto.status === RestaurantStatus.VERIFIED) {
      restaurant.verified_at = new Date();
      restaurant.verified_by = { id: adminId } as User;
    }

    await this.restaurantRepository.save(restaurant);

    return {
      success: true,
      message: `Restaurant status updated to ${updateDto.status}`,
      restaurant_id: restaurantId,
      new_status: updateDto.status,
    };
  }

  /**
   * Ban/unban user
   */
  async updateUserStatus(userId: string, isActive: boolean, adminId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.is_active = isActive;
    await this.userRepository.save(user);

    return {
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'}`,
      user_id: userId,
      is_active: isActive,
    };
  }

  /**
   * Get platform financial summary
   */
  async getFinancialSummary(startDate?: Date, endDate?: Date) {
    const query = this.transactionRepository.createQueryBuilder('transaction')
      .select([
        'COUNT(*) as total_transactions',
        'SUM(transaction.amount) as gross_revenue',
        'SUM(transaction.final_amount) as net_revenue',
        'SUM(transaction.discount_amount) as total_discounts',
        'AVG(transaction.final_amount) as avg_order_value',
      ])
      .where('transaction.status = :status', { status: TransactionStatus.CONFIRMED });

    if (startDate && endDate) {
      query.andWhere('transaction.confirmed_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const result = await query.getRawOne();

    return {
      total_transactions: parseInt(result.total_transactions || '0'),
      gross_revenue: parseFloat(result.gross_revenue || '0'),
      net_revenue: parseFloat(result.net_revenue || '0'),
      total_discounts: parseFloat(result.total_discounts || '0'),
      avg_order_value: parseFloat(result.avg_order_value || '0'),
      platform_commission: parseFloat(result.net_revenue || '0') * 0.1, // Assuming 10% commission
    };
  }

  /**
   * Get user activity report
   */
  async getUserActivityReport(days: number = 30) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));

    const activityData = await this.userActionRepository
      .createQueryBuilder('action')
      .select([
        'action.action_type',
        'DATE(action.created_at) as date',
        'COUNT(*) as count'
      ])
      .where('action.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('action.action_type, DATE(action.created_at)')
      .orderBy('date', 'DESC')
      .getRawMany();

    return {
      period_start: startDate,
      period_end: endDate,
      activity_data: activityData,
    };
  }

  /**
   * Create a new user
   */
  async createUser(createUserDto: CreateUserDto) {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    // Validate role
    if (!Object.values(UserRole).includes(createUserDto.role as UserRole)) {
      throw new BadRequestException('Invalid role');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    // Create new user
    const user = this.userRepository.create({
      email: createUserDto.email,
      first_name: createUserDto.first_name,
      last_name: createUserDto.last_name,
      password: hashedPassword,
      role: createUserDto.role as UserRole,
      is_active: createUserDto.is_active,
    });

    await this.userRepository.save(user);
    return user;
  }

  /**
   * Update user details
   */
  async updateUser(userId: string, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update user properties if provided
    if (updateUserDto.email !== undefined) user.email = updateUserDto.email;
    if (updateUserDto.first_name !== undefined) user.first_name = updateUserDto.first_name;
    if (updateUserDto.last_name !== undefined) user.last_name = updateUserDto.last_name;
    if (updateUserDto.role !== undefined) {
      // Validate role
      if (!Object.values(UserRole).includes(updateUserDto.role as UserRole)) {
        throw new BadRequestException('Invalid role');
      }
      user.role = updateUserDto.role as UserRole;
    }
    if (updateUserDto.is_active !== undefined) user.is_active = updateUserDto.is_active;

    await this.userRepository.save(user);
    return user;
  }

  /**
   * Update user password
   */
  async updateUserPassword(userId: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update the user's password
    user.password = hashedPassword;
    await this.userRepository.save(user);
  }

  /**
   * Private helper methods
   */
  private async getTotalRevenue(): Promise<number> {
    const result = await this.transactionRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.final_amount)', 'total')
      .where('transaction.status = :status', { status: TransactionStatus.CONFIRMED })
      .getRawOne();

    return parseFloat(result?.total || '0');
  }

  private async getNewUsers(startDate: Date, endDate: Date): Promise<number> {
    return this.userRepository.count({
      where: {
        role: UserRole.USER,
        created_at: Between(startDate, endDate),
      },
    });
  }

  private async getNewRestaurants(startDate: Date, endDate: Date): Promise<number> {
    return this.restaurantRepository.count({
      where: {
        created_at: Between(startDate, endDate),
      },
    });
  }

  private async getActiveUsers(startDate: Date, endDate: Date): Promise<number> {
    const result = await this.userActionRepository
      .createQueryBuilder('action')
      .select('COUNT(DISTINCT action.user_id)', 'count')
      .where('action.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .getRawOne();

    return parseInt(result?.count || '0');
  }

  private async getTopRestaurants() {
    return this.restaurantRepository
      .createQueryBuilder('restaurant')
      .select(['restaurant.id', 'restaurant.name', 'restaurant.rating', 'restaurant.review_count'])
      .where('restaurant.status = :status', { status: RestaurantStatus.VERIFIED })
      .orderBy('restaurant.rating', 'DESC')
      .addOrderBy('restaurant.review_count', 'DESC')
      .take(10)
      .getMany();
  }

  private async getTopCuisines() {
    return this.restaurantRepository
      .createQueryBuilder('restaurant')
      .select(['restaurant.cuisine_type', 'COUNT(*) as count'])
      .where('restaurant.status = :status', { status: RestaurantStatus.VERIFIED })
      .groupBy('restaurant.cuisine_type')
      .orderBy('count', 'DESC')
      .take(10)
      .getRawMany();
  }

  private async getConversionMetrics() {
    const [totalViews, totalSwipes, totalBookings] = await Promise.all([
      this.userActionRepository.count({ where: { action_type: ActionType.VIEW } }),
      this.userActionRepository.count({ where: { action_type: ActionType.SWIPE_RIGHT } }),
      this.transactionRepository.count({ where: { status: TransactionStatus.CONFIRMED } }),
    ]);

    return {
      view_to_swipe_rate: totalViews > 0 ? (totalSwipes / totalViews) * 100 : 0,
      swipe_to_booking_rate: totalSwipes > 0 ? (totalBookings / totalSwipes) * 100 : 0,
      overall_conversion_rate: totalViews > 0 ? (totalBookings / totalViews) * 100 : 0,
    };
  }
}