import { Injectable, UnauthorizedException, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

import { User } from '../database/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { TelegramAuthDto, EmailLoginDto, EmailRegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Authenticate user via Telegram Web App data
   */
  async authenticateWithTelegram(telegramData: TelegramAuthDto) {
    // Check if we're in development mode
    const isDevelopment = this.configService.get('NODE_ENV') === 'development';
    
    // Verify Telegram data authenticity (skip in development)
    if (!isDevelopment) {
      const isValid = this.verifyTelegramAuth(telegramData);
      if (!isValid) {
        this.logger.warn('Invalid Telegram authentication data', telegramData);
        throw new UnauthorizedException('Invalid Telegram authentication data');
      }
    } else {
      this.logger.log('Skipping Telegram auth verification in development mode');
    }

    // Find or create user
    let user = await this.userRepository.findOne({
      where: { telegram_id: telegramData.id },
    });

    if (!user) {
      // Create new user from Telegram data
      user = this.userRepository.create({
        telegram_id: telegramData.id,
        first_name: telegramData.first_name,
        last_name: telegramData.last_name,
        username: telegramData.username,
        role: UserRole.USER,
        avatar_url: telegramData.photo_url,
        is_active: true,
        last_active_at: new Date(),
      });
      await this.userRepository.save(user);
    } else {
      // Update existing user data
      user.first_name = telegramData.first_name;
      user.last_name = telegramData.last_name;
      user.username = telegramData.username;
      user.avatar_url = telegramData.photo_url;
      user.last_active_at = new Date();
      await this.userRepository.save(user);
    }

    return this.generateAuthResponse(user);
  }

  /**
   * Development login - bypasses Telegram authentication
   */
  async devLogin(telegramData: any) {
    // Find or create user
    let user = await this.userRepository.findOne({
      where: { telegram_id: telegramData.id },
    });

    if (!user) {
      // Create new user from Telegram data
      user = this.userRepository.create({
        telegram_id: telegramData.id,
        first_name: telegramData.first_name,
        last_name: telegramData.last_name,
        username: telegramData.username,
        role: UserRole.USER,
        is_active: true,
        last_active_at: new Date(),
      });
      await this.userRepository.save(user);
    } else {
      // Update existing user data but preserve preferences
      user.first_name = telegramData.first_name;
      user.last_name = telegramData.last_name;
      user.username = telegramData.username;
      user.last_active_at = new Date();
      await this.userRepository.save(user);
    }

    return this.generateAuthResponse(user);
  }

  /**
   * Authenticate restaurant admin via email/password
   */
  async authenticateWithEmail(loginDto: EmailLoginDto) {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
      select: [
        'id', 'telegram_id', 'email', 'first_name', 'last_name', 
        'username', 'phone', 'role', 'avatar_url', 'preferences', 
        'is_active', 'last_active_at', 'created_at', 'updated_at', 'password'
      ]
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password || '');
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Account is deactivated');
    }

    user.last_active_at = new Date();
    await this.userRepository.save(user);

    return this.generateAuthResponse(user);
  }

  /**
   * Register new regular user
   */
  async registerUser(registerDto: EmailRegisterDto) {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    // Create new regular user
    const user = this.userRepository.create({
      email: registerDto.email,
      first_name: registerDto.first_name,
      last_name: registerDto.last_name,
      password: hashedPassword,
      role: UserRole.USER,
      is_active: true,
    });

    await this.userRepository.save(user);
    return this.generateAuthResponse(user);
  }

  /**
   * Register new restaurant admin
   */
  async registerRestaurantAdmin(registerDto: EmailRegisterDto) {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    // Create new restaurant admin
    const user = this.userRepository.create({
      email: registerDto.email,
      first_name: registerDto.first_name,
      last_name: registerDto.last_name,
      phone: registerDto.phone,
      password: hashedPassword,
      role: UserRole.RESTAURANT_ADMIN,
      is_active: true,
    });

    await this.userRepository.save(user);
    return this.generateAuthResponse(user);
  }

  /**
   * Validate user by ID (for JWT strategy)
   */
  async validateUser(userId: string): Promise<User | null>;
  async validateUser(email: string, password: string): Promise<User | null>;
  async validateUser(userIdOrEmail: string, password?: string): Promise<User | null> {
    if (password) {
      // Email/password validation for LocalStrategy
      const user = await this.userRepository.findOne({
        where: { email: userIdOrEmail },
      });

      if (!user) {
        return null;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password || '');
      if (!isPasswordValid || !user.is_active) {
        return null;
      }

      return user;
    } else {
      // ID validation for JWT strategy
      const user = await this.userRepository.findOne({
        where: { id: userIdOrEmail, is_active: true },
      });
      return user;
    }
  }

  /**
   * Validate Telegram user data (for TelegramStrategy)
   */
  async validateTelegramUser(telegramData: any): Promise<User | null> {
    try {
      const result = await this.authenticateWithTelegram(telegramData);
      // Return the user from database, not from auth response
      const user = await this.userRepository.findOne({
        where: { telegram_id: telegramData.id }
      });
      return user;
    } catch {
      return null;
    }
  }

  /**
   * Generate JWT token and auth response
   */
  generateAuthResponse(user: User) {
    const payload = {
      sub: user.id,
      telegram_id: user.telegram_id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      access_token: accessToken,
      token_type: 'bearer',
      expires_in: this.configService.get('JWT_EXPIRATION', '7d'),
      user: {
        id: user.id,
        telegram_id: user.telegram_id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        role: user.role,
        avatar_url: user.avatar_url,
        preferences: user.preferences,
      },
    };
  }

  /**
   * Verify Telegram Web App authentication data
   */
  private verifyTelegramAuth(data: TelegramAuthDto): boolean {
    const botToken = this.configService.get('TELEGRAM_BOT_TOKEN');
    if (!botToken) {
      throw new Error('TELEGRAM_BOT_TOKEN not configured');
    }

    // Create data string for verification
    const dataCheckString = Object.keys(data)
      .filter(key => key !== 'hash')
      .sort()
      .map(key => `${key}=${data[key]}`)
      .join('\n');

    // Create secret key
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    // Calculate hash
    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    // Compare hashes
    return calculatedHash === data.hash;
  }

  /**
   * Update user preferences
   */
  async updateUserPreferences(userId: string, preferences: Record<string, any>) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    user.preferences = { ...user.preferences, ...preferences };
    await this.userRepository.save(user);

    return { message: 'Preferences updated successfully' };
  }

  /**
   * Update user password
   */
  async updateUserPassword(userId: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update the user's password
    user.password = hashedPassword;
    await this.userRepository.save(user);
  }

  /**
   * Get user profile
   */
  async getUserProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: [
        'id', 'telegram_id', 'email', 'first_name', 'last_name', 
        'username', 'role', 'avatar_url', 'preferences', 'created_at'
      ],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  /**
   * Refresh JWT token
   */
  async refreshToken(userId: string) {
    const user = await this.validateUser(userId);
    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }

    return this.generateAuthResponse(user);
  }
}

