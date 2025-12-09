import api from './api';

export interface PlatformStats {
  total_users: number;
  active_users_24h: number;
  total_restaurants: number;
  pending_restaurants: number;
  total_transactions: number;
  total_revenue: number;
  growth_rate: number;
  reported_issues: number;
}

export interface SystemMetrics {
  cpu_usage: number;
  memory_usage: number;
  database_connections: number;
  api_response_time: number;
  cache_hit_rate: number;
}

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
  telegram_id?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisine_type: string;
  address: string;
  coordinates: string;
  phone: string;
  email: string;
  rating: number;
  status: string;
  created_at: string;
  owner: {
    id: string;
    name: string;
    email: string;
  };
}

export interface UpdateUserStatusDto {
  status: 'active' | 'banned' | 'suspended';
  reason?: string;
}

export interface UpdateRestaurantStatusDto {
  status: 'pending' | 'verified' | 'rejected' | 'suspended';
  reason?: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role: string;
}

export interface UpdateUserDto {
  email?: string;
  first_name?: string;
  last_name?: string;
  role?: string;
}

export interface CreateRestaurantDto {
  name: string;
  description: string;
  cuisine_type: string;
  address: string;
  phone: string;
  email: string;
}

export interface UpdateRestaurantDto {
  name?: string;
  description?: string;
  cuisine_type?: string;
  address?: string;
  coordinates?: string;
  phone?: string;
  email?: string;
  images?: string[];
}

export interface UploadImageDto {
  file: File;
  type: 'restaurant_interior' | 'menu_item' | 'restaurant_logo';
  entityId: string; // restaurant ID or menu item ID
}

class AdminAPI {
  /**
   * Get platform-wide statistics
   */
  async getPlatformStats(): Promise<PlatformStats> {
    try {
      const response = await api.get('/api/admin/dashboard');
      console.log('Dashboard response:', response.data);
      
      // Transform dashboard data to match PlatformStats interface
      // Handle cases where some data might be missing
      const analytics = response.data.analytics || {};
      
      return {
        total_users: analytics.total_users || 0,
        active_users_24h: analytics.weekly_new_users || 0,
        total_restaurants: analytics.total_restaurants || 0,
        pending_restaurants: response.data.pending_moderation || 0,
        total_transactions: 0, // Not provided in dashboard
        total_revenue: analytics.weekly_revenue || 0,
        growth_rate: 0, // Not provided in dashboard
        reported_issues: 0 // Not provided in dashboard
      };
    } catch (error) {
      console.error('Error in getPlatformStats:', error);
      throw error;
    }
  }

  /**
   * Get system performance metrics
   */
  async getSystemMetrics(): Promise<SystemMetrics> {
    try {
      // Use dashboard endpoint which includes system metrics
      const response = await api.get('/api/admin/dashboard');
      // For now, return mock data since the dashboard doesn't include system metrics
      return {
        cpu_usage: 45,
        memory_usage: 67,
        database_connections: 12,
        api_response_time: 42,
        cache_hit_rate: 89
      };
    } catch (error) {
      console.error('Error in getSystemMetrics:', error);
      throw error;
    }
  }

  /**
   * Get financial summary
   */
  async getFinancialSummary() {
    const response = await api.get('/api/admin/financial-summary');
    return response.data;
  }

  /**
   * Get all users with pagination and filtering
   */
  async getUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    role?: string;
  }): Promise<{
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const response = await api.get('/api/admin/users', { params });
    console.log('Users response:', response.data);
    
    // Transform the response to match the User interface
    // Handle cases where some data might be missing
    const transformedUsers = (response.data.users || []).map((user: any) => ({
      id: user.id || '',
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || undefined,
      role: user.role || 'user',
      is_active: user.is_active !== undefined ? user.is_active : true, // Default to true if not provided
      created_at: user.created_at || new Date().toISOString(),
      last_login: user.last_active_at || undefined,
      telegram_id: user.telegram_id || undefined
    }));
    
    return {
      users: transformedUsers,
      total: response.data.total || 0,
      page: response.data.page || 1,
      limit: response.data.limit || 20,
      totalPages: response.data.total_pages || 0
    };
  }

  /**
   * Get specific user details
   */
  async getUser(userId: string): Promise<User & { statistics: any }> {
    const response = await api.get(`/api/admin/users/${userId}`);
    return response.data;
  }

  /**
   * Update user status (ban, activate, suspend)
   */
  async updateUserStatus(userId: string, data: { is_active: boolean }): Promise<void> {
    await api.put(`/api/admin/users/${userId}/status`, { is_active: data.is_active });
  }

  /**
   * Delete user account
   */
  async deleteUser(userId: string): Promise<void> {
    await api.delete(`/api/admin/users/${userId}`);
  }

  /**
   * Get all restaurants with filtering
   */
  async getRestaurants(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    cuisine_type?: string;
  }): Promise<{
    restaurants: Restaurant[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const response = await api.get('/api/admin/restaurants', { params });
    return response.data;
  }

  /**
   * Get specific restaurant details
   */
  async getRestaurant(restaurantId: string): Promise<Restaurant & { 
    menu_items: any[];
    campaigns: any[];
    analytics: any;
  }> {
    const response = await api.get(`/api/admin/restaurants/${restaurantId}/details`);
    return response.data;
  }

  /**
   * Update restaurant status (verify, reject, suspend)
   */
  async updateRestaurantStatus(restaurantId: string, data: UpdateRestaurantStatusDto): Promise<void> {
    await api.put(`/api/admin/restaurants/${restaurantId}/status`, data);
  }

  /**
   * Delete restaurant
   */
  async deleteRestaurant(restaurantId: string): Promise<void> {
    await api.delete(`/api/admin/restaurants/${restaurantId}`);
  }

  /**
   * Get platform transactions
   */
  async getTransactions(params?: {
    page?: number;
    limit?: number;
    start_date?: string;
    end_date?: string;
    status?: string;
    restaurant_id?: string;
  }) {
    const response = await api.get('/api/admin/transactions', { params });
    return response.data;
  }

  /**
   * Get specific transaction details
   */
  async getTransaction(transactionId: string) {
    const response = await api.get(`/api/admin/transactions/${transactionId}`);
    return response.data;
  }

  /**
   * Get platform-wide campaigns
   */
  async getCampaigns(params?: {
    page?: number;
    limit?: number;
    status?: string;
    restaurant_id?: string;
  }) {
    const response = await api.get('/api/admin/campaigns', { params });
    return response.data;
  }

  /**
   * Update campaign status
   */
  async updateCampaignStatus(campaignId: string, status: string) {
    await api.put(`/api/admin/campaigns/${campaignId}/status`, { status });
  }

  /**
   * Get reported issues/complaints
   */
  async getReportedIssues(params?: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
  }) {
    const response = await api.get('/api/admin/reports', { params });
    return response.data;
  }

  /**
   * Update reported issue status
   */
  async updateReportStatus(reportId: string, status: string, resolution?: string) {
    await api.put(`/api/admin/reports/${reportId}`, { status, resolution });
  }

  /**
   * Get platform audit logs
   */
  async getAuditLogs(params?: {
    page?: number;
    limit?: number;
    user_id?: string;
    action?: string;
    start_date?: string;
    end_date?: string;
  }) {
    const response = await api.get('/api/admin/audit-logs', { params });
    return response.data;
  }

  /**
   * Export platform data
   */
  async exportData(type: 'users' | 'restaurants' | 'transactions' | 'analytics', format: 'csv' | 'json' = 'csv') {
    const response = await api.get(`/api/admin/export/${type}`, {
      params: { format },
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `aivin_${type}_${new Date().toISOString().split('T')[0]}.${format}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Send platform-wide notification
   */
  async sendNotification(data: {
    title: string;
    message: string;
    target: 'all' | 'users' | 'restaurants';
    user_ids?: string[];
    restaurant_ids?: string[];
  }) {
    const response = await api.post('/api/admin/notifications', data);
    return response.data;
  }

  /**
   * Update platform settings
   */
  async updatePlatformSettings(settings: {
    commission_rate?: number;
    minimum_order_amount?: number;
    auto_verify_restaurants?: boolean;
    enable_referrals?: boolean;
    maintenance_mode?: boolean;
  }) {
    const response = await api.put('/api/admin/settings', settings);
    return response.data;
  }

  /**
   * Get platform settings
   */
  async getPlatformSettings() {
    const response = await api.get('/api/admin/settings');
    return response.data;
  }

  /**
   * Trigger system actions
   */
  async triggerSystemAction(action: 'backup' | 'clear_cache' | 'restart_services' | 'update_search_index') {
    const response = await api.post(`/api/admin/system/${action}`);
    return response.data;
  }

  /**
   * Get system health status
   */
  async getSystemHealth() {
    const response = await api.get('/api/admin/system/health');
    return response.data;
  }

  /**
   * Create a new user
   */
  async createUser(userData: CreateUserDto): Promise<User> {
    const response = await api.post('/api/admin/users', userData);
    return response.data;
  }

  /**
   * Update user details
   */
  async updateUser(userId: string, userData: UpdateUserDto): Promise<User> {
    const response = await api.put(`/api/admin/users/${userId}`, userData);
    return response.data;
  }

  /**
   * Create a new restaurant
   */
  async createRestaurant(restaurantData: CreateRestaurantDto): Promise<Restaurant> {
    const response = await api.post('/api/admin/restaurants', restaurantData);
    return response.data;
  }

  /**
   * Update restaurant details
   */
  async updateRestaurant(restaurantId: string, restaurantData: UpdateRestaurantDto): Promise<Restaurant> {
    const response = await api.put(`/api/admin/restaurants/${restaurantId}`, restaurantData);
    return response.data;
  }

  /**
   * Update restaurant settings (for restaurant admins)
   */
  async updateRestaurantSettings(restaurantId: string, settingsData: UpdateRestaurantDto): Promise<Restaurant> {
    const response = await api.put(`/api/restaurant/${restaurantId}/settings`, settingsData);
    return response.data;
  }

  /**
   * Upload images for restaurants or menu items
   */
  async uploadImage(uploadData: UploadImageDto): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', uploadData.file);
    formData.append('type', uploadData.type);
    formData.append('entityId', uploadData.entityId);
    
    const response = await api.post('/api/admin/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  /**
   * Get images for a restaurant or menu item
   */
  async getImages(entityId: string, type: 'restaurant' | 'menu'): Promise<{ url: string }[]> {
    const response = await api.get(`/api/admin/images/${entityId}`, {
      params: { type }
    });
    return response.data;
  }

  /**
   * Create super admin user
   */
  async createSuperAdmin(data: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) {
    const response = await api.post('/api/admin/super-admin', data);
    return response.data;
  }

  /**
   * Set password for existing user (super admin only)
   */
  async setUserPassword(userId: string, password: string) {
    const response = await api.put(`/api/admin/users/${userId}/password`, { password });
    return response.data;
  }

  /**
   * Update admin permissions
   */
  async updateAdminPermissions(userId: string, permissions: string[]) {
    const response = await api.put(`/api/admin/users/${userId}/permissions`, { permissions });
    return response.data;
  }

  /**
   * Get restaurant admins
   */
  async getRestaurantAdmins(restaurantId: string) {
    const response = await api.get(`/api/restaurant/${restaurantId}/admins`);
    return response.data;
  }

  /**
   * Add restaurant admin
   */
  async addRestaurantAdmin(restaurantId: string, data: { user_id: string }) {
    const response = await api.post(`/api/restaurant/${restaurantId}/admins`, data);
    return response.data;
  }

  /**
   * Remove restaurant admin
   */
  async removeRestaurantAdmin(restaurantId: string, data: { restaurant_admin_id: string }) {
    const response = await api.delete(`/api/restaurant/${restaurantId}/admins`, { data });
    return response.data;
  }
}

export const adminAPI = new AdminAPI();
export default adminAPI;