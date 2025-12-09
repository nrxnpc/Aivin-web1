import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';

import { RestaurantController } from './restaurant.controller';
import { RestaurantService } from './restaurant.service';
import { IikoService } from './iiko.service';

// Entities
import { Restaurant } from '../database/entities/restaurant.entity';
import { MenuItem } from '../database/entities/menu-item.entity';
import { Campaign } from '../database/entities/campaign.entity';
import { UserAction } from '../database/entities/user-action.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { User } from '../database/entities/user.entity';
import { RestaurantAdmin } from '../database/entities/restaurant-admin.entity';

@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([
      Restaurant,
      MenuItem,
      Campaign,
      UserAction,
      Transaction,
      User,
      RestaurantAdmin,
    ]),
  ],
  controllers: [RestaurantController],
  providers: [RestaurantService, IikoService],
  exports: [RestaurantService, IikoService],
})
export class RestaurantModule {}