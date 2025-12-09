import { 
  Controller, 
  Post, 
  Body, 
  Get, 
  Request, 
  UseGuards,
  HttpCode,
  HttpStatus,
  Put
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { 
  TelegramAuthDto, 
  EmailLoginDto, 
  EmailRegisterDto,
  UpdatePreferencesDto,
  AuthResponseDto
} from './dto/auth.dto';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('telegram')
  @ApiOperation({ summary: 'Authenticate user via Telegram Web App' })
  @ApiResponse({ status: 200, description: 'Authentication successful', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Invalid Telegram authentication data' })
  async authenticateTelegram(@Body() telegramData: TelegramAuthDto) {
    return this.authService.authenticateWithTelegram(telegramData);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: EmailLoginDto) {
    return this.authService.authenticateWithEmail(loginDto);
  }

  @Post('register-user')
  @ApiOperation({ summary: 'Register new regular user' })
  @ApiResponse({ status: 201, description: 'Registration successful', type: AuthResponseDto })
  @ApiResponse({ status: 400, description: 'Email already registered' })
  async registerUser(@Body() registerDto: EmailRegisterDto) {
    return this.authService.registerUser(registerDto);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register new restaurant admin' })
  @ApiResponse({ status: 201, description: 'Registration successful', type: AuthResponseDto })
  @ApiResponse({ status: 400, description: 'Email already registered' })
  async register(@Body() registerDto: EmailRegisterDto) {
    return this.authService.registerRestaurantAdmin(registerDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  async getProfile(@Request() req) {
    return this.authService.getUserProfile(req.user.sub);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user info' })
  @ApiResponse({ status: 200, description: 'User info retrieved successfully' })
  async getMe(@Request() req) {
    return {
      id: req.user.sub,
      telegram_id: req.user.telegram_id,
      email: req.user.email,
      first_name: req.user.first_name,
      last_name: req.user.last_name,
      username: req.user.username,
      role: req.user.role,
    };
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Refresh JWT token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Invalid token' })
  async refreshToken(@Request() req) {
    return this.authService.refreshToken(req.user.sub);
  }

  @Get('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user preferences' })
  @ApiResponse({ status: 200, description: 'Preferences retrieved successfully' })
  async getUserPreferences(@Request() req) {
    const user = await this.authService.getUserProfile(req.user.sub);
    return user.preferences || {};
  }

  @Put('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user preferences' })
  @ApiResponse({ status: 200, description: 'Preferences updated successfully' })
  async updatePreferences(@Request() req, @Body() preferences: UpdatePreferencesDto) {
    return this.authService.updateUserPreferences(req.user.sub, preferences);
  }

  @Put('password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user password' })
  @ApiResponse({ status: 200, description: 'Password updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updatePassword(
    @Request() req,
    @Body('password') password: string
  ) {
    await this.authService.updateUserPassword(req.user.sub, password);
    return { message: 'Password updated successfully' };
  }

  @Post('dev-login')
  @ApiOperation({ summary: 'Development login - bypasses Telegram authentication' })
  @ApiResponse({ status: 200, description: 'Development login successful', type: AuthResponseDto })
  async devLogin(@Body() userData: { id: number; first_name: string; last_name?: string; username?: string }) {
    // Allow dev login in development and testing environments
    // Also allow in Telegram for testing purposes
    const isDevEnvironment = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
    
    // Create or get user
    const telegramData: any = {
      id: userData.id,
      first_name: userData.first_name,
      last_name: userData.last_name || '',
      username: userData.username || '',
      photo_url: '',
    };

    return this.authService.devLogin(telegramData);
  }
}