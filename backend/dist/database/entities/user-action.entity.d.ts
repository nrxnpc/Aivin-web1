import { ActionType } from '../../common/enums/user-role.enum';
import { User } from './user.entity';
import { Restaurant } from './restaurant.entity';
import { MenuItem } from './menu-item.entity';
import { Campaign } from './campaign.entity';
export declare class UserAction {
    id: string;
    action_type: ActionType;
    metadata: Record<string, any>;
    session_id: string;
    ip_address: string;
    user_agent: string;
    created_at: Date;
    user: User;
    restaurant: Restaurant;
    menu_item: MenuItem;
    campaign: Campaign;
}
