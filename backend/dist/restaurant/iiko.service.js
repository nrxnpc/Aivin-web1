"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var IikoService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IikoService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const rxjs_1 = require("rxjs");
const restaurant_entity_1 = require("../database/entities/restaurant.entity");
const menu_item_entity_1 = require("../database/entities/menu-item.entity");
let IikoService = IikoService_1 = class IikoService {
    constructor(httpService, restaurantRepository, menuItemRepository) {
        this.httpService = httpService;
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.logger = new common_1.Logger(IikoService_1.name);
    }
    async authenticate(apiKey) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api-ru.iiko.services/api/1/access_token', {
                apiLogin: apiKey,
            }));
            return response.data.token;
        }
        catch (error) {
            this.logger.error('iiko authentication failed', error);
            throw new common_1.BadRequestException('Failed to authenticate with iiko API');
        }
    }
    async getOrganizations(token) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api-ru.iiko.services/api/1/organizations', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }));
            return response.data.organizations;
        }
        catch (error) {
            this.logger.error('Failed to get iiko organizations', error);
            throw new common_1.BadRequestException('Failed to get iiko organizations');
        }
    }
    async getMenu(token, organizationId) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post('https://api-ru.iiko.services/api/1/nomenclature', {
                organizationId,
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }));
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to get iiko menu', error);
            throw new common_1.BadRequestException('Failed to get iiko menu');
        }
    }
    async syncMenuItems(restaurantId) {
        const restaurant = await this.restaurantRepository.findOne({
            where: { id: restaurantId },
        });
        if (!restaurant) {
            throw new common_1.BadRequestException('Restaurant not found');
        }
        if (!restaurant.iiko_enabled || !restaurant.iiko_api_key || !restaurant.iiko_organization_id) {
            throw new common_1.BadRequestException('iiko integration not properly configured');
        }
        try {
            const token = await this.authenticate(restaurant.iiko_api_key);
            const menu = await this.getMenu(token, restaurant.iiko_organization_id);
            let itemsSynced = 0;
            if (menu && menu.products) {
                await this.menuItemRepository.delete({ restaurant: { id: restaurantId } });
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
            const lastSync = new Date();
            await this.restaurantRepository.update(restaurantId, {
                iiko_last_sync: lastSync,
                iiko_sync_status: 'success',
            });
            return { itemsSynced, lastSync };
        }
        catch (error) {
            await this.restaurantRepository.update(restaurantId, {
                iiko_sync_status: 'error',
            });
            this.logger.error(`Failed to sync menu items for restaurant ${restaurantId}`, error);
            throw new common_1.BadRequestException('Failed to sync menu items from iiko');
        }
    }
    async testConnection(apiKey, organizationId) {
        try {
            const token = await this.authenticate(apiKey);
            await this.getOrganizations(token);
            return true;
        }
        catch (error) {
            this.logger.error('iiko connection test failed', error);
            return false;
        }
    }
};
exports.IikoService = IikoService;
exports.IikoService = IikoService = IikoService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(restaurant_entity_1.Restaurant)),
    __param(2, (0, typeorm_1.InjectRepository)(menu_item_entity_1.MenuItem)),
    __metadata("design:paramtypes", [axios_1.HttpService,
        typeorm_2.Repository,
        typeorm_2.Repository])
], IikoService);
//# sourceMappingURL=iiko.service.js.map