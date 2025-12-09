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
exports.UserController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const user_service_1 = require("./user.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const user_dto_1 = require("./dto/user.dto");
let UserController = class UserController {
    constructor(userService) {
        this.userService = userService;
    }
    async getInvites(req, limit, filters) {
        const limitNum = limit ? parseInt(limit, 10) : undefined;
        const typedFilters = {
            ...filters,
            limit: limitNum
        };
        console.log('getInvites called with typedFilters:', typedFilters);
        return this.userService.getInvites(req.user.sub, typedFilters);
    }
    async recordSwipe(req, swipeData) {
        return this.userService.recordSwipe(req.user.sub, swipeData);
    }
    async getFavorites(req) {
        return this.userService.getFavorites(req.user.sub);
    }
    async addToFavorites(req, restaurantId) {
        return this.userService.addToFavorites(req.user.sub, restaurantId);
    }
    async removeFromFavorites(req, restaurantId) {
        return this.userService.removeFromFavorites(req.user.sub, restaurantId);
    }
    async getVisitHistory(req) {
        return this.userService.getVisitHistory(req.user.sub);
    }
    async getUserStats(req) {
        return this.userService.getUserStats(req.user.sub);
    }
    async getRestaurantDetails(req, restaurantId) {
        return this.userService.getRestaurantDetails(restaurantId, req.user?.sub);
    }
    async recordView(req, restaurantId) {
        return { success: true, message: 'View recorded' };
    }
};
exports.UserController = UserController;
__decorate([
    (0, common_1.Get)('invites'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get personalized restaurant invites' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Invites retrieved successfully', type: user_dto_1.InviteResponseDto }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "getInvites", null);
__decorate([
    (0, common_1.Post)('swipe'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Record swipe action' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Swipe recorded successfully' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, user_dto_1.SwipeActionDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "recordSwipe", null);
__decorate([
    (0, common_1.Get)('favorites'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get user favorite restaurants' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Favorites retrieved', type: [user_dto_1.RestaurantSummaryDto] }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "getFavorites", null);
__decorate([
    (0, common_1.Post)('favorites/:restaurantId'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Add restaurant to favorites' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Added to favorites' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('restaurantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "addToFavorites", null);
__decorate([
    (0, common_1.Delete)('favorites/:restaurantId'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Remove restaurant from favorites' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Removed from favorites' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('restaurantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "removeFromFavorites", null);
__decorate([
    (0, common_1.Get)('history'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get user visit history' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'History retrieved', type: [user_dto_1.VisitHistoryDto] }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "getVisitHistory", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get user statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Statistics retrieved', type: user_dto_1.UserStatsDto }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "getUserStats", null);
__decorate([
    (0, common_1.Get)('restaurant/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get restaurant details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Restaurant details retrieved' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "getRestaurantDetails", null);
__decorate([
    (0, common_1.Post)('restaurant/:id/view'),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.USER),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Record restaurant view action' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'View recorded' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "recordView", null);
exports.UserController = UserController = __decorate([
    (0, swagger_1.ApiTags)('User'),
    (0, common_1.Controller)('user'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [user_service_1.UserService])
], UserController);
//# sourceMappingURL=user.controller.js.map