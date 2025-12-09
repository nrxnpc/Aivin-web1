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
exports.RestaurantInviteDto = exports.InviteResponseDto = exports.VisitHistoryDto = exports.UserStatsDto = exports.RestaurantSummaryDto = exports.SwipeActionDto = exports.GetInvitesDto = exports.LocationDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class LocationDto {
}
exports.LocationDto = LocationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Latitude' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], LocationDto.prototype, "lat", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Longitude' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], LocationDto.prototype, "lon", void 0);
class GetInvitesDto {
}
exports.GetInvitesDto = GetInvitesDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User location', type: LocationDto, required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", LocationDto)
], GetInvitesDto.prototype, "location", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Minimum budget', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GetInvitesDto.prototype, "budget_min", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Maximum budget', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GetInvitesDto.prototype, "budget_max", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Preferred cuisines', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], GetInvitesDto.prototype, "cuisines", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Maximum distance in meters', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GetInvitesDto.prototype, "max_distance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Number of people', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GetInvitesDto.prototype, "people_count", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Time slot', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetInvitesDto.prototype, "time_slot", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Number of recommendations', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GetInvitesDto.prototype, "limit", void 0);
class SwipeActionDto {
}
exports.SwipeActionDto = SwipeActionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SwipeActionDto.prototype, "restaurant_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Swipe direction', enum: ['left', 'right'] }),
    (0, class_validator_1.IsEnum)(['left', 'right']),
    __metadata("design:type", String)
], SwipeActionDto.prototype, "direction", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Session ID', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SwipeActionDto.prototype, "session_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional metadata', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], SwipeActionDto.prototype, "metadata", void 0);
class RestaurantSummaryDto {
}
exports.RestaurantSummaryDto = RestaurantSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant ID' }),
    __metadata("design:type", String)
], RestaurantSummaryDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant name' }),
    __metadata("design:type", String)
], RestaurantSummaryDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cuisine type' }),
    __metadata("design:type", String)
], RestaurantSummaryDto.prototype, "cuisine_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Rating' }),
    __metadata("design:type", Number)
], RestaurantSummaryDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Review count' }),
    __metadata("design:type", Number)
], RestaurantSummaryDto.prototype, "review_count", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Price range (1-4)' }),
    __metadata("design:type", Number)
], RestaurantSummaryDto.prototype, "price_range", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Address' }),
    __metadata("design:type", String)
], RestaurantSummaryDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Images' }),
    __metadata("design:type", Array)
], RestaurantSummaryDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Features' }),
    __metadata("design:type", Object)
], RestaurantSummaryDto.prototype, "features", void 0);
class UserStatsDto {
}
exports.UserStatsDto = UserStatsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total restaurant visits' }),
    __metadata("design:type", Number)
], UserStatsDto.prototype, "total_visits", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Number of favorite places' }),
    __metadata("design:type", Number)
], UserStatsDto.prototype, "favorite_places", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total savings in rubles' }),
    __metadata("design:type", Number)
], UserStatsDto.prototype, "total_savings", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Swipe statistics' }),
    __metadata("design:type", Object)
], UserStatsDto.prototype, "swipe_stats", void 0);
class VisitHistoryDto {
}
exports.VisitHistoryDto = VisitHistoryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Transaction ID' }),
    __metadata("design:type", String)
], VisitHistoryDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant information', type: RestaurantSummaryDto }),
    __metadata("design:type", RestaurantSummaryDto)
], VisitHistoryDto.prototype, "restaurant", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total amount paid' }),
    __metadata("design:type", Number)
], VisitHistoryDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Discount amount' }),
    __metadata("design:type", Number)
], VisitHistoryDto.prototype, "discount_amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Currency' }),
    __metadata("design:type", String)
], VisitHistoryDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Visit date' }),
    __metadata("design:type", Date)
], VisitHistoryDto.prototype, "visit_date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Ordered items' }),
    __metadata("design:type", Array)
], VisitHistoryDto.prototype, "items", void 0);
class InviteResponseDto {
}
exports.InviteResponseDto = InviteResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'User ID' }),
    __metadata("design:type", String)
], InviteResponseDto.prototype, "user_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Request ID' }),
    __metadata("design:type", String)
], InviteResponseDto.prototype, "request_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant invites' }),
    __metadata("design:type", Array)
], InviteResponseDto.prototype, "invites", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total available restaurants' }),
    __metadata("design:type", Number)
], InviteResponseDto.prototype, "total_count", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Applied filters' }),
    __metadata("design:type", Object)
], InviteResponseDto.prototype, "filters_applied", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Generation timestamp' }),
    __metadata("design:type", Date)
], InviteResponseDto.prototype, "generated_at", void 0);
class RestaurantInviteDto {
}
exports.RestaurantInviteDto = RestaurantInviteDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant ID' }),
    __metadata("design:type", String)
], RestaurantInviteDto.prototype, "restaurant_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant name' }),
    __metadata("design:type", String)
], RestaurantInviteDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cuisine type' }),
    __metadata("design:type", String)
], RestaurantInviteDto.prototype, "cuisine_type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Rating' }),
    __metadata("design:type", Number)
], RestaurantInviteDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Review count' }),
    __metadata("design:type", Number)
], RestaurantInviteDto.prototype, "review_count", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Distance in meters' }),
    __metadata("design:type", Number)
], RestaurantInviteDto.prototype, "distance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Price range (1-4)' }),
    __metadata("design:type", Number)
], RestaurantInviteDto.prototype, "price_range", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Images' }),
    __metadata("design:type", Array)
], RestaurantInviteDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Address' }),
    __metadata("design:type", String)
], RestaurantInviteDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Coordinates (lat,lon)', required: false }),
    __metadata("design:type", String)
], RestaurantInviteDto.prototype, "coordinates", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Recommendation score' }),
    __metadata("design:type", Number)
], RestaurantInviteDto.prototype, "score", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Recommendation reasons' }),
    __metadata("design:type", Array)
], RestaurantInviteDto.prototype, "reasons", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Special offer', required: false }),
    __metadata("design:type", Object)
], RestaurantInviteDto.prototype, "special_offer", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Is restaurant open' }),
    __metadata("design:type", Boolean)
], RestaurantInviteDto.prototype, "is_open", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant features' }),
    __metadata("design:type", Object)
], RestaurantInviteDto.prototype, "features", void 0);
//# sourceMappingURL=user.dto.js.map