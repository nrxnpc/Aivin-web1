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
exports.PaymentCallbackDto = exports.PaymentStatusDto = exports.CreatePaymentDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreatePaymentDto {
}
exports.CreatePaymentDto = CreatePaymentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Restaurant ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "restaurant_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order amount in rubles' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreatePaymentDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order description' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Campaign ID for discount', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "campaign_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order items', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreatePaymentDto.prototype, "items", void 0);
class PaymentStatusDto {
}
exports.PaymentStatusDto = PaymentStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Request success status' }),
    __metadata("design:type", Boolean)
], PaymentStatusDto.prototype, "Success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Error code' }),
    __metadata("design:type", String)
], PaymentStatusDto.prototype, "ErrorCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Tinkoff payment ID' }),
    __metadata("design:type", String)
], PaymentStatusDto.prototype, "PaymentId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order ID' }),
    __metadata("design:type", String)
], PaymentStatusDto.prototype, "OrderId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payment status' }),
    __metadata("design:type", String)
], PaymentStatusDto.prototype, "Status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Amount in kopecks' }),
    __metadata("design:type", Number)
], PaymentStatusDto.prototype, "Amount", void 0);
class PaymentCallbackDto {
}
exports.PaymentCallbackDto = PaymentCallbackDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payment ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaymentCallbackDto.prototype, "PaymentId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payment status' }),
    (0, class_validator_1.IsEnum)(['NEW', 'FORM_SHOWED', 'AUTHORIZING', 'CONFIRMED', 'REJECTED', 'CANCELED']),
    __metadata("design:type", String)
], PaymentCallbackDto.prototype, "Status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order ID' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PaymentCallbackDto.prototype, "OrderId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Amount in kopecks' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PaymentCallbackDto.prototype, "Amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Success flag' }),
    __metadata("design:type", Boolean)
], PaymentCallbackDto.prototype, "Success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Error code' }),
    __metadata("design:type", String)
], PaymentCallbackDto.prototype, "ErrorCode", void 0);
//# sourceMappingURL=payment.dto.js.map