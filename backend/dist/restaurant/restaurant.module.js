"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RestaurantModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const axios_1 = require("@nestjs/axios");
const restaurant_controller_1 = require("./restaurant.controller");
const restaurant_service_1 = require("./restaurant.service");
const iiko_service_1 = require("./iiko.service");
const restaurant_entity_1 = require("../database/entities/restaurant.entity");
const menu_item_entity_1 = require("../database/entities/menu-item.entity");
const campaign_entity_1 = require("../database/entities/campaign.entity");
const user_action_entity_1 = require("../database/entities/user-action.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const user_entity_1 = require("../database/entities/user.entity");
const restaurant_admin_entity_1 = require("../database/entities/restaurant-admin.entity");
let RestaurantModule = class RestaurantModule {
};
exports.RestaurantModule = RestaurantModule;
exports.RestaurantModule = RestaurantModule = __decorate([
    (0, common_1.Module)({
        imports: [
            axios_1.HttpModule,
            typeorm_1.TypeOrmModule.forFeature([
                restaurant_entity_1.Restaurant,
                menu_item_entity_1.MenuItem,
                campaign_entity_1.Campaign,
                user_action_entity_1.UserAction,
                transaction_entity_1.Transaction,
                user_entity_1.User,
                restaurant_admin_entity_1.RestaurantAdmin,
            ]),
        ],
        controllers: [restaurant_controller_1.RestaurantController],
        providers: [restaurant_service_1.RestaurantService, iiko_service_1.IikoService],
        exports: [restaurant_service_1.RestaurantService, iiko_service_1.IikoService],
    })
], RestaurantModule);
//# sourceMappingURL=restaurant.module.js.map