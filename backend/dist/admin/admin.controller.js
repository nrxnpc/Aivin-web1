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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const admin_service_1 = require("./admin.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const admin_dto_1 = require("./dto/admin.dto");
let AdminController = class AdminController {
    constructor(adminService) {
        this.adminService = adminService;
    }
    async createSuperAdmin(createSuperAdminDto) {
        return this.adminService.createSuperAdmin(createSuperAdminDto);
    }
    async getPlatformAnalytics(days) {
        return this.adminService.getPlatformAnalytics(days);
    }
    async getUsers(page, limit, role, search) {
        const pageNum = page ? parseInt(page, 10) : 1;
        const limitNum = limit ? parseInt(limit, 10) : 20;
        if (isNaN(pageNum) || isNaN(limitNum)) {
            throw new common_1.BadRequestException('Page and limit must be valid numbers');
        }
        return this.adminService.getUsers(pageNum, limitNum, role, search);
    }
    async updateUserStatus(req, userId, isActive) {
        return this.adminService.updateUserStatus(userId, isActive, req.user.sub);
    }
    async createUser(createUserDto) {
        return this.adminService.createUser(createUserDto);
    }
    async updateUser(userId, updateUserDto) {
        return this.adminService.updateUser(userId, updateUserDto);
    }
    async updateUserPassword(userId, password) {
        await this.adminService.updateUserPassword(userId, password);
        return { message: 'Password updated successfully' };
    }
    async getRestaurantsForModeration(page, limit, status) {
        const pageNum = page ? parseInt(page, 10) : 1;
        const limitNum = limit ? parseInt(limit, 10) : 20;
        if (isNaN(pageNum) || isNaN(limitNum)) {
            throw new common_1.BadRequestException('Page and limit must be valid numbers');
        }
        return this.adminService.getRestaurantsForModeration(pageNum, limitNum, status);
    }
    async updateRestaurantStatus(req, restaurantId, updateDto) {
        return this.adminService.updateRestaurantStatus(restaurantId, updateDto, req.user.sub);
    }
    async getFinancialSummary(startDate, endDate) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.adminService.getFinancialSummary(start, end);
    }
    async getUserActivityReport(days) {
        return this.adminService.getUserActivityReport(days);
    }
    async getRestaurantDetails(restaurantId) {
        return this.adminService.getRestaurantDetails(restaurantId);
    }
    async getDashboard() {
        const [analytics, pendingRestaurants, recentActivity] = await Promise.all([
            this.adminService.getPlatformAnalytics(7),
            this.adminService.getRestaurantsForModeration(1, 5, user_role_enum_1.RestaurantStatus.PENDING),
            this.adminService.getUserActivityReport(7)
        ]);
        return {
            analytics: {
                total_users: analytics.total_users,
                total_restaurants: analytics.total_restaurants,
                weekly_new_users: analytics.new_users_period,
                weekly_revenue: analytics.total_revenue,
            },
            pending_moderation: pendingRestaurants.total,
            recent_activity: recentActivity.activity_data.slice(0, 10),
        };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Post)('super-admin'),
    (0, swagger_1.ApiOperation)({ summary: 'Create super admin user' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Super admin created successfully' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createSuperAdmin", null);
__decorate([
    (0, common_1.Get)('analytics'),
    (0, swagger_1.ApiOperation)({ summary: 'Get platform analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Platform analytics retrieved', type: admin_dto_1.PlatformAnalyticsDto }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getPlatformAnalytics", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all users with pagination' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Users retrieved', type: admin_dto_1.UserManagementDto }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('role')),
    __param(3, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Put)('users/:userId/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user active status (ban/unban)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User status updated' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('userId')),
    __param(2, (0, common_1.Body)('is_active')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Boolean]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateUserStatus", null);
__decorate([
    (0, common_1.Post)('users'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new user' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'User created successfully' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_dto_1.CreateUserDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createUser", null);
__decorate([
    (0, common_1.Put)('users/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User updated successfully' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_dto_1.UpdateUserDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Put)('users/:userId/password'),
    (0, swagger_1.ApiOperation)({ summary: 'Update user password (super admin only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User password updated' }),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)('password')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateUserPassword", null);
__decorate([
    (0, common_1.Get)('restaurants'),
    (0, swagger_1.ApiOperation)({ summary: 'Get restaurants for moderation' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Restaurants retrieved', type: admin_dto_1.RestaurantModerationDto }),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getRestaurantsForModeration", null);
__decorate([
    (0, common_1.Put)('restaurants/:restaurantId/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Update restaurant status (verify/reject/suspend)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Restaurant status updated' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('restaurantId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, admin_dto_1.UpdateRestaurantStatusDto]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateRestaurantStatus", null);
__decorate([
    (0, common_1.Get)('financial-summary'),
    (0, swagger_1.ApiOperation)({ summary: 'Get platform financial summary' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Financial summary retrieved', type: admin_dto_1.FinancialSummaryDto }),
    __param(0, (0, common_1.Query)('start_date')),
    __param(1, (0, common_1.Query)('end_date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getFinancialSummary", null);
__decorate([
    (0, common_1.Get)('user-activity'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user activity report' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User activity report retrieved', type: admin_dto_1.UserActivityReportDto }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUserActivityReport", null);
__decorate([
    (0, common_1.Get)('restaurants/:restaurantId/details'),
    (0, swagger_1.ApiOperation)({ summary: 'Get detailed restaurant information for moderation' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Restaurant details retrieved' }),
    __param(0, (0, common_1.Param)('restaurantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getRestaurantDetails", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get super admin dashboard overview' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dashboard data retrieved' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboard", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Super Admin'),
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map