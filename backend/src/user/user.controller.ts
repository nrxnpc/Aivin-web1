import { 
  Controller, 
  Get, 
  Post, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';

import { 
  GetInvitesDto, 
  SwipeActionDto, 
  UserStatsDto,
  RestaurantSummaryDto,
  VisitHistoryDto,
  InviteResponseDto 
} from './dto/user.dto';

@ApiTags('User')
@Controller('user')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('invites')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get personalized restaurant invites' })
  @ApiResponse({ status: 200, description: 'Invites retrieved successfully', type: InviteResponseDto })
  async getInvites(@Request() req, @Query('limit') limit?: string, @Query() filters?: Omit<GetInvitesDto, 'limit'>) {
    // Parse limit as number if provided
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    
    // Create filters object with proper typing
    const typedFilters: GetInvitesDto = {
      ...filters,
      limit: limitNum
    };
    
    console.log('getInvites called with typedFilters:', typedFilters);
    
    return this.userService.getInvites(req.user.sub, typedFilters);
  }

  @Post('swipe')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Record swipe action' })
  @ApiResponse({ status: 200, description: 'Swipe recorded successfully' })
  async recordSwipe(@Request() req, @Body() swipeData: SwipeActionDto) {
    return this.userService.recordSwipe(req.user.sub, swipeData);
  }

  @Get('favorites')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get user favorite restaurants' })
  @ApiResponse({ status: 200, description: 'Favorites retrieved', type: [RestaurantSummaryDto] })
  async getFavorites(@Request() req) {
    return this.userService.getFavorites(req.user.sub);
  }

  @Post('favorites/:restaurantId')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Add restaurant to favorites' })
  @ApiResponse({ status: 200, description: 'Added to favorites' })
  async addToFavorites(@Request() req, @Param('restaurantId') restaurantId: string) {
    return this.userService.addToFavorites(req.user.sub, restaurantId);
  }

  @Delete('favorites/:restaurantId')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Remove restaurant from favorites' })
  @ApiResponse({ status: 200, description: 'Removed from favorites' })
  async removeFromFavorites(@Request() req, @Param('restaurantId') restaurantId: string) {
    return this.userService.removeFromFavorites(req.user.sub, restaurantId);
  }

  @Get('history')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get user visit history' })
  @ApiResponse({ status: 200, description: 'History retrieved', type: [VisitHistoryDto] })
  async getVisitHistory(@Request() req) {
    return this.userService.getVisitHistory(req.user.sub);
  }

  @Get('stats')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get user statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved', type: UserStatsDto })
  async getUserStats(@Request() req) {
    return this.userService.getUserStats(req.user.sub);
  }

  @Get('restaurant/:id')
  @ApiOperation({ summary: 'Get restaurant details' })
  @ApiResponse({ status: 200, description: 'Restaurant details retrieved' })
  async getRestaurantDetails(@Request() req, @Param('id') restaurantId: string) {
    return this.userService.getRestaurantDetails(restaurantId, req.user?.sub);
  }

  @Post('restaurant/:id/view')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Record restaurant view action' })
  @ApiResponse({ status: 200, description: 'View recorded' })
  async recordView(@Request() req, @Param('id') restaurantId: string) {
    // This is automatically handled in getRestaurantDetails, but can be called separately
    return { success: true, message: 'View recorded' };
  }
}