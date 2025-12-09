import { IsString, IsNumber, IsBoolean, IsOptional, IsArray, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMenuItemDto {
  @ApiProperty({ description: 'Menu item name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Menu item description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Price in rubles' })
  @IsNumber()
  price: number;

  @ApiProperty({ description: 'Original price (for discounts)', required: false })
  @IsOptional()
  @IsNumber()
  original_price?: number;

  @ApiProperty({ description: 'Ingredients list', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ingredients?: string[];

  @ApiProperty({ description: 'Allergens list', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergens?: string[];

  @ApiProperty({ description: 'Images URLs', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: 'Is item available', required: false })
  @IsOptional()
  @IsBoolean()
  is_available?: boolean;

  @ApiProperty({ description: 'Is featured item', required: false })
  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @ApiProperty({ description: 'Preparation time in minutes', required: false })
  @IsOptional()
  @IsNumber()
  preparation_time?: number;

  @ApiProperty({ description: 'Sort order', required: false })
  @IsOptional()
  @IsNumber()
  sort_order?: number;
}

export class UpdateMenuItemDto {
  @ApiProperty({ description: 'Menu item name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Menu item description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Price in rubles', required: false })
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiProperty({ description: 'Original price (for discounts)', required: false })
  @IsOptional()
  @IsNumber()
  original_price?: number;

  @ApiProperty({ description: 'Ingredients list', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ingredients?: string[];

  @ApiProperty({ description: 'Allergens list', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergens?: string[];

  @ApiProperty({ description: 'Images URLs', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: 'Is item available', required: false })
  @IsOptional()
  @IsBoolean()
  is_available?: boolean;

  @ApiProperty({ description: 'Is featured item', required: false })
  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @ApiProperty({ description: 'Preparation time in minutes', required: false })
  @IsOptional()
  @IsNumber()
  preparation_time?: number;

  @ApiProperty({ description: 'Sort order', required: false })
  @IsOptional()
  @IsNumber()
  sort_order?: number;
}

export class CreateCampaignDto {
  @ApiProperty({ description: 'Campaign name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Campaign description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Discount type', enum: ['percentage', 'fixed_amount', 'combo_deal'] })
  @IsEnum(['percentage', 'fixed_amount', 'combo_deal'])
  discount_type: string;

  @ApiProperty({ description: 'Discount value' })
  @IsNumber()
  discount_value: number;

  @ApiProperty({ description: 'Minimum order amount', required: false })
  @IsOptional()
  @IsNumber()
  min_order_amount?: number;

  @ApiProperty({ description: 'Maximum discount amount', required: false })
  @IsOptional()
  @IsNumber()
  max_discount_amount?: number;

  @ApiProperty({ description: 'Target menu item IDs', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  menu_items?: string[];

  @ApiProperty({ description: 'Campaign start date', required: false })
  @IsOptional()
  @IsDateString()
  starts_at?: string;

  @ApiProperty({ description: 'Campaign end date', required: false })
  @IsOptional()
  @IsDateString()
  ends_at?: string;

  @ApiProperty({ description: 'Usage limit', required: false })
  @IsOptional()
  @IsNumber()
  usage_limit?: number;
}

export class UpdateCampaignDto {
  @ApiProperty({ description: 'Campaign name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Campaign description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Discount type', required: false })
  @IsOptional()
  @IsEnum(['percentage', 'fixed_amount', 'combo_deal'])
  discount_type?: string;

  @ApiProperty({ description: 'Discount value', required: false })
  @IsOptional()
  @IsNumber()
  discount_value?: number;

  @ApiProperty({ description: 'Campaign status', required: false })
  @IsOptional()
  @IsEnum(['draft', 'active', 'paused', 'expired'])
  status?: string;

  @ApiProperty({ description: 'Campaign start date', required: false })
  @IsOptional()
  @IsDateString()
  starts_at?: string;

  @ApiProperty({ description: 'Campaign end date', required: false })
  @IsOptional()
  @IsDateString()
  ends_at?: string;

  @ApiProperty({ description: 'Usage limit', required: false })
  @IsOptional()
  @IsNumber()
  usage_limit?: number;
}

export class DashboardStatsDto {
  @ApiProperty({ description: 'Restaurant ID' })
  restaurant_id: string;

  @ApiProperty({ description: 'Restaurant name' })
  restaurant_name: string;

  @ApiProperty({ description: 'Total views' })
  total_views: number;

  @ApiProperty({ description: 'Weekly views' })
  weekly_views: number;

  @ApiProperty({ description: 'Total right swipes' })
  total_swipes: number;

  @ApiProperty({ description: 'Weekly right swipes' })
  weekly_swipes: number;

  @ApiProperty({ description: 'Total bookings' })
  total_bookings: number;

  @ApiProperty({ description: 'Weekly bookings' })
  weekly_bookings: number;

  @ApiProperty({ description: 'Total revenue' })
  total_revenue: number;

  @ApiProperty({ description: 'Weekly revenue' })
  weekly_revenue: number;

  @ApiProperty({ description: 'Conversion rate percentage' })
  conversion_rate: number;

  @ApiProperty({ description: 'Restaurant rating' })
  rating: number;

  @ApiProperty({ description: 'Review count' })
  review_count: number;
}

export class RestaurantAnalyticsDto {
  @ApiProperty({ description: 'Restaurant ID' })
  restaurant_id: string;

  @ApiProperty({ description: 'Period start date' })
  period_start: Date;

  @ApiProperty({ description: 'Period end date' })
  period_end: Date;

  @ApiProperty({ description: 'Daily views data' })
  daily_views: any[];

  @ApiProperty({ description: 'Hourly distribution' })
  hourly_distribution: Record<string, number>;

  @ApiProperty({ description: 'Top performing menu items' })
  top_menu_items: any[];

  @ApiProperty({ description: 'Campaign performance metrics' })
  campaign_performance: any[];

  @ApiProperty({ description: 'User demographics' })
  user_demographics: Record<string, any>;
}

// iiko Integration DTOs
export class IikoSettingsDto {
  @ApiProperty({ description: 'Enable iiko integration', required: false })
  @IsOptional()
  @IsBoolean()
  iiko_enabled?: boolean;

  @ApiProperty({ description: 'iiko API key', required: false })
  @IsOptional()
  @IsString()
  iiko_api_key?: string;

  @ApiProperty({ description: 'iiko Organization ID', required: false })
  @IsOptional()
  @IsString()
  iiko_organization_id?: string;

  @ApiProperty({ description: 'iiko Terminal ID', required: false })
  @IsOptional()
  @IsString()
  iiko_terminal_id?: string;
}

export class IikoSyncResponseDto {
  @ApiProperty({ description: 'Sync status' })
  status: string;

  @ApiProperty({ description: 'Sync message' })
  message: string;

  @ApiProperty({ description: 'Number of items synced', required: false })
  items_synced?: number;

  @ApiProperty({ description: 'Last sync timestamp', required: false })
  last_sync?: Date;
}

// Restaurant Settings DTOs
export class UpdateRestaurantSettingsDto {
  @ApiProperty({ description: 'Restaurant name', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Restaurant address', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Restaurant coordinates (lat,lon)', required: false })
  @IsOptional()
  @IsString()
  coordinates?: string;

  @ApiProperty({ description: 'Restaurant images', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: 'Cuisine type', required: false })
  @IsOptional()
  @IsString()
  cuisine_type?: string;

  @ApiProperty({ description: 'Phone number', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'Email address', required: false })
  @IsOptional()
  @IsString()
  email?: string;
}

export class AddRestaurantAdminDto {
  @ApiProperty({ description: 'User ID to add as admin' })
  @IsString()
  user_id: string;

  @ApiProperty({ description: 'Admin permissions', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];
}

export class RemoveRestaurantAdminDto {
  @ApiProperty({ description: 'Restaurant admin ID to remove' })
  @IsString()
  restaurant_admin_id: string;
}
