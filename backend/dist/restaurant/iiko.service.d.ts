import { HttpService } from '@nestjs/axios';
import { Repository } from 'typeorm';
import { Restaurant } from '../database/entities/restaurant.entity';
import { MenuItem } from '../database/entities/menu-item.entity';
export declare class IikoService {
    private readonly httpService;
    private restaurantRepository;
    private menuItemRepository;
    private readonly logger;
    constructor(httpService: HttpService, restaurantRepository: Repository<Restaurant>, menuItemRepository: Repository<MenuItem>);
    authenticate(apiKey: string): Promise<string>;
    getOrganizations(token: string): Promise<any[]>;
    getMenu(token: string, organizationId: string): Promise<any>;
    syncMenuItems(restaurantId: string): Promise<{
        itemsSynced: number;
        lastSync: Date;
    }>;
    testConnection(apiKey: string, organizationId: string): Promise<boolean>;
}
