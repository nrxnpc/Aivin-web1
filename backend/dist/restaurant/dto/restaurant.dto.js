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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RemoveRestaurantAdminDto = exports.AddRestaurantAdminDto = exports.UpdateRestaurantSettingsDto = exports.IikoSyncResponseDto = exports.IikoSettingsDto = exports.RestaurantAnalyticsDto = exports.DashboardStatsDto = exports.UpdateCampaignDto = exports.CreateCampaignDto = exports.UpdateMenuItemDto = exports.CreateMenuItemDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateMenuItemDto {
}
exports.CreateMenuItemDto = CreateMenuItemDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Menu item name' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateMenuItemDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Menu item description', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateMenuItemDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Price in rubles' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateMenuItemDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Original price (for discounts)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateMenuItemDto.prototype, "original_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Ingredients list', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateMenuItemDto.prototype, "ingredients", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Allergens list', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateMenuItemDto.prototype, "allergens", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Images URLs', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateMenuItemDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is item available', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateMenuItemDto.prototype, "is_available", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is featured item', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateMenuItemDto.prototype, "is_featured", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Preparation time in minutes', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateMenuItemDto.prototype, "preparation_time", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Sort order', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateMenuItemDto.prototype, "sort_order", void 0);
class UpdateMenuItemDto {
}
exports.UpdateMenuItemDto = UpdateMenuItemDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Menu item name', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateMenuItemDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Menu item description', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateMenuItemDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Price in rubles', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateMenuItemDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Original price (for discounts)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateMenuItemDto.prototype, "original_price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Ingredients list', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateMenuItemDto.prototype, "ingredients", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Allergens list', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateMenuItemDto.prototype, "allergens", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Images URLs', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateMenuItemDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is item available', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateMenuItemDto.prototype, "is_available", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is featured item', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateMenuItemDto.prototype, "is_featured", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Preparation time in minutes', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateMenuItemDto.prototype, "preparation_time", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Sort order', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateMenuItemDto.prototype, "sort_order", void 0);
class CreateCampaignDto {
}
exports.CreateCampaignDto = CreateCampaignDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign name' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign description', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount type', enum: ['percentage', 'fixed_amount', 'combo_deal'] }),
    (0, class_validator_1.IsEnum)(['percentage', 'fixed_amount', 'combo_deal']),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "discount_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount value' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCampaignDto.prototype, "discount_value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Minimum order amount', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCampaignDto.prototype, "min_order_amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Maximum discount amount', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCampaignDto.prototype, "max_discount_amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Target menu item IDs', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateCampaignDto.prototype, "menu_items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign start date', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "starts_at", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign end date', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateCampaignDto.prototype, "ends_at", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Usage limit', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateCampaignDto.prototype, "usage_limit", void 0);
class UpdateCampaignDto {
}
exports.UpdateCampaignDto = UpdateCampaignDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign name', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign description', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCampaignDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount type', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['percentage', 'fixed_amount', 'combo_deal']),
    __metadata("design:type", String)
], UpdateCampaignDto.prototype, "discount_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount value', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateCampaignDto.prototype, "discount_value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign status', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['draft', 'active', 'paused', 'expired']),
    __metadata("design:type", String)
], UpdateCampaignDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign start date', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateCampaignDto.prototype, "starts_at", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign end date', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], UpdateCampaignDto.prototype, "ends_at", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Usage limit', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdateCampaignDto.prototype, "usage_limit", void 0);
class DashboardStatsDto {
}
exports.DashboardStatsDto = DashboardStatsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant ID' }),
    __metadata("design:type", String)
], DashboardStatsDto.prototype, "restaurant_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant name' }),
    __metadata("design:type", String)
], DashboardStatsDto.prototype, "restaurant_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total views' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "total_views", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Weekly views' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "weekly_views", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total right swipes' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "total_swipes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Weekly right swipes' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "weekly_swipes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total bookings' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "total_bookings", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Weekly bookings' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "weekly_bookings", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total revenue' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "total_revenue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Weekly revenue' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "weekly_revenue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Conversion rate percentage' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "conversion_rate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant rating' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Review count' }),
    __metadata("design:type", Number)
], DashboardStatsDto.prototype, "review_count", void 0);
class RestaurantAnalyticsDto {
}
exports.RestaurantAnalyticsDto = RestaurantAnalyticsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant ID' }),
    __metadata("design:type", String)
], RestaurantAnalyticsDto.prototype, "restaurant_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Period start date' }),
    __metadata("design:type", Date)
], RestaurantAnalyticsDto.prototype, "period_start", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Period end date' }),
    __metadata("design:type", Date)
], RestaurantAnalyticsDto.prototype, "period_end", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Daily views data' }),
    __metadata("design:type", Array)
], RestaurantAnalyticsDto.prototype, "daily_views", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Hourly distribution' }),
    __metadata("design:type", Object)
], RestaurantAnalyticsDto.prototype, "hourly_distribution", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Top performing menu items' }),
    __metadata("design:type", Array)
], RestaurantAnalyticsDto.prototype, "top_menu_items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign performance metrics' }),
    __metadata("design:type", Array)
], RestaurantAnalyticsDto.prototype, "campaign_performance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User demographics' }),
    __metadata("design:type", Object)
], RestaurantAnalyticsDto.prototype, "user_demographics", void 0);
class IikoSettingsDto {
}
exports.IikoSettingsDto = IikoSettingsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Enable iiko integration', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], IikoSettingsDto.prototype, "iiko_enabled", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'iiko API key', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], IikoSettingsDto.prototype, "iiko_api_key", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'iiko Organization ID', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], IikoSettingsDto.prototype, "iiko_organization_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'iiko Terminal ID', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], IikoSettingsDto.prototype, "iiko_terminal_id", void 0);
class IikoSyncResponseDto {
}
exports.IikoSyncResponseDto = IikoSyncResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Sync status' }),
    __metadata("design:type", String)
], IikoSyncResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Sync message' }),
    __metadata("design:type", String)
], IikoSyncResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Number of items synced', required: false }),
    __metadata("design:type", Number)
], IikoSyncResponseDto.prototype, "items_synced", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Last sync timestamp', required: false }),
    __metadata("design:type", Date)
], IikoSyncResponseDto.prototype, "last_sync", void 0);
class UpdateRestaurantSettingsDto {
}
exports.UpdateRestaurantSettingsDto = UpdateRestaurantSettingsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant name', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRestaurantSettingsDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant address', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRestaurantSettingsDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant coordinates (lat,lon)', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRestaurantSettingsDto.prototype, "coordinates", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant images', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], UpdateRestaurantSettingsDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cuisine type', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRestaurantSettingsDto.prototype, "cuisine_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Phone number', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRestaurantSettingsDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Email address', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRestaurantSettingsDto.prototype, "email", void 0);
class AddRestaurantAdminDto {
}
exports.AddRestaurantAdminDto = AddRestaurantAdminDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User ID to add as admin' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AddRestaurantAdminDto.prototype, "user_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Admin permissions', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], AddRestaurantAdminDto.prototype, "permissions", void 0);
class RemoveRestaurantAdminDto {
}
exports.RemoveRestaurantAdminDto = RemoveRestaurantAdminDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant admin ID to remove' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RemoveRestaurantAdminDto.prototype, "restaurant_admin_id", void 0);
//# sourceMappingURL=restaurant.dto.js.map