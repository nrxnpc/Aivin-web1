"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const admin_controller_1 = require("./admin.controller");
const admin_service_1 = require("./admin.service");
const user_entity_1 = require("../database/entities/user.entity");
const restaurant_entity_1 = require("../database/entities/restaurant.entity");
const menu_item_entity_1 = require("../database/entities/menu-item.entity");
const campaign_entity_1 = require("../database/entities/campaign.entity");
const user_action_entity_1 = require("../database/entities/user-action.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const campaign_entity_2 = require("../database/entities/campaign.entity");
const restaurant_admin_entity_1 = require("../database/entities/restaurant-admin.entity");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                restaurant_entity_1.Restaurant,
                menu_item_entity_1.MenuItem,
                campaign_entity_1.Campaign,
                user_action_entity_1.UserAction,
                transaction_entity_1.Transaction,
                campaign_entity_2.Review,
                restaurant_admin_entity_1.RestaurantAdmin,
            ]),
        ],
        controllers: [admin_controller_1.AdminController],
        providers: [admin_service_1.AdminService],
        exports: [admin_service_1.AdminService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map