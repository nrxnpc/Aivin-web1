import { User } from './user.entity';
import { Restaurant } from './restaurant.entity';
export declare class UserFavorite {
    id: string;
    created_at: Date;
    user: User;
    restaurant: Restaurant;
}
