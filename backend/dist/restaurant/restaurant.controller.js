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
exports.RestaurantController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const restaurant_service_1 = require("./restaurant.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const restaurant_dto_1 = require("./dto/restaurant.dto");
let RestaurantController = class RestaurantController {
    constructor(restaurantService) {
        this.restaurantService = restaurantService;
    }
    async getDashboard(req, restaurantId) {
        return this.restaurantService.getDashboardStats(req.user.sub, restaurantId);
    }
    async getAnalytics(req, restaurantId, days) {
        return this.restaurantService.getAnalytics(req.user.sub, restaurantId, days);
    }
    async getMenuItems(req, restaurantId) {
        return this.restaurantService.getMenuItems(req.user.sub, restaurantId);
    }
    async createMenuItem(req, restaurantId, createDto) {
        return this.restaurantService.createMenuItem(req.user.sub, restaurantId, createDto);
    }
    async updateMenuItem(req, itemId, updateDto) {
        return this.restaurantService.updateMenuItem(req.user.sub, itemId, updateDto);
    }
    async deleteMenuItem(req, itemId) {
        return this.restaurantService.deleteMenuItem(req.user.sub, itemId);
    }
    async getCampaigns(req, restaurantId) {
        return this.restaurantService.getCampaigns(req.user.sub, restaurantId);
    }
    async createCampaign(req, restaurantId, createDto) {
        return this.restaurantService.createCampaign(req.user.sub, restaurantId, createDto);
    }
    async updateCampaign(req, campaignId, updateDto) {
        return this.restaurantService.updateCampaign(req.user.sub, campaignId, updateDto);
    }
    async deleteCampaign(req, campaignId) {
        return this.restaurantService.deleteCampaign(req.user.sub, campaignId);
    }
    async getIikoSettings(req, restaurantId) {
        return this.restaurantService.getIikoSettings(req.user.sub, restaurantId);
    }
    async updateIikoSettings(req, restaurantId, updateDto) {
        return this.restaurantService.updateIikoSettings(req.user.sub, restaurantId, updateDto);
    }
    async syncIikoMenu(req, restaurantId) {
        return this.restaurantService.syncIikoMenu(req.user.sub, restaurantId);
    }
    async updateRestaurantSettings(req, restaurantId, updateDto) {
        return this.restaurantService.updateRestaurantSettings(req.user.sub, restaurantId, updateDto);
    }
    async getRestaurantAdmins(req, restaurantId) {
        return this.restaurantService.getRestaurantAdmins(req.user.sub, restaurantId);
    }
    async addRestaurantAdmin(req, restaurantId, addDto) {
        return this.restaurantService.addRestaurantAdmin(req.user.sub, restaurantId, addDto);
    }
    async removeRestaurantAdmin(req, restaurantId, removeDto) {
        return this.restaurantService.removeRestaurantAdmin(req.user.sub, restaurantId, removeDto);
    }
    async testIikoConnection(req, restaurantId) {
        return this.restaurantService.testIikoConnection(req.user.sub, restaurantId);
    }
};
exports.RestaurantController = RestaurantController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get restaurant dashboard statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dashboard stats retrieved', type: restaurant_dto_1.DashboardStatsDto }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('restaurant_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)(':id/analytics'),
    (0, swagger_1.ApiOperation)({ summary: 'Get detailed restaurant analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Analytics retrieved', type: restaurant_dto_1.RestaurantAnalyticsDto }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "getAnalytics", null);
__decorate([
    (0, common_1.Get)(':id/menu'),
    (0, swagger_1.ApiOperation)({ summary: 'Get restaurant menu items' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Menu items retrieved' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "getMenuItems", null);
__decorate([
    (0, common_1.Post)(':id/menu'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new menu item' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Menu item created' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.CreateMenuItemDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "createMenuItem", null);
__decorate([
    (0, common_1.Put)('menu/:itemId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update menu item' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Menu item updated' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('itemId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.UpdateMenuItemDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "updateMenuItem", null);
__decorate([
    (0, common_1.Delete)('menu/:itemId'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete menu item' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Menu item deleted' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('itemId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "deleteMenuItem", null);
__decorate([
    (0, common_1.Get)(':id/campaigns'),
    (0, swagger_1.ApiOperation)({ summary: 'Get restaurant campaigns' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaigns retrieved' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "getCampaigns", null);
__decorate([
    (0, common_1.Post)(':id/campaigns'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new campaign' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Campaign created' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.CreateCampaignDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "createCampaign", null);
__decorate([
    (0, common_1.Put)('campaigns/:campaignId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update campaign' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign updated' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.UpdateCampaignDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "updateCampaign", null);
__decorate([
    (0, common_1.Delete)('campaigns/:campaignId'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete campaign' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Campaign deleted' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('campaignId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "deleteCampaign", null);
__decorate([
    (0, common_1.Get)(':id/iiko-settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Get iiko integration settings' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'iiko settings retrieved' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "getIikoSettings", null);
__decorate([
    (0, common_1.Put)(':id/iiko-settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Update iiko integration settings' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'iiko settings updated' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.IikoSettingsDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "updateIikoSettings", null);
__decorate([
    (0, common_1.Post)(':id/iiko-sync'),
    (0, swagger_1.ApiOperation)({ summary: 'Sync menu items from iiko' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Menu sync initiated', type: restaurant_dto_1.IikoSyncResponseDto }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "syncIikoMenu", null);
__decorate([
    (0, common_1.Put)(':id/settings'),
    (0, swagger_1.ApiOperation)({ summary: 'Update restaurant settings' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Restaurant settings updated' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.UpdateRestaurantSettingsDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "updateRestaurantSettings", null);
__decorate([
    (0, common_1.Get)(':id/admins'),
    (0, swagger_1.ApiOperation)({ summary: 'Get restaurant admins' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Restaurant admins retrieved' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "getRestaurantAdmins", null);
__decorate([
    (0, common_1.Post)(':id/admins'),
    (0, swagger_1.ApiOperation)({ summary: 'Add restaurant admin' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Restaurant admin added' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.AddRestaurantAdminDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "addRestaurantAdmin", null);
__decorate([
    (0, common_1.Delete)(':id/admins'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove restaurant admin' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Restaurant admin removed' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, restaurant_dto_1.RemoveRestaurantAdminDto]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "removeRestaurantAdmin", null);
__decorate([
    (0, common_1.Post)(':id/iiko-test'),
    (0, swagger_1.ApiOperation)({ summary: 'Test iiko connection' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Connection test completed' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RestaurantController.prototype, "testIikoConnection", null);
exports.RestaurantController = RestaurantController = __decorate([
    (0, swagger_1.ApiTags)('Restaurant Admin'),
    (0, common_1.Controller)('restaurant'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_guard_1.Roles)(user_role_enum_1.UserRole.RESTAURANT_ADMIN),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [restaurant_service_1.RestaurantService])
], RestaurantController);
//# sourceMappingURL=restaurant.controller.js.map