import { PaymentService } from './payment.service';
import { CreatePaymentDto, PaymentStatusDto, PaymentCallbackDto } from './dto/payment.dto';
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    createPayment(req: any, createDto: CreatePaymentDto): Promise<{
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
    handleCallback(callbackDto: PaymentCallbackDto): Promise<{
        Success: boolean;
        ErrorCode: string;
        Message: string;
    }>;
    getPaymentHistory(req: any): Promise<{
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
    simulatePayment(paymentId: string, success?: boolean): Promise<{
        success: boolean;
        message: string;
        transaction_id: string;
        status: string;
    }>;
}
