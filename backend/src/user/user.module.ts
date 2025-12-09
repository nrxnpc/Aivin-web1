import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';

import { UserController } from './user.controller';
import { UserService } from './user.service';

// Entities
import { User } from '../database/entities/user.entity';
import { Restaurant } from '../database/entities/restaurant.entity';
import { MenuItem } from '../database/entities/menu-item.entity';
import { UserAction } from '../database/entities/user-action.entity';
import { UserFavorite } from '../database/entities/user-favorite.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { Campaign } from '../database/entities/campaign.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Restaurant,
      MenuItem,
      UserAction,
      UserFavorite,
      Transaction,
      Campaign,
    ]),
    HttpModule,
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}