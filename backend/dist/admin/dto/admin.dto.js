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
exports.UpdateUserDto = exports.CreateUserDto = exports.UserActivityReportDto = exports.FinancialSummaryDto = exports.RestaurantModerationDto = exports.RestaurantModerationSummaryDto = exports.UserManagementDto = exports.UserSummaryDto = exports.PlatformAnalyticsDto = exports.UpdateRestaurantStatusDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
class UpdateRestaurantStatusDto {
}
exports.UpdateRestaurantStatusDto = UpdateRestaurantStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'New restaurant status',
        enum: user_role_enum_1.RestaurantStatus
    }),
    (0, class_validator_1.IsEnum)(user_role_enum_1.RestaurantStatus),
    __metadata("design:type", String)
], UpdateRestaurantStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Admin comment', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRestaurantStatusDto.prototype, "comment", void 0);
class PlatformAnalyticsDto {
}
exports.PlatformAnalyticsDto = PlatformAnalyticsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Analytics period start' }),
    __metadata("design:type", Date)
], PlatformAnalyticsDto.prototype, "period_start", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Analytics period end' }),
    __metadata("design:type", Date)
], PlatformAnalyticsDto.prototype, "period_end", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total registered users' }),
    __metadata("design:type", Number)
], PlatformAnalyticsDto.prototype, "total_users", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total verified restaurants' }),
    __metadata("design:type", Number)
], PlatformAnalyticsDto.prototype, "total_restaurants", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total confirmed transactions' }),
    __metadata("design:type", Number)
], PlatformAnalyticsDto.prototype, "total_transactions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total platform revenue' }),
    __metadata("design:type", Number)
], PlatformAnalyticsDto.prototype, "total_revenue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'New users in period' }),
    __metadata("design:type", Number)
], PlatformAnalyticsDto.prototype, "new_users_period", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'New restaurants in period' }),
    __metadata("design:type", Number)
], PlatformAnalyticsDto.prototype, "new_restaurants_period", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Active users in period' }),
    __metadata("design:type", Number)
], PlatformAnalyticsDto.prototype, "active_users_period", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Top performing restaurants' }),
    __metadata("design:type", Array)
], PlatformAnalyticsDto.prototype, "top_restaurants", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Popular cuisine types' }),
    __metadata("design:type", Array)
], PlatformAnalyticsDto.prototype, "top_cuisines", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Conversion rate metrics' }),
    __metadata("design:type", Object)
], PlatformAnalyticsDto.prototype, "conversion_metrics", void 0);
class UserSummaryDto {
}
exports.UserSummaryDto = UserSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User ID' }),
    __metadata("design:type", String)
], UserSummaryDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Telegram ID', required: false }),
    __metadata("design:type", Number)
], UserSummaryDto.prototype, "telegram_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Email', required: false }),
    __metadata("design:type", String)
], UserSummaryDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'First name' }),
    __metadata("design:type", String)
], UserSummaryDto.prototype, "first_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Last name', required: false }),
    __metadata("design:type", String)
], UserSummaryDto.prototype, "last_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Username', required: false }),
    __metadata("design:type", String)
], UserSummaryDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User role' }),
    __metadata("design:type", String)
], UserSummaryDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is account active' }),
    __metadata("design:type", Boolean)
], UserSummaryDto.prototype, "is_active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Account creation date' }),
    __metadata("design:type", Date)
], UserSummaryDto.prototype, "created_at", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Last activity date', required: false }),
    __metadata("design:type", Date)
], UserSummaryDto.prototype, "last_active_at", void 0);
class UserManagementDto {
}
exports.UserManagementDto = UserManagementDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of users', type: [UserSummaryDto] }),
    __metadata("design:type", Array)
], UserManagementDto.prototype, "users", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total user count' }),
    __metadata("design:type", Number)
], UserManagementDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Current page' }),
    __metadata("design:type", Number)
], UserManagementDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Items per page' }),
    __metadata("design:type", Number)
], UserManagementDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total pages' }),
    __metadata("design:type", Number)
], UserManagementDto.prototype, "total_pages", void 0);
class RestaurantModerationSummaryDto {
}
exports.RestaurantModerationSummaryDto = RestaurantModerationSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant ID' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant name' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant description' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cuisine type' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "cuisine_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Address' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Phone number' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Email' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Current status' }),
    __metadata("design:type", String)
], RestaurantModerationSummaryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Rating' }),
    __metadata("design:type", Number)
], RestaurantModerationSummaryDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Review count' }),
    __metadata("design:type", Number)
], RestaurantModerationSummaryDto.prototype, "review_count", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Images' }),
    __metadata("design:type", Array)
], RestaurantModerationSummaryDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Owner information', required: false }),
    __metadata("design:type", Object)
], RestaurantModerationSummaryDto.prototype, "owner", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Creation date' }),
    __metadata("design:type", Date)
], RestaurantModerationSummaryDto.prototype, "created_at", void 0);
class RestaurantModerationDto {
}
exports.RestaurantModerationDto = RestaurantModerationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of restaurants', type: [RestaurantModerationSummaryDto] }),
    __metadata("design:type", Array)
], RestaurantModerationDto.prototype, "restaurants", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total restaurant count' }),
    __metadata("design:type", Number)
], RestaurantModerationDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Current page' }),
    __metadata("design:type", Number)
], RestaurantModerationDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Items per page' }),
    __metadata("design:type", Number)
], RestaurantModerationDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total pages' }),
    __metadata("design:type", Number)
], RestaurantModerationDto.prototype, "total_pages", void 0);
class FinancialSummaryDto {
}
exports.FinancialSummaryDto = FinancialSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total number of transactions' }),
    __metadata("design:type", Number)
], FinancialSummaryDto.prototype, "total_transactions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Gross revenue before discounts' }),
    __metadata("design:type", Number)
], FinancialSummaryDto.prototype, "gross_revenue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Net revenue after discounts' }),
    __metadata("design:type", Number)
], FinancialSummaryDto.prototype, "net_revenue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total discount amount' }),
    __metadata("design:type", Number)
], FinancialSummaryDto.prototype, "total_discounts", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Average order value' }),
    __metadata("design:type", Number)
], FinancialSummaryDto.prototype, "avg_order_value", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Platform commission earned' }),
    __metadata("design:type", Number)
], FinancialSummaryDto.prototype, "platform_commission", void 0);
class UserActivityReportDto {
}
exports.UserActivityReportDto = UserActivityReportDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Report period start' }),
    __metadata("design:type", Date)
], UserActivityReportDto.prototype, "period_start", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Report period end' }),
    __metadata("design:type", Date)
], UserActivityReportDto.prototype, "period_end", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Daily activity breakdown' }),
    __metadata("design:type", Array)
], UserActivityReportDto.prototype, "activity_data", void 0);
class CreateUserDto {
}
exports.CreateUserDto = CreateUserDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User email' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User password' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'First name' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "first_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Last name' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserDto.prototype, "last_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User role' }),
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserRole),
    __metadata("design:type", String)
], CreateUserDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is account active' }),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateUserDto.prototype, "is_active", void 0);
class UpdateUserDto {
}
exports.UpdateUserDto = UpdateUserDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User email', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'First name', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "first_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Last name', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "last_name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User role', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(user_role_enum_1.UserRole),
    __metadata("design:type", String)
], UpdateUserDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is account active', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateUserDto.prototype, "is_active", void 0);
//# sourceMappingURL=admin.dto.js.map