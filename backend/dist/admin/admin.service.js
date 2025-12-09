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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = require("bcryptjs");
const user_entity_1 = require("../database/entities/user.entity");
const restaurant_entity_1 = require("../database/entities/restaurant.entity");
const user_action_entity_1 = require("../database/entities/user-action.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const campaign_entity_1 = require("../database/entities/campaign.entity");
const restaurant_admin_entity_1 = require("../database/entities/restaurant-admin.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let AdminService = class AdminService {
    constructor(userRepository, restaurantRepository, userActionRepository, transactionRepository, campaignRepository, restaurantAdminRepository) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.userActionRepository = userActionRepository;
        this.transactionRepository = transactionRepository;
        this.campaignRepository = campaignRepository;
        this.restaurantAdminRepository = restaurantAdminRepository;
    }
    async createSuperAdmin(createSuperAdminDto) {
        const existingUser = await this.userRepository.findOne({
            where: { email: createSuperAdminDto.email },
        });
        if (existingUser) {
            throw new common_1.BadRequestException('Email already registered');
        }
        const hashedPassword = await bcrypt.hash(createSuperAdminDto.password, 12);
        const user = this.userRepository.create({
            email: createSuperAdminDto.email,
            first_name: createSuperAdminDto.first_name,
            last_name: createSuperAdminDto.last_name,
            password: hashedPassword,
            role: user_role_enum_1.UserRole.SUPER_ADMIN,
            is_active: true,
        });
        await this.userRepository.save(user);
        return user;
    }
    async getPlatformAnalytics(days = 30) {
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));
        const [totalUsers, totalRestaurants, totalTransactions, totalRevenue, newUsersThisPeriod, newRestaurantsThisPeriod, activeUsers, topRestaurants, topCuisines, conversionMetrics] = await Promise.all([
            this.userRepository.count({ where: { role: user_role_enum_1.UserRole.USER } }),
            this.restaurantRepository.count({ where: { status: user_role_enum_1.RestaurantStatus.VERIFIED } }),
            this.transactionRepository.count({ where: { status: user_role_enum_1.TransactionStatus.CONFIRMED } }),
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
    async getUsers(page = 1, limit = 20, role, search) {
        const offset = (page - 1) * limit;
        const query = this.userRepository.createQueryBuilder('user');
        if (role) {
            query.andWhere('user.role = :role', { role });
        }
        if (search) {
            query.andWhere('(user.first_name ILIKE :search OR user.last_name ILIKE :search OR user.email ILIKE :search OR user.username ILIKE :search)', { search: `%${search}%` });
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
    async getRestaurantsForModeration(page = 1, limit = 20, status) {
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
    async getRestaurantDetails(restaurantId) {
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
            relations: ['owner'],
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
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
    async updateRestaurantStatus(restaurantId, updateDto, adminId) {
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        if (!restaurant) {
            throw new common_1.NotFoundException('Restaurant not found');
        }
        restaurant.status = updateDto.status;
        if (updateDto.status === user_role_enum_1.RestaurantStatus.VERIFIED) {
            restaurant.verified_at = new Date();
            restaurant.verified_by = { id: adminId };
        }
        await this.restaurantRepository.save(restaurant);
        return {
            success: true,
            message: `Restaurant status updated to ${updateDto.status}`,
            restaurant_id: restaurantId,
            new_status: updateDto.status,
        };
    }
    async updateUserStatus(userId, isActive, adminId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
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
    async getFinancialSummary(startDate, endDate) {
        const query = this.transactionRepository.createQueryBuilder('transaction')
            .select([
            'COUNT(*) as total_transactions',
            'SUM(transaction.amount) as gross_revenue',
            'SUM(transaction.final_amount) as net_revenue',
            'SUM(transaction.discount_amount) as total_discounts',
            'AVG(transaction.final_amount) as avg_order_value',
        ])
            .where('transaction.status = :status', { status: user_role_enum_1.TransactionStatus.CONFIRMED });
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
            platform_commission: parseFloat(result.net_revenue || '0') * 0.1,
        };
    }
    async getUserActivityReport(days = 30) {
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
    async createUser(createUserDto) {
        const existingUser = await this.userRepository.findOne({
            where: { email: createUserDto.email },
        });
        if (existingUser) {
            throw new common_1.BadRequestException('Email already registered');
        }
        if (!Object.values(user_role_enum_1.UserRole).includes(createUserDto.role)) {
            throw new common_1.BadRequestException('Invalid role');
        }
        const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
        const user = this.userRepository.create({
            email: createUserDto.email,
            first_name: createUserDto.first_name,
            last_name: createUserDto.last_name,
            password: hashedPassword,
            role: createUserDto.role,
            is_active: createUserDto.is_active,
        });
        await this.userRepository.save(user);
        return user;
    }
    async updateUser(userId, updateUserDto) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (updateUserDto.email !== undefined)
            user.email = updateUserDto.email;
        if (updateUserDto.first_name !== undefined)
            user.first_name = updateUserDto.first_name;
        if (updateUserDto.last_name !== undefined)
            user.last_name = updateUserDto.last_name;
        if (updateUserDto.role !== undefined) {
            if (!Object.values(user_role_enum_1.UserRole).includes(updateUserDto.role)) {
                throw new common_1.BadRequestException('Invalid role');
            }
            user.role = updateUserDto.role;
        }
        if (updateUserDto.is_active !== undefined)
            user.is_active = updateUserDto.is_active;
        await this.userRepository.save(user);
        return user;
    }
    async updateUserPassword(userId, newPassword) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        user.password = hashedPassword;
        await this.userRepository.save(user);
    }
    async getTotalRevenue() {
        const result = await this.transactionRepository
            .createQueryBuilder('transaction')
            .select('SUM(transaction.final_amount)', 'total')
            .where('transaction.status = :status', { status: user_role_enum_1.TransactionStatus.CONFIRMED })
            .getRawOne();
        return parseFloat(result?.total || '0');
    }
    async getNewUsers(startDate, endDate) {
        return this.userRepository.count({
            where: {
                role: user_role_enum_1.UserRole.USER,
                created_at: (0, typeorm_2.Between)(startDate, endDate),
            },
        });
    }
    async getNewRestaurants(startDate, endDate) {
        return this.restaurantRepository.count({
            where: {
                created_at: (0, typeorm_2.Between)(startDate, endDate),
            },
        });
    }
    async getActiveUsers(startDate, endDate) {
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
    async getTopRestaurants() {
        return this.restaurantRepository
            .createQueryBuilder('restaurant')
            .select(['restaurant.id', 'restaurant.name', 'restaurant.rating', 'restaurant.review_count'])
            .where('restaurant.status = :status', { status: user_role_enum_1.RestaurantStatus.VERIFIED })
            .orderBy('restaurant.rating', 'DESC')
            .addOrderBy('restaurant.review_count', 'DESC')
            .take(10)
            .getMany();
    }
    async getTopCuisines() {
        return this.restaurantRepository
            .createQueryBuilder('restaurant')
            .select(['restaurant.cuisine_type', 'COUNT(*) as count'])
            .where('restaurant.status = :status', { status: user_role_enum_1.RestaurantStatus.VERIFIED })
            .groupBy('restaurant.cuisine_type')
            .orderBy('count', 'DESC')
            .take(10)
            .getRawMany();
    }
    async getConversionMetrics() {
        const [totalViews, totalSwipes, totalBookings] = await Promise.all([
            this.userActionRepository.count({ where: { action_type: user_role_enum_1.ActionType.VIEW } }),
            this.userActionRepository.count({ where: { action_type: user_role_enum_1.ActionType.SWIPE_RIGHT } }),
            this.transactionRepository.count({ where: { status: user_role_enum_1.TransactionStatus.CONFIRMED } }),
        ]);
        return {
            view_to_swipe_rate: totalViews > 0 ? (totalSwipes / totalViews) * 100 : 0,
            swipe_to_booking_rate: totalSwipes > 0 ? (totalBookings / totalSwipes) * 100 : 0,
            overall_conversion_rate: totalViews > 0 ? (totalBookings / totalViews) * 100 : 0,
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(restaurant_entity_1.Restaurant)),
    __param(2, (0, typeorm_1.InjectRepository)(user_action_entity_1.UserAction)),
    __param(3, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(4, (0, typeorm_1.InjectRepository)(campaign_entity_1.Campaign)),
    __param(5, (0, typeorm_1.InjectRepository)(restaurant_admin_entity_1.RestaurantAdmin)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map