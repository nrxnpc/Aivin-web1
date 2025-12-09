import { IsOptional, IsString, IsNumber, IsArray, IsEnum, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LocationDto {
  @ApiProperty({ description: 'Latitude' })
  @IsNumber()
  lat: number;

  @ApiProperty({ description: 'Longitude' })
  @IsNumber()
  lon: number;
}

export class GetInvitesDto {
  @ApiProperty({ description: 'User location', type: LocationDto, required: false })
  @IsOptional()
  @IsObject()
  location?: LocationDto;

  @ApiProperty({ description: 'Minimum budget', required: false })
  @IsOptional()
  @IsNumber()
  budget_min?: number;

  @ApiProperty({ description: 'Maximum budget', required: false })
  @IsOptional()
  @IsNumber()
  budget_max?: number;

  @ApiProperty({ description: 'Preferred cuisines', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cuisines?: string[];

  @ApiProperty({ description: 'Maximum distance in meters', required: false })
  @IsOptional()
  @IsNumber()
  max_distance?: number;

  @ApiProperty({ description: 'Number of people', required: false })
  @IsOptional()
  @IsNumber()
  people_count?: number;

  @ApiProperty({ description: 'Time slot', required: false })
  @IsOptional()
  @IsString()
  time_slot?: string;

  @ApiProperty({ description: 'Number of recommendations', required: false })
  @IsOptional()
  @IsNumber()
  limit?: number;
}

export class SwipeActionDto {
  @ApiProperty({ description: 'Restaurant ID' })
  @IsString()
  restaurant_id: string;

  @ApiProperty({ description: 'Swipe direction', enum: ['left', 'right'] })
  @IsEnum(['left', 'right'])
  direction: 'left' | 'right';

  @ApiProperty({ description: 'Session ID', required: false })
  @IsOptional()
  @IsString()
  session_id?: string;

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class RestaurantSummaryDto {
  @ApiProperty({ description: 'Restaurant ID' })
  id: string;

  @ApiProperty({ description: 'Restaurant name' })
  name: string;

  @ApiProperty({ description: 'Cuisine type' })
  cuisine_type: string;

  @ApiProperty({ description: 'Rating' })
  rating: number;

  @ApiProperty({ description: 'Review count' })
  review_count: number;

  @ApiProperty({ description: 'Price range (1-4)' })
  price_range: number;

  @ApiProperty({ description: 'Address' })
  address: string;

  @ApiProperty({ description: 'Images' })
  images: string[];

  @ApiProperty({ description: 'Features' })
  features: Record<string, any>;
}

export class UserStatsDto {
  @ApiProperty({ description: 'Total restaurant visits' })
  total_visits: number;

  @ApiProperty({ description: 'Number of favorite places' })
  favorite_places: number;

  @ApiProperty({ description: 'Total savings in rubles' })
  total_savings: number;

  @ApiProperty({ description: 'Swipe statistics' })
  swipe_stats: {
    swipe_left: number;
    swipe_right: number;
    favorites: number;
  };
}

export class VisitHistoryDto {
  @ApiProperty({ description: 'Transaction ID' })
  id: string;

  @ApiProperty({ description: 'Restaurant information', type: RestaurantSummaryDto })
  restaurant: RestaurantSummaryDto;

  @ApiProperty({ description: 'Total amount paid' })
  amount: number;

  @ApiProperty({ description: 'Discount amount' })
  discount_amount: number;

  @ApiProperty({ description: 'Currency' })
  currency: string;

  @ApiProperty({ description: 'Visit date' })
  visit_date: Date;

  @ApiProperty({ description: 'Ordered items' })
  items: any[];
}

export class InviteResponseDto {
  @ApiProperty({ description: 'User ID' })
  user_id: string;

  @ApiProperty({ description: 'Request ID' })
  request_id: string;

  @ApiProperty({ description: 'Restaurant invites' })
  invites: RestaurantInviteDto[];

  @ApiProperty({ description: 'Total available restaurants' })
  total_count: number;

  @ApiProperty({ description: 'Applied filters' })
  filters_applied: Record<string, any>;

  @ApiProperty({ description: 'Generation timestamp' })
  generated_at: Date;
}

export class RestaurantInviteDto {
  @ApiProperty({ description: 'Restaurant ID' })
  restaurant_id: string;

  @ApiProperty({ description: 'Restaurant name' })
  name: string;

  @ApiProperty({ description: 'Cuisine type' })
  cuisine_type: string;

  @ApiProperty({ description: 'Rating' })
  rating: number;

  @ApiProperty({ description: 'Review count' })
  review_count: number;

  @ApiProperty({ description: 'Distance in meters' })
  distance: number;

  @ApiProperty({ description: 'Price range (1-4)' })
  price_range: number;

  @ApiProperty({ description: 'Images' })
  images: string[];

  @ApiProperty({ description: 'Address' })
  address: string;

  @ApiProperty({ description: 'Coordinates (lat,lon)', required: false })
  coordinates?: string;

  @ApiProperty({ description: 'Recommendation score' })
  score: number;

  @ApiProperty({ description: 'Recommendation reasons' })
  reasons: string[];

  @ApiProperty({ description: 'Special offer', required: false })
  special_offer?: {
    id: string;
    title: string;
    description: string;
    discount_type: string;
    discount_value: number;
    valid_until?: Date;
  };

  @ApiProperty({ description: 'Is restaurant open' })
  is_open: boolean;

  @ApiProperty({ description: 'Restaurant features' })
  features: Record<string, any>;
}