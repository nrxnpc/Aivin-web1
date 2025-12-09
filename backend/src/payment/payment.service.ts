import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

import { Transaction } from '../database/entities/transaction.entity';
import { User } from '../database/entities/user.entity';
import { Restaurant } from '../database/entities/restaurant.entity';
import { Campaign } from '../database/entities/campaign.entity';
import { CampaignStatus, TransactionStatus } from '../common/enums/user-role.enum';

import { 
  CreatePaymentDto, 
  PaymentStatusDto, 
  PaymentCallbackDto 
} from './dto/payment.dto';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepository: Repository<Transaction>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
    @InjectRepository(Campaign)
    private campaignRepository: Repository<Campaign>,
    private configService: ConfigService,
  ) {}

  /**
   * Create payment initialization (mock Tinkoff API)
   */
  async createPayment(userId: string, createDto: CreatePaymentDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const restaurant = await this.restaurantRepository.findOne({
      where: { id: createDto.restaurant_id },
    });
    if (!restaurant) {
      throw new BadRequestException('Restaurant not found');
    }

    // Calculate discount if campaign is applied
    let discountAmount = 0;
    let campaign = null;
    
    if (createDto.campaign_id) {
      campaign = await this.campaignRepository.findOne({
        where: { id: createDto.campaign_id, status: CampaignStatus.ACTIVE },
      });
      
      if (campaign) {
        discountAmount = this.calculateDiscount(createDto.amount, campaign);
      }
    }

    const finalAmount = createDto.amount - discountAmount;

    // Create transaction record
    const transaction = this.transactionRepository.create({
      user,
      restaurant,
      campaign,
      amount: createDto.amount,
      discount_amount: discountAmount,
      final_amount: finalAmount,
      currency: 'RUB',
      status: TransactionStatus.PENDING,
      payment_method: 'tinkoff',
      items: createDto.items || [],
      metadata: {
        description: createDto.description,
        created_via: 'tinkoff_mock',
      },
    });

    const savedTransaction = await this.transactionRepository.save(transaction);

    // Mock Tinkoff payment initialization
    const paymentId = this.generateMockPaymentId();
    const paymentUrl = this.generateMockPaymentUrl(paymentId);

    // Update transaction with Tinkoff payment ID
    savedTransaction.tinkoff_payment_id = paymentId;
    await this.transactionRepository.save(savedTransaction);

    return {
      Success: true,
      ErrorCode: '0',
      PaymentId: paymentId,
      PaymentURL: paymentUrl,
      Amount: finalAmount * 100, // Tinkoff uses kopecks
      OriginalAmount: createDto.amount * 100,
      DiscountAmount: discountAmount * 100,
      OrderId: savedTransaction.id,
      Status: 'NEW',
    };
  }

  /**
   * Check payment status (mock Tinkoff API)
   */
  async getPaymentStatus(paymentId: string): Promise<PaymentStatusDto> {
    const transaction = await this.transactionRepository.findOne({
      where: { tinkoff_payment_id: paymentId },
      relations: ['user', 'restaurant'],
    });

    if (!transaction) {
      throw new BadRequestException('Payment not found');
    }

    // Mock payment status logic
    const mockStatus = this.getMockPaymentStatus(transaction);

    return {
      Success: true,
      ErrorCode: '0',
      PaymentId: paymentId,
      OrderId: transaction.id,
      Status: mockStatus,
      Amount: transaction.final_amount * 100,
    };
  }

  /**
   * Handle payment callback/webhook (mock Tinkoff webhook)
   */
  async handlePaymentCallback(callbackDto: PaymentCallbackDto) {
    const transaction = await this.transactionRepository.findOne({
      where: { tinkoff_payment_id: callbackDto.PaymentId },
    });

    if (!transaction) {
      throw new BadRequestException('Transaction not found');
    }

    // Update transaction status based on callback
    switch (callbackDto.Status) {
      case 'CONFIRMED':
        transaction.status = TransactionStatus.CONFIRMED;
        transaction.confirmed_at = new Date();
        break;
      case 'REJECTED':
      case 'CANCELED':
        transaction.status = TransactionStatus.FAILED;
        break;
      default:
        transaction.status = TransactionStatus.PENDING;
    }

    await this.transactionRepository.save(transaction);

    return {
      Success: true,
      ErrorCode: '0',
      Message: 'Callback processed successfully',
    };
  }

  /**
   * Get user's payment history
   */
  async getPaymentHistory(userId: string) {
    const transactions = await this.transactionRepository.find({
      where: { user: { id: userId } },
      relations: ['restaurant', 'campaign'],
      order: { created_at: 'DESC' },
      take: 50,
    });

    return transactions.map(transaction => ({
      id: transaction.id,
      payment_id: transaction.tinkoff_payment_id,
      restaurant: {
        id: transaction.restaurant.id,
        name: transaction.restaurant.name,
      },
      amount: transaction.amount,
      discount_amount: transaction.discount_amount,
      final_amount: transaction.final_amount,
      currency: transaction.currency,
      status: transaction.status,
      payment_method: transaction.payment_method,
      items: transaction.items,
      created_at: transaction.created_at,
      confirmed_at: transaction.confirmed_at,
      campaign: transaction.campaign ? {
        id: transaction.campaign.id,
        name: transaction.campaign.name,
        discount_type: transaction.campaign.discount_type,
        discount_value: transaction.campaign.discount_value,
      } : null,
    }));
  }

  /**
   * Simulate payment completion (for testing)
   */
  async simulatePaymentCompletion(paymentId: string, success: boolean = true) {
    const transaction = await this.transactionRepository.findOne({
      where: { tinkoff_payment_id: paymentId },
    });

    if (!transaction) {
      throw new BadRequestException('Payment not found');
    }

    if (success) {
      transaction.status = TransactionStatus.CONFIRMED;
      transaction.confirmed_at = new Date();
    } else {
      transaction.status = TransactionStatus.FAILED;
    }

    await this.transactionRepository.save(transaction);

    return {
      success: true,
      message: `Payment ${success ? 'confirmed' : 'failed'}`,
      transaction_id: transaction.id,
      status: transaction.status,
    };
  }

  /**
   * Private helper methods
   */
  private calculateDiscount(amount: number, campaign: Campaign): number {
    let discount = 0;

    switch (campaign.discount_type) {
      case 'percentage':
        discount = (amount * campaign.discount_value) / 100;
        break;
      case 'fixed_amount':
        discount = campaign.discount_value;
        break;
      case 'combo_deal':
        // Custom logic for combo deals
        discount = campaign.discount_value;
        break;
    }

    // Apply maximum discount limit if set
    if (campaign.max_discount_amount && discount > campaign.max_discount_amount) {
      discount = campaign.max_discount_amount;
    }

    // Ensure discount doesn't exceed order amount
    return Math.min(discount, amount);
  }

  private generateMockPaymentId(): string {
    return crypto.randomBytes(16).toString('hex').toUpperCase();
  }

  private generateMockPaymentUrl(paymentId: string): string {
    const baseUrl = this.configService.get('FRONTEND_URL', 'http://localhost:3000');
    return `${baseUrl}/payment/${paymentId}`;
  }

  private getMockPaymentStatus(transaction: Transaction): string {
    // Mock logic: payments older than 5 minutes are confirmed
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    
    if (transaction.created_at < fiveMinutesAgo) {
      return 'CONFIRMED';
    }
    
    // Random chance for newer payments
    const random = Math.random();
    if (random < 0.7) return 'NEW';
    if (random < 0.9) return 'FORM_SHOWED';
    return 'CONFIRMED';
  }
}