import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { RestaurantService } from './restaurant.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';

import { 
  CreateMenuItemDto, 
  UpdateMenuItemDto,
  CreateCampaignDto,
  UpdateCampaignDto,
  DashboardStatsDto,
  RestaurantAnalyticsDto,
  IikoSettingsDto,
  IikoSyncResponseDto,
  UpdateRestaurantSettingsDto,
  AddRestaurantAdminDto,
  RemoveRestaurantAdminDto
} from './dto/restaurant.dto';

@ApiTags('Restaurant Admin')
@Controller('restaurant')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.RESTAURANT_ADMIN)
@ApiBearerAuth()
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get restaurant dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard stats retrieved', type: DashboardStatsDto })
  async getDashboard(@Request() req, @Query('restaurant_id') restaurantId?: string) {
    return this.restaurantService.getDashboardStats(req.user.sub, restaurantId);
  }

  @Get(':id/analytics')
  @ApiOperation({ summary: 'Get detailed restaurant analytics' })
  @ApiResponse({ status: 200, description: 'Analytics retrieved', type: RestaurantAnalyticsDto })
  async getAnalytics(
    @Request() req, 
    @Param('id') restaurantId: string,
    @Query('days') days?: number
  ) {
    return this.restaurantService.getAnalytics(req.user.sub, restaurantId, days);
  }

  // Menu Management
  @Get(':id/menu')
  @ApiOperation({ summary: 'Get restaurant menu items' })
  @ApiResponse({ status: 200, description: 'Menu items retrieved' })
  async getMenuItems(@Request() req, @Param('id') restaurantId: string) {
    return this.restaurantService.getMenuItems(req.user.sub, restaurantId);
  }

  @Post(':id/menu')
  @ApiOperation({ summary: 'Create new menu item' })
  @ApiResponse({ status: 201, description: 'Menu item created' })
  async createMenuItem(
    @Request() req, 
    @Param('id') restaurantId: string,
    @Body() createDto: CreateMenuItemDto
  ) {
    return this.restaurantService.createMenuItem(req.user.sub, restaurantId, createDto);
  }

  @Put('menu/:itemId')
  @ApiOperation({ summary: 'Update menu item' })
  @ApiResponse({ status: 200, description: 'Menu item updated' })
  async updateMenuItem(
    @Request() req, 
    @Param('itemId') itemId: string,
    @Body() updateDto: UpdateMenuItemDto
  ) {
    return this.restaurantService.updateMenuItem(req.user.sub, itemId, updateDto);
  }

  @Delete('menu/:itemId')
  @ApiOperation({ summary: 'Delete menu item' })
  @ApiResponse({ status: 200, description: 'Menu item deleted' })
  async deleteMenuItem(@Request() req, @Param('itemId') itemId: string) {
    return this.restaurantService.deleteMenuItem(req.user.sub, itemId);
  }

  // Campaign Management
  @Get(':id/campaigns')
  @ApiOperation({ summary: 'Get restaurant campaigns' })
  @ApiResponse({ status: 200, description: 'Campaigns retrieved' })
  async getCampaigns(@Request() req, @Param('id') restaurantId: string) {
    return this.restaurantService.getCampaigns(req.user.sub, restaurantId);
  }

  @Post(':id/campaigns')
  @ApiOperation({ summary: 'Create new campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created' })
  async createCampaign(
    @Request() req, 
    @Param('id') restaurantId: string,
    @Body() createDto: CreateCampaignDto
  ) {
    return this.restaurantService.createCampaign(req.user.sub, restaurantId, createDto);
  }

  @Put('campaigns/:campaignId')
  @ApiOperation({ summary: 'Update campaign' })
  @ApiResponse({ status: 200, description: 'Campaign updated' })
  async updateCampaign(
    @Request() req, 
    @Param('campaignId') campaignId: string,
    @Body() updateDto: UpdateCampaignDto
  ) {
    return this.restaurantService.updateCampaign(req.user.sub, campaignId, updateDto);
  }

  @Delete('campaigns/:campaignId')
  @ApiOperation({ summary: 'Delete campaign' })
  @ApiResponse({ status: 200, description: 'Campaign deleted' })
  async deleteCampaign(@Request() req, @Param('campaignId') campaignId: string) {
    return this.restaurantService.deleteCampaign(req.user.sub, campaignId);
  }

  // iiko Integration
  @Get(':id/iiko-settings')
  @ApiOperation({ summary: 'Get iiko integration settings' })
  @ApiResponse({ status: 200, description: 'iiko settings retrieved' })
  async getIikoSettings(@Request() req, @Param('id') restaurantId: string) {
    return this.restaurantService.getIikoSettings(req.user.sub, restaurantId);
  }

  @Put(':id/iiko-settings')
  @ApiOperation({ summary: 'Update iiko integration settings' })
  @ApiResponse({ status: 200, description: 'iiko settings updated' })
  async updateIikoSettings(
    @Request() req,
    @Param('id') restaurantId: string,
    @Body() updateDto: IikoSettingsDto
  ) {
    return this.restaurantService.updateIikoSettings(req.user.sub, restaurantId, updateDto);
  }

  @Post(':id/iiko-sync')
  @ApiOperation({ summary: 'Sync menu items from iiko' })
  @ApiResponse({ status: 200, description: 'Menu sync initiated', type: IikoSyncResponseDto })
  async syncIikoMenu(@Request() req, @Param('id') restaurantId: string) {
    return this.restaurantService.syncIikoMenu(req.user.sub, restaurantId);
  }

  @Put(':id/settings')
  @ApiOperation({ summary: 'Update restaurant settings' })
  @ApiResponse({ status: 200, description: 'Restaurant settings updated' })
  async updateRestaurantSettings(
    @Request() req,
    @Param('id') restaurantId: string,
    @Body() updateDto: UpdateRestaurantSettingsDto
  ) {
    return this.restaurantService.updateRestaurantSettings(req.user.sub, restaurantId, updateDto);
  }

  @Get(':id/admins')
  @ApiOperation({ summary: 'Get restaurant admins' })
  @ApiResponse({ status: 200, description: 'Restaurant admins retrieved' })
  async getRestaurantAdmins(@Request() req, @Param('id') restaurantId: string) {
    return this.restaurantService.getRestaurantAdmins(req.user.sub, restaurantId);
  }

  @Post(':id/admins')
  @ApiOperation({ summary: 'Add restaurant admin' })
  @ApiResponse({ status: 201, description: 'Restaurant admin added' })
  async addRestaurantAdmin(
    @Request() req,
    @Param('id') restaurantId: string,
    @Body() addDto: AddRestaurantAdminDto
  ) {
    return this.restaurantService.addRestaurantAdmin(req.user.sub, restaurantId, addDto);
  }

  @Delete(':id/admins')
  @ApiOperation({ summary: 'Remove restaurant admin' })
  @ApiResponse({ status: 200, description: 'Restaurant admin removed' })
  async removeRestaurantAdmin(
    @Request() req,
    @Param('id') restaurantId: string,
    @Body() removeDto: RemoveRestaurantAdminDto
  ) {
    return this.restaurantService.removeRestaurantAdmin(req.user.sub, restaurantId, removeDto);
  }

  @Post(':id/iiko-test')
  @ApiOperation({ summary: 'Test iiko connection' })
  @ApiResponse({ status: 200, description: 'Connection test completed' })
  async testIikoConnection(@Request() req, @Param('id') restaurantId: string) {
    return this.restaurantService.testIikoConnection(req.user.sub, restaurantId);
  }
}
