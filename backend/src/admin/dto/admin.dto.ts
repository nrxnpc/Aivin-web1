import { IsEnum, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RestaurantStatus, UserRole } from '../../common/enums/user-role.enum';

export class UpdateRestaurantStatusDto {
  @ApiProperty({ 
    description: 'New restaurant status',
    enum: RestaurantStatus 
  })
  @IsEnum(RestaurantStatus)
  status: RestaurantStatus;

  @ApiProperty({ description: 'Admin comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}

export class PlatformAnalyticsDto {
  @ApiProperty({ description: 'Analytics period start' })
  period_start: Date;

  @ApiProperty({ description: 'Analytics period end' })
  period_end: Date;

  @ApiProperty({ description: 'Total registered users' })
  total_users: number;

  @ApiProperty({ description: 'Total verified restaurants' })
  total_restaurants: number;

  @ApiProperty({ description: 'Total confirmed transactions' })
  total_transactions: number;

  @ApiProperty({ description: 'Total platform revenue' })
  total_revenue: number;

  @ApiProperty({ description: 'New users in period' })
  new_users_period: number;

  @ApiProperty({ description: 'New restaurants in period' })
  new_restaurants_period: number;

  @ApiProperty({ description: 'Active users in period' })
  active_users_period: number;

  @ApiProperty({ description: 'Top performing restaurants' })
  top_restaurants: any[];

  @ApiProperty({ description: 'Popular cuisine types' })
  top_cuisines: any[];

  @ApiProperty({ description: 'Conversion rate metrics' })
  conversion_metrics: {
    view_to_swipe_rate: number;
    swipe_to_booking_rate: number;
    overall_conversion_rate: number;
  };
}

export class UserSummaryDto {
  @ApiProperty({ description: 'User ID' })
  id: string;

  @ApiProperty({ description: 'Telegram ID', required: false })
  telegram_id?: number;

  @ApiProperty({ description: 'Email', required: false })
  email?: string;

  @ApiProperty({ description: 'First name' })
  first_name: string;

  @ApiProperty({ description: 'Last name', required: false })
  last_name?: string;

  @ApiProperty({ description: 'Username', required: false })
  username?: string;

  @ApiProperty({ description: 'User role' })
  role: string;

  @ApiProperty({ description: 'Is account active' })
  is_active: boolean;

  @ApiProperty({ description: 'Account creation date' })
  created_at: Date;

  @ApiProperty({ description: 'Last activity date', required: false })
  last_active_at?: Date;
}

export class UserManagementDto {
  @ApiProperty({ description: 'List of users', type: [UserSummaryDto] })
  users: UserSummaryDto[];

  @ApiProperty({ description: 'Total user count' })
  total: number;

  @ApiProperty({ description: 'Current page' })
  page: number;

  @ApiProperty({ description: 'Items per page' })
  limit: number;

  @ApiProperty({ description: 'Total pages' })
  total_pages: number;
}

export class RestaurantModerationSummaryDto {
  @ApiProperty({ description: 'Restaurant ID' })
  id: string;

  @ApiProperty({ description: 'Restaurant name' })
  name: string;

  @ApiProperty({ description: 'Restaurant description' })
  description: string;

  @ApiProperty({ description: 'Cuisine type' })
  cuisine_type: string;

  @ApiProperty({ description: 'Address' })
  address: string;

  @ApiProperty({ description: 'Phone number' })
  phone: string;

  @ApiProperty({ description: 'Email' })
  email: string;

  @ApiProperty({ description: 'Current status' })
  status: RestaurantStatus;

  @ApiProperty({ description: 'Rating' })
  rating: number;

  @ApiProperty({ description: 'Review count' })
  review_count: number;

  @ApiProperty({ description: 'Images' })
  images: string[];

  @ApiProperty({ description: 'Owner information', required: false })
  owner?: {
    id: string;
    name: string;
    email: string;
  };

  @ApiProperty({ description: 'Creation date' })
  created_at: Date;
}

export class RestaurantModerationDto {
  @ApiProperty({ description: 'List of restaurants', type: [RestaurantModerationSummaryDto] })
  restaurants: RestaurantModerationSummaryDto[];

  @ApiProperty({ description: 'Total restaurant count' })
  total: number;

  @ApiProperty({ description: 'Current page' })
  page: number;

  @ApiProperty({ description: 'Items per page' })
  limit: number;

  @ApiProperty({ description: 'Total pages' })
  total_pages: number;
}

export class FinancialSummaryDto {
  @ApiProperty({ description: 'Total number of transactions' })
  total_transactions: number;

  @ApiProperty({ description: 'Gross revenue before discounts' })
  gross_revenue: number;

  @ApiProperty({ description: 'Net revenue after discounts' })
  net_revenue: number;

  @ApiProperty({ description: 'Total discount amount' })
  total_discounts: number;

  @ApiProperty({ description: 'Average order value' })
  avg_order_value: number;

  @ApiProperty({ description: 'Platform commission earned' })
  platform_commission: number;
}

export class UserActivityReportDto {
  @ApiProperty({ description: 'Report period start' })
  period_start: Date;

  @ApiProperty({ description: 'Report period end' })
  period_end: Date;

  @ApiProperty({ description: 'Daily activity breakdown' })
  activity_data: Array<{
    action_type: string;
    date: string;
    count: number;
  }>;
}

export class CreateUserDto {
  @ApiProperty({ description: 'User email' })
  @IsString()
  email: string;

  @ApiProperty({ description: 'User password' })
  @IsString()
  password: string;

  @ApiProperty({ description: 'First name' })
  @IsString()
  first_name: string;

  @ApiProperty({ description: 'Last name' })
  @IsString()
  last_name: string;

  @ApiProperty({ description: 'User role' })
  @IsEnum(UserRole)
  role: UserRole;

  @ApiProperty({ description: 'Is account active' })
  @IsBoolean()
  is_active: boolean;
}

export class UpdateUserDto {
  @ApiProperty({ description: 'User email', required: false })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ description: 'First name', required: false })
  @IsOptional()
  @IsString()
  first_name?: string;

  @ApiProperty({ description: 'Last name', required: false })
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiProperty({ description: 'User role', required: false })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({ description: 'Is account active', required: false })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}