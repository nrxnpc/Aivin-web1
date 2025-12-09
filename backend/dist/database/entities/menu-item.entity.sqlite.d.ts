import { Restaurant } from './restaurant.entity';
export declare class MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    original_price: number;
    ingredients: string[];
    allergens: string[];
    nutritional_info: Record<string, any>;
    images: string[];
    is_available: boolean;
    is_featured: boolean;
    preparation_time: number;
    sort_order: number;
    created_at: string;
    updated_at: string;
    restaurant: Restaurant;
}
