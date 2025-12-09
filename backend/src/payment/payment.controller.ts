import { 
  Controller, 
  Post, 
  Get, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';

import { 
  CreatePaymentDto, 
  PaymentStatusDto, 
  PaymentCallbackDto 
} from './dto/payment.dto';

@ApiTags('Payment')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.USER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create payment (mock Tinkoff API)' })
  @ApiResponse({ status: 201, description: 'Payment created successfully' })
  async createPayment(@Request() req, @Body() createDto: CreatePaymentDto) {
    return this.paymentService.createPayment(req.user.sub, createDto);
  }

  @Get('status/:paymentId')
  @ApiOperation({ summary: 'Get payment status (mock Tinkoff API)' })
  @ApiResponse({ status: 200, description: 'Payment status retrieved', type: PaymentStatusDto })
  async getPaymentStatus(@Param('paymentId') paymentId: string) {
    return this.paymentService.getPaymentStatus(paymentId);
  }

  @Post('callback')
  @ApiOperation({ summary: 'Handle payment callback/webhook (mock Tinkoff)' })
  @ApiResponse({ status: 200, description: 'Callback processed' })
  async handleCallback(@Body() callbackDto: PaymentCallbackDto) {
    return this.paymentService.handlePaymentCallback(callbackDto);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.USER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user payment history' })
  @ApiResponse({ status: 200, description: 'Payment history retrieved' })
  async getPaymentHistory(@Request() req) {
    return this.paymentService.getPaymentHistory(req.user.sub);
  }

  @Post('simulate/:paymentId')
  @ApiOperation({ summary: 'Simulate payment completion (for testing)' })
  @ApiResponse({ status: 200, description: 'Payment simulation completed' })
  async simulatePayment(
    @Param('paymentId') paymentId: string,
    @Query('success') success?: boolean
  ) {
    return this.paymentService.simulatePaymentCompletion(paymentId, success !== false);
  }
}