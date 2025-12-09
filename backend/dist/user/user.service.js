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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
const user_entity_1 = require("../database/entities/user.entity");
const restaurant_entity_1 = require("../database/entities/restaurant.entity");
const user_action_entity_1 = require("../database/entities/user-action.entity");
const user_favorite_entity_1 = require("../database/entities/user-favorite.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let UserService = class UserService {
    constructor(userRepository, restaurantRepository, userActionRepository, userFavoriteRepository, transactionRepository, httpService, configService) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.userActionRepository = userActionRepository;
        this.userFavoriteRepository = userFavoriteRepository;
        this.transactionRepository = transactionRepository;
        this.httpService = httpService;
        this.configService = configService;
    }
    async getInvites(userId, filters) {
        console.log('getInvites called with userId:', userId);
        console.log('getInvites called with filters:', filters);
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            console.log('User not found for userId:', userId);
            throw new common_1.NotFoundException('User not found');
        }
        console.log('User found:', user);
        const location = filters.location || { lat: 55.7558, lon: 37.6173 };
        console.log('Location used:', location);
        try {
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
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${aiEngineUrl}/recommend`, requestData));
            console.log('AI Engine response:', response.data);
            if (response.data && response.data.invites) {
                return {
                    user_id: response.data.user_id,
                    request_id: response.data.request_id,
                    invites: response.data.invites.map((invite) => ({
                        restaurant_id: invite.restaurant_id,
                        name: invite.name,
                        cuisine_type: invite.cuisine_type,
                        rating: invite.rating,
                        review_count: invite.review_count,
                        distance: invite.distance,
                        price_range: invite.price_range,
                        images: invite.images,
                        address: invite.address,
                        coordinates: invite.coordinates,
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
            return response.data;
        }
        catch (error) {
            console.error('AI Engine request failed:', error);
            console.log('Using fallback recommendations');
            return this.getFallbackRecommendations(userId, { ...filters, location });
        }
    }
    async recordSwipe(userId, swipeData) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: swipeData.restaurant_id },
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        const action = this.userActionRepository.create({
            user,
            restaurant,
            action_type: swipeData.direction === 'right' ? user_role_enum_1.ActionType.SWIPE_RIGHT : user_role_enum_1.ActionType.SWIPE_LEFT,
            metadata: {
                direction: swipeData.direction,
                timestamp: new Date().toISOString(),
                session_id: swipeData.session_id,
                ...swipeData.metadata,
            },
        });
        await this.userActionRepository.save(action);
        if (swipeData.direction === 'right') {
            await this.addToFavorites(userId, swipeData.restaurant_id);
        }
        try {
            const aiEngineUrl = this.configService.get('AI_ENGINE_URL', 'http://localhost:8000');
            await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${aiEngineUrl}/track-action`, {
                user_id: userId,
                restaurant_id: swipeData.restaurant_id,
                action_type: swipeData.direction === 'right' ? 'swipe_right' : 'swipe_left',
                metadata: action.metadata,
            }));
        }
        catch (error) {
            console.error('Failed to track action in AI engine:', error);
        }
        return { success: true, message: 'Swipe recorded successfully' };
    }
    async getFavorites(userId) {
        const favorites = await this.userFavoriteRepository.find({
            where: { user: { id: userId } },
            relations: ['restaurant'],
            order: { created_at: 'DESC' },
        });
        return favorites.map(fav => this.formatRestaurantSummary(fav.restaurant));
    }
    async addToFavorites(userId, restaurantId) {
        const existing = await this.userFavoriteRepository.findOne({
            where: {
                user: { id: userId },
                restaurant: { id: restaurantId },
            },
        });
        if (existing) {
            return { success: true, message: 'Already in favorites' };
        }
        const favorite = this.userFavoriteRepository.create({
            user: { id: userId },
            restaurant: { id: restaurantId },
        });
        await this.userFavoriteRepository.save(favorite);
        await this.recordUserAction(userId, restaurantId, user_role_enum_1.ActionType.FAVORITE);
        return { success: true, message: 'Added to favorites' };
    }
    async removeFromFavorites(userId, restaurantId) {
        const favorite = await this.userFavoriteRepository.findOne({
            where: {
                user: { id: userId },
                restaurant: { id: restaurantId },
            },
        });
        if (!favorite) {
            throw new common_1.NotFoundException('Not in favorites');
        }
        await this.userFavoriteRepository.remove(favorite);
        await this.recordUserAction(userId, restaurantId, user_role_enum_1.ActionType.UNFAVORITE);
        return { success: true, message: 'Removed from favorites' };
    }
    async getVisitHistory(userId) {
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
    async getUserStats(userId) {
        const [totalVisits, favoriteCount, totalSavings, swipeStats] = await Promise.all([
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
    async getRestaurantDetails(restaurantId, userId) {
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
            relations: ['menu_items', 'campaigns'],
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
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
            await this.recordUserAction(userId, restaurantId, user_role_enum_1.ActionType.VIEW);
        }
        return {
            ...restaurant,
            is_favorite: isFavorite,
            menu_items: restaurant.menu_items?.filter(item => item.is_available) || [],
            active_campaigns: restaurant.campaigns?.filter(campaign => campaign.status === 'active' &&
                (!campaign.ends_at || campaign.ends_at > new Date())) || [],
        };
    }
    async getFallbackRecommendations(userId, filters) {
        try {
            let query = this.restaurantRepository.createQueryBuilder('restaurant')
                .where('restaurant.status = :status', { status: 'verified' })
                .orderBy('restaurant.rating', 'DESC')
                .limit(filters.limit || 10);
            if (filters.cuisines && filters.cuisines.length > 0) {
                query = query.andWhere('restaurant.cuisine_type IN (:...cuisines)', {
                    cuisines: filters.cuisines,
                });
            }
            let restaurants = await query.getMany();
            console.log('Fallback: Found restaurants:', restaurants.length);
            if (filters.location) {
                const maxDistance = filters.max_distance || 2000;
                restaurants = restaurants.filter(restaurant => {
                    if (!restaurant.coordinates)
                        return false;
                    const [latStr, lonStr] = restaurant.coordinates.split(',');
                    const restaurantLat = parseFloat(latStr);
                    const restaurantLon = parseFloat(lonStr);
                    const distance = this.calculateDistance(filters.location.lat, filters.location.lon, restaurantLat, restaurantLon);
                    return distance <= maxDistance;
                });
                console.log('Fallback: After location filter:', restaurants.length);
            }
            const invites = restaurants.map(restaurant => ({
                restaurant_id: restaurant.id,
                name: restaurant.name,
                cuisine_type: restaurant.cuisine_type,
                rating: restaurant.rating,
                review_count: restaurant.review_count || 0,
                distance: 0,
                price_range: restaurant.price_range,
                images: restaurant.images || [],
                address: restaurant.address,
                coordinates: restaurant.coordinates,
                score: Math.random() * 0.3 + 0.7,
                reasons: ['Высокий рейтинг'],
                is_open: true,
                features: restaurant.features || {}
            }));
            console.log('Fallback: Generated invites:', invites.length);
            return {
                user_id: userId,
                request_id: `fallback_${Date.now()}`,
                invites: invites,
                total_count: restaurants.length,
                generated_at: new Date(),
            };
        }
        catch (error) {
            console.error('Error in fallback recommendations:', error);
            return {
                user_id: userId,
                request_id: `fallback_${Date.now()}`,
                invites: [],
                total_count: 0,
                generated_at: new Date(),
            };
        }
    }
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3;
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
    async recordUserAction(userId, restaurantId, actionType) {
        const action = this.userActionRepository.create({
            user: { id: userId },
            restaurant: { id: restaurantId },
            action_type: actionType,
            metadata: { timestamp: new Date().toISOString() },
        });
        await this.userActionRepository.save(action);
    }
    async getUserSwipeStats(userId) {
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
            if (stat.action_type === 'swipe_left')
                result.swipe_left = parseInt(stat.count);
            if (stat.action_type === 'swipe_right')
                result.swipe_right = parseInt(stat.count);
            if (stat.action_type === 'favorite')
                result.favorites = parseInt(stat.count);
        });
        return result;
    }
    formatRestaurantSummary(restaurant) {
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
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(restaurant_entity_1.Restaurant)),
    __param(2, (0, typeorm_1.InjectRepository)(user_action_entity_1.UserAction)),
    __param(3, (0, typeorm_1.InjectRepository)(user_favorite_entity_1.UserFavorite)),
    __param(4, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        axios_1.HttpService,
        config_1.ConfigService])
], UserService);
//# sourceMappingURL=user.service.js.map