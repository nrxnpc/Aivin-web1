import { IsEmail, IsString, IsOptional, IsNumber, MinLength, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TelegramAuthDto {
  @ApiProperty({ description: 'Telegram user ID' })
  @IsNumber()
  id: number;

  @ApiProperty({ description: 'User first name' })
  @IsString()
  first_name: string;

  @ApiProperty({ description: 'User last name', required: false })
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiProperty({ description: 'Telegram username', required: false })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiProperty({ description: 'User language code', required: false })
  @IsOptional()
  @IsString()
  language_code?: string;

  @ApiProperty({ description: 'User photo URL', required: false })
  @IsOptional()
  @IsString()
  photo_url?: string;

  @ApiProperty({ description: 'Authentication timestamp' })
  @IsNumber()
  auth_date: number;

  @ApiProperty({ description: 'Telegram verification hash' })
  @IsString()
  hash: string;
}

export class EmailLoginDto {
  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'User password' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}

export class EmailRegisterDto {
  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'User password (minimum 6 characters)' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ description: 'User first name' })
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiProperty({ description: 'User last name' })
  @IsString()
  @IsNotEmpty()
  last_name: string;

  @ApiProperty({ description: 'Phone number', required: false })
  @IsOptional()
  @IsString()
  phone?: string;
}

export class UpdatePreferencesDto {
  @ApiProperty({ description: 'Minimum budget in rubles', required: false })
  @IsOptional()
  @IsNumber()
  budget_min?: number;

  @ApiProperty({ description: 'Maximum budget in rubles', required: false })
  @IsOptional()
  @IsNumber()
  budget_max?: number;

  @ApiProperty({ description: 'Preferred cuisine types', required: false })
  @IsOptional()
  @IsString({ each: true })
  preferred_cuisines?: string[];

  @ApiProperty({ description: 'Maximum distance in meters', required: false })
  @IsOptional()
  @IsNumber()
  max_distance?: number;

  @ApiProperty({ description: 'Number of people', required: false })
  @IsOptional()
  @IsNumber()
  people_count?: number;

  @ApiProperty({ description: 'Dietary restrictions', required: false })
  @IsOptional()
  @IsString({ each: true })
  dietary_restrictions?: string[];
}

export class AuthResponseDto {
  @ApiProperty({ description: 'JWT access token' })
  access_token: string;

  @ApiProperty({ description: 'Token type' })
  token_type: string;

  @ApiProperty({ description: 'Token expiration time' })
  expires_in: string;

  @ApiProperty({ description: 'User information' })
  user: {
    id: string;
    telegram_id?: number;
    email?: string;
    first_name: string;
    last_name?: string;
    username?: string;
    role: string;
    avatar_url?: string;
    preferences: Record<string, any>;
  };
}