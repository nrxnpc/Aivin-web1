export declare class CreatePaymentDto {
    restaurant_id: string;
    amount: number;
    description: string;
    campaign_id?: string;
    items?: any[];
}
export declare class PaymentStatusDto {
    Success: boolean;
    ErrorCode: string;
    PaymentId: string;
    OrderId: string;
    Status: string;
    Amount: number;
}
export declare class PaymentCallbackDto {
    PaymentId: string;
    Status: string;
    OrderId: string;
    Amount: number;
    Success: boolean;
    ErrorCode: string;
}
