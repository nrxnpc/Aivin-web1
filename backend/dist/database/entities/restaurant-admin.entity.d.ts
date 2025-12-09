import { User } from './user.entity';
import { Restaurant } from './restaurant.entity';
export declare class RestaurantAdmin {
    id: string;
    user_id: string;
    restaurant_id: string;
    permissions: Record<string, any>;
    created_at: Date;
    user: User;
    restaurant: Restaurant;
}
