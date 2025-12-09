import { User } from './user.entity';
import { Restaurant } from './restaurant.entity';
export declare class Review {
    id: string;
    user_id: string;
    restaurant_id: string;
    rating: number;
    comment: string;
    images: string[];
    created_at: Date;
    updated_at: Date;
    user: User;
    restaurant: Restaurant;
}
