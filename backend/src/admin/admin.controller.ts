import { 
  Controller, 
  Get, 
  Post,
  Put, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request,
  BadRequestException
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/guards/roles.guard';
import { UserRole, RestaurantStatus } from '../common/enums/user-role.enum';

import { 
  PlatformAnalyticsDto,
  UserManagementDto,
  RestaurantModerationDto,
  UpdateRestaurantStatusDto,
  FinancialSummaryDto,
  UserActivityReportDto,
  CreateUserDto,
  UpdateUserDto
} from './dto/admin.dto';

@ApiTags('Super Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('super-admin')
  @ApiOperation({ summary: 'Create super admin user' })
  @ApiResponse({ status: 201, description: 'Super admin created successfully' })
  async createSuperAdmin(@Body() createSuperAdminDto: any) {
    return this.adminService.createSuperAdmin(createSuperAdminDto);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get platform analytics' })
  @ApiResponse({ status: 200, description: 'Platform analytics retrieved', type: PlatformAnalyticsDto })
  async getPlatformAnalytics(@Query('days') days?: number) {
    return this.adminService.getPlatformAnalytics(days);
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users with pagination' })
  @ApiResponse({ status: 200, description: 'Users retrieved', type: UserManagementDto })
  async getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('role') role?: UserRole,
    @Query('search') search?: string
  ) {
    // Convert string parameters to numbers with defaults
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    
    // Validate that they are valid numbers
    if (isNaN(pageNum) || isNaN(limitNum)) {
      throw new BadRequestException('Page and limit must be valid numbers');
    }
    
    return this.adminService.getUsers(pageNum, limitNum, role, search);
  }

  @Put('users/:userId/status')
  @ApiOperation({ summary: 'Update user active status (ban/unban)' })
  @ApiResponse({ status: 200, description: 'User status updated' })
  async updateUserStatus(
    @Request() req,
    @Param('userId') userId: string,
    @Body('is_active') isActive: boolean
  ) {
    return this.adminService.updateUserStatus(userId, isActive, req.user.sub);
  }

  @Post('users')
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.adminService.createUser(createUserDto);
  }

  @Put('users/:userId')
  @ApiOperation({ summary: 'Update user details' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  async updateUser(
    @Param('userId') userId: string,
    @Body() updateUserDto: UpdateUserDto
  ) {
    return this.adminService.updateUser(userId, updateUserDto);
  }

  @Put('users/:userId/password')
  @ApiOperation({ summary: 'Update user password (super admin only)' })
  @ApiResponse({ status: 200, description: 'User password updated' })
  async updateUserPassword(
    @Param('userId') userId: string,
    @Body('password') password: string
  ) {
    await this.adminService.updateUserPassword(userId, password);
    return { message: 'Password updated successfully' };
  }

  @Get('restaurants')
  @ApiOperation({ summary: 'Get restaurants for moderation' })
  @ApiResponse({ status: 200, description: 'Restaurants retrieved', type: RestaurantModerationDto })
  async getRestaurantsForModeration(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: RestaurantStatus
  ) {
    // Convert string parameters to numbers with defaults
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 20;
    
    // Validate that they are valid numbers
    if (isNaN(pageNum) || isNaN(limitNum)) {
      throw new BadRequestException('Page and limit must be valid numbers');
    }
    
    return this.adminService.getRestaurantsForModeration(pageNum, limitNum, status);
  }

  @Put('restaurants/:restaurantId/status')
  @ApiOperation({ summary: 'Update restaurant status (verify/reject/suspend)' })
  @ApiResponse({ status: 200, description: 'Restaurant status updated' })
  async updateRestaurantStatus(
    @Request() req,
    @Param('restaurantId') restaurantId: string,
    @Body() updateDto: UpdateRestaurantStatusDto
  ) {
    return this.adminService.updateRestaurantStatus(restaurantId, updateDto, req.user.sub);
  }

  @Get('financial-summary')
  @ApiOperation({ summary: 'Get platform financial summary' })
  @ApiResponse({ status: 200, description: 'Financial summary retrieved', type: FinancialSummaryDto })
  async getFinancialSummary(
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.adminService.getFinancialSummary(start, end);
  }

  @Get('user-activity')
  @ApiOperation({ summary: 'Get user activity report' })
  @ApiResponse({ status: 200, description: 'User activity report retrieved', type: UserActivityReportDto })
  async getUserActivityReport(@Query('days') days?: number) {
    return this.adminService.getUserActivityReport(days);
  }

  @Get('restaurants/:restaurantId/details')
  @ApiOperation({ summary: 'Get detailed restaurant information for moderation' })
  @ApiResponse({ status: 200, description: 'Restaurant details retrieved' })
  async getRestaurantDetails(@Param('restaurantId') restaurantId: string) {
    return this.adminService.getRestaurantDetails(restaurantId);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get super admin dashboard overview' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved' })
  async getDashboard() {
    const [analytics, pendingRestaurants, recentActivity] = await Promise.all([
      this.adminService.getPlatformAnalytics(7), // Last 7 days
      this.adminService.getRestaurantsForModeration(1, 5, RestaurantStatus.PENDING),
      this.adminService.getUserActivityReport(7)
    ]);

    return {
      analytics: {
        total_users: analytics.total_users,
        total_restaurants: analytics.total_restaurants,
        weekly_new_users: analytics.new_users_period,
        weekly_revenue: analytics.total_revenue,
      },
      pending_moderation: pendingRestaurants.total,
      recent_activity: recentActivity.activity_data.slice(0, 10),
    };
  }
}