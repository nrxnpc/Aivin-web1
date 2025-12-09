import { CampaignStatus } from '../../common/enums/user-role.enum';
import { Restaurant } from './restaurant.entity';
import { User } from './user.entity';
import { Transaction } from './transaction.entity';
export declare class Campaign {
    id: string;
    name: string;
    description: string;
    discount_type: string;
    discount_value: number;
    min_order_amount: number;
    max_discount_amount: number;
    menu_items: string[];
    target_audience: Record<string, any>;
    status: CampaignStatus;
    starts_at: Date;
    ends_at: Date;
    usage_limit: number;
    usage_count: number;
    created_at: Date;
    updated_at: Date;
    restaurant: Restaurant;
    created_by: User;
}
export declare class Review {
    id: string;
    rating: number;
    comment: string;
    images: string[];
    is_verified: boolean;
    is_moderated: boolean;
    created_at: Date;
    updated_at: Date;
    user: User;
    restaurant: Restaurant;
    transaction: Transaction;
    moderated_by: User;
}
