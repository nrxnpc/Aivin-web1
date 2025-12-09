import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

import { User } from '../database/entities/user.entity';
import { Restaurant } from '../database/entities/restaurant.entity';
import { UserAction } from '../database/entities/user-action.entity';
import { UserFavorite } from '../database/entities/user-favorite.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { ActionType } from '../common/enums/user-role.enum';

import { 
  GetInvitesDto, 
  SwipeActionDto, 
  UserStatsDto,
  RestaurantSummaryDto 
} from './dto/user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
    @InjectRepository(UserAction)
    private userActionRepository: Repository<UserAction>,
    @InjectRepository(UserFavorite)
    private userFavoriteRepository: Repository<UserFavorite>,
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  /**
   * Get personalized restaurant invites using AI engine
   */
  async getInvites(userId: string, filters: GetInvitesDto) {
    console.log('getInvites called with userId:', userId);
    console.log('getInvites called with filters:', filters);
    
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      console.log('User not found for userId:', userId);
      throw new NotFoundException('User not found');
    }
    
    console.log('User found:', user);

    // Provide default location if not provided (Moscow center)
    const location = filters.location || { lat: 55.7558, lon: 37.6173 };
    console.log('Location used:', location);

    try {
      // Call AI recommendation engine
      const aiEngineUrl = this.configService.get('AI_ENGINE_URL', 'http://localhost:8000');
      console.log('AI Engine URL:', aiEngineUrl);
      
      const requestData = {
        user_id: userId,
        location: location,
        preferences: {
          budget_min: filters.budget_min || user.preferences?.budget_min || 500,
          budget_max: filters.budget_max || user.preferences?.budget_max || 5000,
          preferred_cuisines: filters.cuisines || user.preferences?.preferred_cuisines || [],
          max_distance: filters.max_distance || user.preferences?.max_distance || 2000,
          people_count: filters.people_count || user.preferences?.people_count || 2,
          dietary_restrictions: user.preferences?.dietary_restrictions || [],
        },
        time_slot: filters.time_slot,
        limit: filters.limit || 10,
      };
      
      console.log('Request data to AI Engine:', requestData);

      const response = await firstValueFrom(
        this.httpService.post(`${aiEngineUrl}/recommend`, requestData)
      );
      
      console.log('AI Engine response:', response.data);
      
      // Transform AI engine response to match expected structure
      if (response.data && response.data.invites) {
        // AI engine returns RecommendationResponse with invites array
        return {
          user_id: response.data.user_id,
          request_id: response.data.request_id,
          invites: response.data.invites.map((invite: any) => ({
            restaurant_id: invite.restaurant_id,
            name: invite.name,
            cuisine_type: invite.cuisine_type,
            rating: invite.rating,
            review_count: invite.review_count,
            distance: invite.distance,
            price_range: invite.price_range,
            images: invite.images,
            address: invite.address,
            coordinates: invite.coordinates, // Add coordinates
            score: invite.score,
            reasons: invite.reasons || [],
            special_offer: invite.special_offer,
            is_open: invite.is_open !== undefined ? invite.is_open : true,
            features: invite.features || {}
          })),
          total_count: response.data.total_count,
          filters_applied: response.data.filters_applied || {},
          generated_at: response.data.generated_at
        };
      }
      
      // If response doesn't match expected structure, return as is
      return response.data;
    } catch (error) {
      console.error('AI Engine request failed:', error);
      
      // Fallback to basic database query
      console.log('Using fallback recommendations');
      return this.getFallbackRecommendations(userId, { ...filters, location });
    }
  }

  /**
   * Record user swipe action
   */
  async recordSwipe(userId: string, swipeData: SwipeActionDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: swipeData.restaurant_id },
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    // Record the action
    const action = this.userActionRepository.create({
      user,
      restaurant,
      action_type: swipeData.direction === 'right' ? ActionType.SWIPE_RIGHT : ActionType.SWIPE_LEFT,
      metadata: {
        direction: swipeData.direction,
        timestamp: new Date().toISOString(),
        session_id: swipeData.session_id,
        ...swipeData.metadata,
      },
    });

    await this.userActionRepository.save(action);

    // If swiped right, add to favorites
    if (swipeData.direction === 'right') {
      await this.addToFavorites(userId, swipeData.restaurant_id);
    }

    // Track action in AI engine
    try {
      const aiEngineUrl = this.configService.get('AI_ENGINE_URL', 'http://localhost:8000');
      await firstValueFrom(
        this.httpService.post(`${aiEngineUrl}/track-action`, {
          user_id: userId,
          restaurant_id: swipeData.restaurant_id,
          action_type: swipeData.direction === 'right' ? 'swipe_right' : 'swipe_left',
          metadata: action.metadata,
        })
      );
    } catch (error) {
      console.error('Failed to track action in AI engine:', error);
    }

    return { success: true, message: 'Swipe recorded successfully' };
  }

  /**
   * Get user's favorite restaurants
   */
  async getFavorites(userId: string) {
    const favorites = await this.userFavoriteRepository.find({
      where: { user: { id: userId } },
      relations: ['restaurant'],
      order: { created_at: 'DESC' },
    });

    return favorites.map(fav => this.formatRestaurantSummary(fav.restaurant));
  }

  /**
   * Add restaurant to favorites
   */
  async addToFavorites(userId: string, restaurantId: string) {
    // Check if already in favorites
    const existing = await this.userFavoriteRepository.findOne({
      where: {
        user: { id: userId },
        restaurant: { id: restaurantId },
      },
    });

    if (existing) {
      return { success: true, message: 'Already in favorites' };
    }

    // Add to favorites
    const favorite = this.userFavoriteRepository.create({
      user: { id: userId },
      restaurant: { id: restaurantId },
    });

    await this.userFavoriteRepository.save(favorite);

    // Record the action
    await this.recordUserAction(userId, restaurantId, ActionType.FAVORITE);

    return { success: true, message: 'Added to favorites' };
  }

  /**
   * Remove restaurant from favorites
   */
  async removeFromFavorites(userId: string, restaurantId: string) {
    const favorite = await this.userFavoriteRepository.findOne({
      where: {
        user: { id: userId },
        restaurant: { id: restaurantId },
      },
    });

    if (!favorite) {
      throw new NotFoundException('Not in favorites');
    }

    await this.userFavoriteRepository.remove(favorite);

    // Record the action
    await this.recordUserAction(userId, restaurantId, ActionType.UNFAVORITE);

    return { success: true, message: 'Removed from favorites' };
  }

  /**
   * Get user's visit history
   */
  async getVisitHistory(userId: string) {
    const visits = await this.transactionRepository.find({
      where: { user: { id: userId }, status: 'confirmed' },
      relations: ['restaurant'],
      order: { confirmed_at: 'DESC' },
      take: 50,
    });

    return visits.map(visit => ({
      id: visit.id,
      restaurant: this.formatRestaurantSummary(visit.restaurant),
      amount: visit.final_amount,
      discount_amount: visit.discount_amount,
      currency: visit.currency,
      visit_date: visit.confirmed_at,
      items: visit.items,
    }));
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId: string): Promise<UserStatsDto> {
    const [
      totalVisits,
      favoriteCount,
      totalSavings,
      swipeStats
    ] = await Promise.all([
      this.transactionRepository.count({
        where: { user: { id: userId }, status: 'confirmed' }
      }),
      this.userFavoriteRepository.count({
        where: { user: { id: userId } }
      }),
      this.transactionRepository
        .createQueryBuilder('transaction')
        .select('SUM(transaction.discount_amount)', 'total')
        .where('transaction.user_id = :userId', { userId })
        .andWhere('transaction.status = :status', { status: 'confirmed' })
        .getRawOne(),
      this.getUserSwipeStats(userId)
    ]);

    return {
      total_visits: totalVisits,
      favorite_places: favoriteCount,
      total_savings: parseFloat(totalSavings?.total || '0'),
      swipe_stats: swipeStats,
    };
  }

  /**
   * Get restaurant details
   */
  async getRestaurantDetails(restaurantId: string, userId?: string) {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
      relations: ['menu_items', 'campaigns'],
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    let isFavorite = false;
    if (userId) {
      const favorite = await this.userFavoriteRepository.findOne({
        where: {
          user: { id: userId },
          restaurant: { id: restaurantId },
        },
      });
      isFavorite = !!favorite;

      // Record view action
      await this.recordUserAction(userId, restaurantId, ActionType.VIEW);
    }

    return {
      ...restaurant,
      is_favorite: isFavorite,
      menu_items: restaurant.menu_items?.filter(item => item.is_available) || [],
      active_campaigns: restaurant.campaigns?.filter(campaign => 
        campaign.status === 'active' &&
        (!campaign.ends_at || campaign.ends_at > new Date())
      ) || [],
    };
  }

  /**
   * Fallback recommendations when AI engine is unavailable
   */
  private async getFallbackRecommendations(userId: string, filters: GetInvitesDto) {
    try {
      // Build query without PostGIS functions
      let query = this.restaurantRepository.createQueryBuilder('restaurant')
        .where('restaurant.status = :status', { status: 'verified' })
        .orderBy('restaurant.rating', 'DESC')
        .limit(filters.limit || 10);

      // Add cuisine filter
      if (filters.cuisines && filters.cuisines.length > 0) {
        query = query.andWhere('restaurant.cuisine_type IN (:...cuisines)', {
          cuisines: filters.cuisines,
        });
      }

      // Get restaurants first
      let restaurants = await query.getMany();
      console.log('Fallback: Found restaurants:', restaurants.length)

      // Apply location filter manually if provided (without PostGIS)
      if (filters.location) {
        const maxDistance = filters.max_distance || 2000;
        restaurants = restaurants.filter(restaurant => {
          if (!restaurant.coordinates) return false;
          
          // Parse coordinates format "lat,lon"
          const [latStr, lonStr] = restaurant.coordinates.split(',');
          const restaurantLat = parseFloat(latStr);
          const restaurantLon = parseFloat(lonStr);
          
          // Calculate distance using haversine formula
          const distance = this.calculateDistance(
            filters.location.lat,
            filters.location.lon,
            restaurantLat,
            restaurantLon
          );
          
          return distance <= maxDistance;
        });
        console.log('Fallback: After location filter:', restaurants.length)
      }

      const invites = restaurants.map(restaurant => ({
        restaurant_id: restaurant.id,
        name: restaurant.name,
        cuisine_type: restaurant.cuisine_type,
        rating: restaurant.rating,
        review_count: restaurant.review_count || 0,
        distance: 0, // Would need calculation
        price_range: restaurant.price_range,
        images: restaurant.images || [],
        address: restaurant.address,
        coordinates: restaurant.coordinates, // Add coordinates
        score: Math.random() * 0.3 + 0.7, // Mock score
        reasons: ['Высокий рейтинг'],
        is_open: true,
        features: restaurant.features || {}
      }));

      console.log('Fallback: Generated invites:', invites.length)

      return {
        user_id: userId,
        request_id: `fallback_${Date.now()}`,
        invites: invites,
        total_count: restaurants.length,
        generated_at: new Date(),
      };
    } catch (error) {
      console.error('Error in fallback recommendations:', error)
      // Return empty response if fallback also fails
      return {
        user_id: userId,
        request_id: `fallback_${Date.now()}`,
        invites: [],
        total_count: 0,
        generated_at: new Date(),
      };
    }
  }

  /**
   * Calculate distance between two points using haversine formula
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }

  /**
   * Record user action
   */
  private async recordUserAction(userId: string, restaurantId: string, actionType: ActionType) {
    const action = this.userActionRepository.create({
      user: { id: userId },
      restaurant: { id: restaurantId },
      action_type: actionType,
      metadata: { timestamp: new Date().toISOString() },
    });

    await this.userActionRepository.save(action);
  }

  /**
   * Get user swipe statistics
   */
  private async getUserSwipeStats(userId: string) {
    const stats = await this.userActionRepository
      .createQueryBuilder('action')
      .select([
        'action.action_type as action_type',
        'COUNT(*) as count'
      ])
      .where('action.user_id = :userId', { userId })
      .andWhere('action.action_type IN (:...types)', {
        types: ['swipe_left', 'swipe_right', 'favorite']
      })
      .groupBy('action.action_type')
      .getRawMany();

    const result = {
      swipe_left: 0,
      swipe_right: 0,
      favorites: 0,
    };

    stats.forEach(stat => {
      if (stat.action_type === 'swipe_left') result.swipe_left = parseInt(stat.count);
      if (stat.action_type === 'swipe_right') result.swipe_right = parseInt(stat.count);
      if (stat.action_type === 'favorite') result.favorites = parseInt(stat.count);
    });

    return result;
  }

  /**
   * Format restaurant for summary display
   */
  private formatRestaurantSummary(restaurant: Restaurant): RestaurantSummaryDto {
    return {
      id: restaurant.id,
      name: restaurant.name,
      cuisine_type: restaurant.cuisine_type,
      rating: restaurant.rating,
      review_count: restaurant.review_count,
      price_range: restaurant.price_range,
      address: restaurant.address,
      images: restaurant.images,
      features: restaurant.features,
    };
  }
}