import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { firstValueFrom } from 'rxjs';

import { Restaurant } from '../database/entities/restaurant.entity';
import { MenuItem } from '../database/entities/menu-item.entity';

@Injectable()
export class IikoService {
  private readonly logger = new Logger(IikoService.name);

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
    @InjectRepository(MenuItem)
    private menuItemRepository: Repository<MenuItem>,
  ) {}

  /**
   * Authenticate with iiko API and get access token
   */
  async authenticate(apiKey: string): Promise<string> {
    try {
      const response = await firstValueFrom(
        this.httpService.post('https://api-ru.iiko.services/api/1/access_token', {
          apiLogin: apiKey,
        }),
      );

      return response.data.token;
    } catch (error) {
      this.logger.error('iiko authentication failed', error);
      throw new BadRequestException('Failed to authenticate with iiko API');
    }
  }

  /**
   * Get organizations from iiko
   */
  async getOrganizations(token: string): Promise<any[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.post('https://api-ru.iiko.services/api/1/organizations', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      return response.data.organizations;
    } catch (error) {
      this.logger.error('Failed to get iiko organizations', error);
      throw new BadRequestException('Failed to get iiko organizations');
    }
  }

  /**
   * Get menu from iiko
   */
  async getMenu(token: string, organizationId: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.post('https://api-ru.iiko.services/api/1/nomenclature', {
          organizationId,
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      return response.data;
    } catch (error) {
      this.logger.error('Failed to get iiko menu', error);
      throw new BadRequestException('Failed to get iiko menu');
    }
  }

  /**
   * Sync menu items from iiko to local database
   */
  async syncMenuItems(restaurantId: string): Promise<{ itemsSynced: number; lastSync: Date }> {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new BadRequestException('Restaurant not found');
    }

    if (!restaurant.iiko_enabled || !restaurant.iiko_api_key || !restaurant.iiko_organization_id) {
      throw new BadRequestException('iiko integration not properly configured');
    }

    try {
      // Authenticate with iiko
      const token = await this.authenticate(restaurant.iiko_api_key);
      
      // Get menu from iiko
      const menu = await this.getMenu(token, restaurant.iiko_organization_id);
      
      // Sync menu items
      let itemsSynced = 0;
      
      if (menu && menu.products) {
        // Clear existing menu items for this restaurant
        await this.menuItemRepository.delete({ restaurant: { id: restaurantId } });
        
        // Create new menu items from iiko data
        for (const product of menu.products) {
          const menuItem = this.menuItemRepository.create({
            name: product.name,
            description: product.description || '',
            price: product.price || 0,
            is_available: product.isActive !== false,
            sort_order: product.num || 0,
            restaurant: { id: restaurantId },
            images: product.imageUrls || [],
          });
          
          await this.menuItemRepository.save(menuItem);
          itemsSynced++;
        }
      }
      
      // Update last sync timestamp
      const lastSync = new Date();
      await this.restaurantRepository.update(restaurantId, {
        iiko_last_sync: lastSync,
        iiko_sync_status: 'success',
      });
      
      return { itemsSynced, lastSync };
    } catch (error) {
      // Update sync status to error
      await this.restaurantRepository.update(restaurantId, {
        iiko_sync_status: 'error',
      });
      
      this.logger.error(`Failed to sync menu items for restaurant ${restaurantId}`, error);
      throw new BadRequestException('Failed to sync menu items from iiko');
    }
  }

  /**
   * Test iiko connection
   */
  async testConnection(apiKey: string, organizationId: string): Promise<boolean> {
    try {
      const token = await this.authenticate(apiKey);
      await this.getOrganizations(token);
      return true;
    } catch (error) {
      this.logger.error('iiko connection test failed', error);
      return false;
    }
  }
}