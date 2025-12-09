import { User } from './user.entity';
import { Restaurant } from './restaurant.entity';
import { Campaign } from './campaign.entity';
export declare class Transaction {
    id: string;
    amount: number;
    discount_amount: number;
    final_amount: number;
    currency: string;
    status: string;
    payment_method: string;
    payment_id: string;
    tinkoff_payment_id: string;
    items: any[];
    metadata: Record<string, any>;
    confirmed_at: Date;
    created_at: Date;
    updated_at: Date;
    user: User;
    restaurant: Restaurant;
    campaign: Campaign;
}
