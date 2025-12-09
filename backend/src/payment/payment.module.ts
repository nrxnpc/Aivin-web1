import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';

// Entities
import { Transaction } from '../database/entities/transaction.entity';
import { User } from '../database/entities/user.entity';
import { Restaurant } from '../database/entities/restaurant.entity';
import { Campaign } from '../database/entities/campaign.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Transaction,
      User,
      Restaurant,
      Campaign,
    ]),
  ],
  controllers: [PaymentController],
  providers: [PaymentService],
  exports: [PaymentService],
})
export class PaymentModule {}