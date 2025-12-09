import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { RestaurantModule } from './restaurant/restaurant.module';
import { AdminModule } from './admin/admin.module';
import { PaymentModule } from './payment/payment.module';
import { DatabaseModule } from './database/database.module';
import { WebsocketsModule } from './websockets/websockets.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import * as path from 'path';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Rate limiting
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ttl: config.get('RATE_LIMIT_TTL', 60) * 1000,
        limit: config.get('RATE_LIMIT_LIMIT', 100),
      }),
    }),

    // Database
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get('DATABASE_URL');
        
        // Check if we're using SQLite
        if (databaseUrl && databaseUrl.startsWith('sqlite:')) {
          return {
            type: 'sqlite',
            database: databaseUrl.replace('sqlite://', '').replace('sqlite:', ''),
            entities: [__dirname + '/**/*.entity{.ts,.js}'],
            synchronize: true, // Enable for development with SQLite
            logging: process.env.NODE_ENV === 'development',
          };
        }
        
        // Default to PostgreSQL
        return {
          type: 'postgres',
          url: databaseUrl,
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: false, // Use our custom SQL schema
          logging: process.env.NODE_ENV === 'development',
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        };
      },
    }),

    // Application modules
    DatabaseModule,
    AuthModule,
    UserModule,
    RestaurantModule,
    AdminModule,
    PaymentModule,
    WebsocketsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}