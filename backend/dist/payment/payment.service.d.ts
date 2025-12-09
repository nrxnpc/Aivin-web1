import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Transaction } from '../database/entities/transaction.entity';
import { User } from '../database/entities/user.entity';
import { Restaurant } from '../database/entities/restaurant.entity';
import { Campaign } from '../database/entities/campaign.entity';
import { CreatePaymentDto, PaymentStatusDto, PaymentCallbackDto } from './dto/payment.dto';
export declare class PaymentService {
    private transactionRepository;
    private userRepository;
    private restaurantRepository;
    private campaignRepository;
    private configService;
    constructor(transactionRepository: Repository<Transaction>, userRepository: Repository<User>, restaurantRepository: Repository<Restaurant>, campaignRepository: Repository<Campaign>, configService: ConfigService);
    createPayment(userId: string, createDto: CreatePaymentDto): Promise<{
        Success: boolean;
        ErrorCode: string;
        PaymentId: string;
        PaymentURL: string;
        Amount: number;
        OriginalAmount: number;
        DiscountAmount: number;
        OrderId: string;
        Status: string;
    }>;
    getPaymentStatus(paymentId: string): Promise<PaymentStatusDto>;
    handlePaymentCallback(callbackDto: PaymentCallbackDto): Promise<{
        Success: boolean;
        ErrorCode: string;
        Message: string;
    }>;
    getPaymentHistory(userId: string): Promise<{
        id: string;
        payment_id: string;
        restaurant: {
            id: string;
            name: string;
        };
        amount: number;
        discount_amount: number;
        final_amount: number;
        currency: string;
        status: string;
        payment_method: string;
        items: any[];
        created_at: Date;
        confirmed_at: Date;
        campaign: {
            id: string;
            name: string;
            discount_type: string;
            discount_value: number;
        };
    }[]>;
    simulatePaymentCompletion(paymentId: string, success?: boolean): Promise<{
        success: boolean;
        message: string;
        transaction_id: string;
        status: string;
    }>;
    private calculateDiscount;
    private generateMockPaymentId;
    private generateMockPaymentUrl;
    private getMockPaymentStatus;
}
