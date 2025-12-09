import { IsString, IsNumber, IsArray, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({ description: 'Restaurant ID' })
  @IsString()
  restaurant_id: string;

  @ApiProperty({ description: 'Order amount in rubles' })
  @IsNumber()
  amount: number;

  @ApiProperty({ description: 'Order description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Campaign ID for discount', required: false })
  @IsOptional()
  @IsString()
  campaign_id?: string;

  @ApiProperty({ description: 'Order items', required: false })
  @IsOptional()
  @IsArray()
  items?: any[];
}

export class PaymentStatusDto {
  @ApiProperty({ description: 'Request success status' })
  Success: boolean;

  @ApiProperty({ description: 'Error code' })
  ErrorCode: string;

  @ApiProperty({ description: 'Tinkoff payment ID' })
  PaymentId: string;

  @ApiProperty({ description: 'Order ID' })
  OrderId: string;

  @ApiProperty({ description: 'Payment status' })
  Status: string;

  @ApiProperty({ description: 'Amount in kopecks' })
  Amount: number;
}

export class PaymentCallbackDto {
  @ApiProperty({ description: 'Payment ID' })
  @IsString()
  PaymentId: string;

  @ApiProperty({ description: 'Payment status' })
  @IsEnum(['NEW', 'FORM_SHOWED', 'AUTHORIZING', 'CONFIRMED', 'REJECTED', 'CANCELED'])
  Status: string;

  @ApiProperty({ description: 'Order ID' })
  @IsString()
  OrderId: string;

  @ApiProperty({ description: 'Amount in kopecks' })
  @IsNumber()
  Amount: number;

  @ApiProperty({ description: 'Success flag' })
  Success: boolean;

  @ApiProperty({ description: 'Error code' })
  ErrorCode: string;
}