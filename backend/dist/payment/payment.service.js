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
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const crypto = require("crypto");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const user_entity_1 = require("../database/entities/user.entity");
const restaurant_entity_1 = require("../database/entities/restaurant.entity");
const campaign_entity_1 = require("../database/entities/campaign.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let PaymentService = class PaymentService {
    constructor(transactionRepository, userRepository, restaurantRepository, campaignRepository, configService) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.campaignRepository = campaignRepository;
        this.configService = configService;
    }
    async createPayment(userId, createDto) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: createDto.restaurant_id },
        });
        if (!restaurant) {
            throw new common_1.BadRequestException('Restaurant not found');
        }
        let discountAmount = 0;
        let campaign = null;
        if (createDto.campaign_id) {
            campaign = await this.campaignRepository.findOne({
                where: { id: createDto.campaign_id, status: user_role_enum_1.CampaignStatus.ACTIVE },
            });
            if (campaign) {
                discountAmount = this.calculateDiscount(createDto.amount, campaign);
            }
        }
        const finalAmount = createDto.amount - discountAmount;
        const transaction = this.transactionRepository.create({
            user,
            restaurant,
            campaign,
            amount: createDto.amount,
            discount_amount: discountAmount,
            final_amount: finalAmount,
            currency: 'RUB',
            status: user_role_enum_1.TransactionStatus.PENDING,
            payment_method: 'tinkoff',
            items: createDto.items || [],
            metadata: {
                description: createDto.description,
                created_via: 'tinkoff_mock',
            },
        });
        const savedTransaction = await this.transactionRepository.save(transaction);
        const paymentId = this.generateMockPaymentId();
        const paymentUrl = this.generateMockPaymentUrl(paymentId);
        savedTransaction.tinkoff_payment_id = paymentId;
        await this.transactionRepository.save(savedTransaction);
        return {
            Success: true,
            ErrorCode: '0',
            PaymentId: paymentId,
            PaymentURL: paymentUrl,
            Amount: finalAmount * 100,
            OriginalAmount: createDto.amount * 100,
            DiscountAmount: discountAmount * 100,
            OrderId: savedTransaction.id,
            Status: 'NEW',
        };
    }
    async getPaymentStatus(paymentId) {
        const transaction = await this.transactionRepository.findOne({
            where: { tinkoff_payment_id: paymentId },
            relations: ['user', 'restaurant'],
        });
        if (!transaction) {
            throw new common_1.BadRequestException('Payment not found');
        }
        const mockStatus = this.getMockPaymentStatus(transaction);
        return {
            Success: true,
            ErrorCode: '0',
            PaymentId: paymentId,
            OrderId: transaction.id,
            Status: mockStatus,
            Amount: transaction.final_amount * 100,
        };
    }
    async handlePaymentCallback(callbackDto) {
        const transaction = await this.transactionRepository.findOne({
            where: { tinkoff_payment_id: callbackDto.PaymentId },
        });
        if (!transaction) {
            throw new common_1.BadRequestException('Transaction not found');
        }
        switch (callbackDto.Status) {
            case 'CONFIRMED':
                transaction.status = user_role_enum_1.TransactionStatus.CONFIRMED;
                transaction.confirmed_at = new Date();
                break;
            case 'REJECTED':
            case 'CANCELED':
                transaction.status = user_role_enum_1.TransactionStatus.FAILED;
                break;
            default:
                transaction.status = user_role_enum_1.TransactionStatus.PENDING;
        }
        await this.transactionRepository.save(transaction);
        return {
            Success: true,
            ErrorCode: '0',
            Message: 'Callback processed successfully',
        };
    }
    async getPaymentHistory(userId) {
        const transactions = await this.transactionRepository.find({
            where: { user: { id: userId } },
            relations: ['restaurant', 'campaign'],
            order: { created_at: 'DESC' },
            take: 50,
        });
        return transactions.map(transaction => ({
            id: transaction.id,
            payment_id: transaction.tinkoff_payment_id,
            restaurant: {
                id: transaction.restaurant.id,
                name: transaction.restaurant.name,
            },
            amount: transaction.amount,
            discount_amount: transaction.discount_amount,
            final_amount: transaction.final_amount,
            currency: transaction.currency,
            status: transaction.status,
            payment_method: transaction.payment_method,
            items: transaction.items,
            created_at: transaction.created_at,
            confirmed_at: transaction.confirmed_at,
            campaign: transaction.campaign ? {
                id: transaction.campaign.id,
                name: transaction.campaign.name,
                discount_type: transaction.campaign.discount_type,
                discount_value: transaction.campaign.discount_value,
            } : null,
        }));
    }
    async simulatePaymentCompletion(paymentId, success = true) {
        const transaction = await this.transactionRepository.findOne({
            where: { tinkoff_payment_id: paymentId },
        });
        if (!transaction) {
            throw new common_1.BadRequestException('Payment not found');
        }
        if (success) {
            transaction.status = user_role_enum_1.TransactionStatus.CONFIRMED;
            transaction.confirmed_at = new Date();
        }
        else {
            transaction.status = user_role_enum_1.TransactionStatus.FAILED;
        }
        await this.transactionRepository.save(transaction);
        return {
            success: true,
            message: `Payment ${success ? 'confirmed' : 'failed'}`,
            transaction_id: transaction.id,
            status: transaction.status,
        };
    }
    calculateDiscount(amount, campaign) {
        let discount = 0;
        switch (campaign.discount_type) {
            case 'percentage':
                discount = (amount * campaign.discount_value) / 100;
                break;
            case 'fixed_amount':
                discount = campaign.discount_value;
                break;
            case 'combo_deal':
                discount = campaign.discount_value;
                break;
        }
        if (campaign.max_discount_amount && discount > campaign.max_discount_amount) {
            discount = campaign.max_discount_amount;
        }
        return Math.min(discount, amount);
    }
    generateMockPaymentId() {
        return crypto.randomBytes(16).toString('hex').toUpperCase();
    }
    generateMockPaymentUrl(paymentId) {
        const baseUrl = this.configService.get('FRONTEND_URL', 'http://localhost:3000');
        return `${baseUrl}/payment/${paymentId}`;
    }
    getMockPaymentStatus(transaction) {
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        if (transaction.created_at < fiveMinutesAgo) {
            return 'CONFIRMED';
        }
        const random = Math.random();
        if (random < 0.7)
            return 'NEW';
        if (random < 0.9)
            return 'FORM_SHOWED';
        return 'CONFIRMED';
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(restaurant_entity_1.Restaurant)),
    __param(3, (0, typeorm_1.InjectRepository)(campaign_entity_1.Campaign)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        config_1.ConfigService])
], PaymentService);
//# sourceMappingURL=payment.service.js.map