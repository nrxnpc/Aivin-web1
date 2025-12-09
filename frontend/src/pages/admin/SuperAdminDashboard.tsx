import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Calendar, Users, Store, TrendingUp, AlertTriangle, Shield, Settings, Database, FileText, DollarSign, Code } from 'lucide-react';
import { useAuthStore } from '../../store/auth';
import { adminAPI } from '../../api/admin';
import ReportsManagement from '../../components/admin/ReportsManagement';
import FinancialManagement from '../../components/admin/FinancialManagement';
import APIDocumentation from '../../components/admin/APIDocumentation';

interface PlatformStats {
  total_users: number;
  active_users_24h: number;
  total_restaurants: number;
  pending_restaurants: number;
  total_transactions: number;
  total_revenue: number;
  growth_rate: number;
  reported_issues: number;
}

interface SystemMetrics {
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

export const SuperAdminDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      console.log('Loading dashboard data...');
      
      // Log the auth token to make sure it's valid
      const token = localStorage.getItem('auth_token');
      console.log('Auth token exists:', !!token);
      
      const [statsData, metricsData] = await Promise.all([
        adminAPI.getPlatformStats(),
        adminAPI.getSystemMetrics(),
      ]);
      console.log('Received stats data:', statsData);
      console.log('Received metrics data:', metricsData);
      
      // Add validation to make sure we have valid data
      if (!statsData || typeof statsData !== 'object') {
        throw new Error('Invalid stats data received');
      }
      
      if (!metricsData || typeof metricsData !== 'object') {
        throw new Error('Invalid metrics data received');
      }
      
      setStats(statsData);
      setMetrics(metricsData);
      console.log('Dashboard data set successfully');
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Show error message to user
      toast.error('Ошибка загрузки данных дашборда. Попробуйте снова.');
      // Also log the error to help with debugging
      console.error('Full error details:', error.response?.data || error.message);
    } finally {
      setLoading(false);
      console.log('Loading finished');
    }
  };

  if (user?.role !== 'super_admin') {
    console.log('Access denied - User role:', user?.role)
    console.log('User object:', user)
    console.log('Full auth store state:', useAuthStore.getState())
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this area.</p>
          <p className="text-gray-500 text-sm mt-2">Expected role: super_admin, Actual role: {user?.role || 'undefined'}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: TrendingUp },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'restaurants', name: 'Restaurants', icon: Store },
    { id: 'campaigns', name: 'Campaigns', icon: FileText },
    { id: 'financial', name: 'Financial', icon: DollarSign },
    { id: 'reports', name: 'Reports', icon: FileText },
    { id: 'system', name: 'System', icon: Database },
    { id: 'api', name: 'API Docs', icon: Code },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Aivin CMS</h1>
              <p className="text-gray-600">Platform Management Dashboard</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Welcome back,</p>
                <p className="font-medium text-gray-900">{user?.first_name || 'Super Admin'}</p>
              </div>
              <div className="h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Shield className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewTab stats={stats} metrics={metrics} />
        )}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'restaurants' && <RestaurantsTab />}
        {activeTab === 'campaigns' && <CampaignsTab />}
        {activeTab === 'financial' && <FinancialManagement />}
        {activeTab === 'reports' && <ReportsManagement />}
        {activeTab === 'system' && <SystemTab metrics={metrics} />}
        {activeTab === 'api' && <APIDocumentation />}
        {activeTab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ stats: PlatformStats | null; metrics: SystemMetrics | null }> = ({ stats, metrics }) => {
  // If stats is null, show loading
  if (!stats) return <div>Loading...</div>;
  
  // Additional check to ensure stats has all required properties
  if (stats.total_users === undefined && stats.total_restaurants === undefined) {
    return <div>Error loading data. Please try again.</div>;
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats.total_users.toLocaleString(),
      change: `+${stats.active_users_24h} today`,
      icon: Users,
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600',
    },
    {
      title: 'Active Restaurants',
      value: stats.total_restaurants.toLocaleString(),
      change: `${stats.pending_restaurants} pending`,
      icon: Store,
      bgColor: 'bg-green-100',
      textColor: 'text-green-600',
    },
    {
      title: 'Total Revenue',
      value: `₽${stats.total_revenue.toLocaleString()}`,
      change: `++${stats.growth_rate}% growth`,
      icon: TrendingUp,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-600',
    },
    {
      title: 'Issues Reported',
      value: stats.reported_issues.toString(),
      change: 'Last 24h',
      icon: AlertTriangle,
      bgColor: 'bg-red-100',
      textColor: 'text-red-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-md ${card.bgColor}`}>
                  <Icon className={`h-6 w-6 ${card.textColor}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                  <p className="text-xs text-gray-500">{card.change}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* System Health */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Health</h3>
          {metrics && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">CPU Usage</span>
                <span className="text-sm font-medium">{metrics.cpu_usage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${metrics.cpu_usage}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Memory Usage</span>
                <span className="text-sm font-medium">{metrics.memory_usage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full"
                  style={{ width: `${metrics.memory_usage}%` }}
                ></div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Cache Hit Rate</span>
                <span className="text-sm font-medium">{metrics.cache_hit_rate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full"
                  style={{ width: `${metrics.cache_hit_rate}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">New restaurant approved: "Cafe Milano"</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">System backup completed successfully</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-sm text-gray-600">User reported payment issue</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-600">New campaign created by "Sushi Master"</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Users Tab Component
const UsersTab: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      // Pass default pagination parameters
      const response = await adminAPI.getUsers({
        page: 1,
        limit: 20
      });
      setUsers(response.users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId: string, status: string) => {
    try {
      // Convert 'active'/'banned' to boolean for is_active field
      const isActive = status === 'active';
      // Pass the correct parameter structure
      await adminAPI.updateUserStatus(userId, { is_active: isActive });
      loadUsers(); // Refresh the list
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowUserModal(true);
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setShowUserModal(true);
  };

  const handleSaveUser = async (userData: any) => {
    try {
      if (editingUser) {
        // Update existing user
        await adminAPI.updateUser(editingUser.id, userData);
      } else {
        // Create new user
        await adminAPI.createUser(userData);
      }
      setShowUserModal(false);
      loadUsers(); // Refresh the list
      toast.success(editingUser ? 'User updated successfully' : 'User created successfully');
    } catch (error) {
      console.error('Error saving user:', error);
      toast.error('Error saving user');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">User Management</h3>
            <button
              onClick={handleCreateUser}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Add User
            </button>
          </div>
          <div className="mt-4 flex space-x-4">
            <input
              type="text"
              placeholder="Search users..."
              className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user: any) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-gray-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.first_name} {user.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{user.email || 'No email'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      user.is_active ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {user.is_active ? 'active' : 'banned'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleEditUser(user)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Edit
                    </button>
                    {user.is_active ? (
                      <button
                        onClick={() => handleStatusChange(user.id, 'banned')}
                        className="text-red-600 hover:text-red-900"
                      >
                        Ban
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatusChange(user.id, 'active')}
                        className="text-green-600 hover:text-green-900"
                      >
                        Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {showUserModal && (
        <UserModal
          user={editingUser}
          onSave={handleSaveUser}
          onClose={() => setShowUserModal(false)}
        />
      )}
    </div>
  );
};

// User Modal Component
const UserModal: React.FC<{
  user: any;
  onSave: (userData: any) => void;
  onClose: () => void;
}> = ({ user, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    role: user?.role || 'user',
    password: '',
    is_active: user?.is_active !== undefined ? user.is_active : true, // Add is_active field
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {user ? 'Edit User' : 'Create User'}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="user">User</option>
                <option value="restaurant_admin">Restaurant Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            
            {!user && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required={!user}
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="is_active"
                value={formData.is_active.toString()}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  is_active: e.target.value === 'true'
                }))}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
            
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// Restaurants Tab Component
const RestaurantsTab: React.FC = () => {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRestaurantModal, setShowRestaurantModal] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<any>(null);

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      setLoading(true);
      // Pass default pagination parameters
      const response = await adminAPI.getRestaurants({
        page: 1,
        limit: 20
      });
      setRestaurants(response.restaurants);
    } catch (error) {
      console.error('Error loading restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (restaurantId: string, status: string) => {
    try {
      // Pass the correct parameter structure for restaurant status update
      await adminAPI.updateRestaurantStatus(restaurantId, { status: status as any });
      loadRestaurants(); // Refresh the list
    } catch (error) {
      console.error('Error updating restaurant status:', error);
    }
  };

  const handleCreateRestaurant = () => {
    setEditingRestaurant(null);
    setShowRestaurantModal(true);
  };

  const handleEditRestaurant = (restaurant: any) => {
    setEditingRestaurant(restaurant);
    setShowRestaurantModal(true);
  };

  const handleSaveRestaurant = async (restaurantData: any) => {
    try {
      if (editingRestaurant) {
        // Update existing restaurant
        await adminAPI.updateRestaurant(editingRestaurant.id, restaurantData);
      } else {
        // Create new restaurant
        await adminAPI.createRestaurant(restaurantData);
      }
      setShowRestaurantModal(false);
      loadRestaurants(); // Refresh the list
      toast.success(editingRestaurant ? 'Restaurant updated successfully' : 'Restaurant created successfully');
    } catch (error) {
      console.error('Error saving restaurant:', error);
      toast.error('Error saving restaurant');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Restaurant Management</h3>
            <button
              onClick={handleCreateRestaurant}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Add Restaurant
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Restaurant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {restaurants.map((restaurant: any) => (
                <tr key={restaurant.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
                        <Store className="h-6 w-6 text-gray-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{restaurant.name}</div>
                        <div className="text-sm text-gray-500">{restaurant.cuisine_type}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      restaurant.status === 'verified' ? 'bg-green-100 text-green-800' :
                      restaurant.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {restaurant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {restaurant.address}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ⭐ {restaurant.rating || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleEditRestaurant(restaurant)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Edit
                    </button>
                    {restaurant.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(restaurant.id, 'verified')}
                          className="text-green-600 hover:text-green-900"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusChange(restaurant.id, 'rejected')}
                          className="text-red-600 hover:text-red-900"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {restaurant.status === 'verified' && (
                      <button
                        onClick={() => handleStatusChange(restaurant.id, 'suspended')}
                        className="text-yellow-600 hover:text-yellow-900"
                      >
                        Suspend
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {showRestaurantModal && (
        <RestaurantModal
          restaurant={editingRestaurant}
          onSave={handleSaveRestaurant}
          onClose={() => setShowRestaurantModal(false)}
        />
      )}
    </div>
  );
};

// Restaurant Modal Component
const RestaurantModal: React.FC<{
  restaurant: any;
  onSave: (restaurantData: any) => void;
  onClose: () => void;
}> = ({ restaurant, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: restaurant?.name || '',
    description: restaurant?.description || '',
    cuisine_type: restaurant?.cuisine_type || '',
    address: restaurant?.address || '',
    coordinates: restaurant?.coordinates || '',
    phone: restaurant?.phone || '',
    email: restaurant?.email || '',
  });
  const [interiorPhotos, setInteriorPhotos] = useState<File[]>([]);
  const [logoPhoto, setLogoPhoto] = useState<File | null>(null);
  const [newAdminEmail, setNewAdminEmail] = useState(''); // For adding new admins
  const [restaurantAdmins, setRestaurantAdmins] = useState<any[]>([]); // Actual restaurant admins from API

  useEffect(() => {
    // Load restaurant admins if editing existing restaurant
    if (restaurant?.id) {
      loadRestaurantAdmins(restaurant.id);
    }
  }, [restaurant]);

  const loadRestaurantAdmins = async (restaurantId: string) => {
    try {
      const response = await adminAPI.getRestaurantAdmins(restaurantId);
      setRestaurantAdmins(response);
    } catch (error: any) {
      console.error('Error loading restaurant admins:', error);
      // Show a more detailed error message
      const errorMessage = error.response?.data?.message || error.message || 'Error loading restaurant admins';
      toast.error(`Failed to load restaurant admins: ${errorMessage}`);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInteriorPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setInteriorPhotos(prev => [...prev, ...files]);
    }
  };

  const handleLogoPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoPhoto(e.target.files[0]);
    }
  };

  // Function to add a restaurant admin
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newAdminEmail) {
      toast.error('Please enter an email address');
      return;
    }
    
    if (!restaurant || !restaurant.id) {
      toast.error('Restaurant information is missing');
      return;
    }
    
    try {
      // Search for user by email
      const response = await adminAPI.getUsers({ search: newAdminEmail });
      
      if (response.users.length === 0) {
        toast.error('No user found with this email');
        return;
      }
      
      const user = response.users[0];
      
      // Check if user is already an admin for this restaurant
      const isAdmin = restaurantAdmins.some((admin: any) => admin.user_id === user.id);
      if (isAdmin) {
        toast.error('This user is already an administrator for this restaurant');
        return;
      }
      
      // Add the user as a restaurant admin
      await adminAPI.addRestaurantAdmin(restaurant.id, { user_id: user.id });
      
      // Reload the admins list
      await loadRestaurantAdmins(restaurant.id);
      
      setNewAdminEmail('');
      toast.success(`Admin ${user.first_name} ${user.last_name} added successfully`);
    } catch (error: any) {
      console.error('Error adding admin:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error adding admin';
      toast.error(`Failed to add admin: ${errorMessage}`);
    }
  };

  // Function to remove a restaurant admin
  const handleRemoveAdmin = async (restaurantAdminId: string) => {
    if (!restaurant || !restaurant.id) {
      toast.error('Restaurant information is missing');
      return;
    }
    
    try {
      // Remove the admin
      await adminAPI.removeRestaurantAdmin(restaurant.id, { restaurant_admin_id: restaurantAdminId });
      
      // Reload the admins list
      await loadRestaurantAdmins(restaurant.id);
      
      toast.success('Admin removed successfully');
    } catch (error) {
      console.error('Error removing admin:', error);
      toast.error('Error removing admin');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Save restaurant data first
      await onSave(formData);
      
      // Upload photos if any
      if (interiorPhotos.length > 0 || logoPhoto) {
        // This would be implemented when backend endpoints are available
        toast.success('Restaurant saved successfully. Photo upload functionality will be implemented soon.');
      }
      
      onClose();
    } catch (error) {
      console.error('Error saving restaurant:', error);
      toast.error('Error saving restaurant');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {restaurant ? 'Edit Restaurant' : 'Create Restaurant'}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cuisine Type
              </label>
              <input
                type="text"
                name="cuisine_type"
                value={formData.cuisine_type}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Coordinates (lat,lon)
              </label>
              <input
                type="text"
                name="coordinates"
                value={formData.coordinates}
                onChange={handleChange}
                placeholder="55.7558,37.6173"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">Format: latitude,longitude (e.g., 55.7558,37.6173)</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoPhotoChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Interior Photos
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleInteriorPhotoChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {interiorPhotos.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {interiorPhotos.map((file, index) => (
                    <div key={index} className="relative">
                      <span className="text-xs bg-gray-200 rounded px-2 py-1">
                        {file.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Restaurant Admins Section */}
            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-md font-medium text-gray-900 mb-3">Restaurant Administrators</h4>
              
              {/* Add Admin Form */}
              <div className="mb-4">
                <form onSubmit={handleAddAdmin} className="flex space-x-2">
                  <input
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Enter user email"
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Add Admin
                  </button>
                </form>
              </div>
              
              {/* Admins List */}
              <div className="space-y-2">
                {/* Owner */}
                {restaurant?.owner && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {restaurant.owner.name.charAt(0)}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{restaurant.owner.name}</p>
                        <p className="text-xs text-gray-500">{restaurant.owner.email}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Owner
                    </span>
                  </div>
                )}
                
                {/* Additional Admins */}
                {restaurantAdmins.length > 0 ? (
                  restaurantAdmins.map((admin) => (
                    <div key={admin.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {admin.user.first_name.charAt(0)}
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">
                            {admin.user.first_name} {admin.user.last_name}
                          </p>
                          <p className="text-xs text-gray-500">{admin.user.email}</p>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => handleRemoveAdmin(admin.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic">No additional administrators assigned</p>
                )}
              </div>
            </div>
            
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// Campaigns Tab Component
const CampaignsTab: React.FC = () => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      // For now, we'll use mock data since there's no API endpoint yet
      // In a real implementation, this would call adminAPI.getCampaigns()
      const mockCampaigns = [
        {
          id: '1',
          name: 'Summer Special',
          description: '20% off all dishes',
          discount_type: 'percentage',
          discount_value: 20,
          status: 'active',
          starts_at: '2025-08-01T00:00:00Z',
          ends_at: '2025-08-31T23:59:59Z',
          usage_count: 45,
          usage_limit: 100,
        },
        {
          id: '2',
          name: 'Happy Hour',
          description: 'Buy one get one free drinks',
          discount_type: 'bogo',
          discount_value: 0,
          status: 'active',
          starts_at: '2025-09-01T00:00:00Z',
          ends_at: '2025-09-30T23:59:59Z',
          usage_count: 12,
          usage_limit: 50,
        },
      ];
      setCampaigns(mockCampaigns);
    } catch (error) {
      console.error('Error loading campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Campaign Management</h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              Add Campaign
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Campaign
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Discount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaigns.map((campaign: any) => (
                <tr key={campaign.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                      <div className="text-sm text-gray-500">{campaign.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.discount_type === 'percentage' 
                      ? `${campaign.discount_value}% off` 
                      : campaign.discount_type === 'bogo'
                      ? 'Buy one get one free'
                      : `${campaign.discount_value} ₽ off`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                      campaign.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(campaign.starts_at).toLocaleDateString()} - {new Date(campaign.ends_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.usage_count} / {campaign.usage_limit || '∞'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button className="text-blue-600 hover:text-blue-900">
                      Edit
                    </button>
                    <button className="text-red-600 hover:text-red-900">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// System Tab Component
const SystemTab: React.FC<{ metrics: SystemMetrics | null }> = ({ metrics }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Performance</h3>
          {metrics && (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">API Response Time</span>
                  <span className="text-sm font-medium">{metrics.api_response_time}ms</span>
                </div>
                <div className="text-xs text-gray-500">Average response time for API calls</div>
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">Database Connections</span>
                  <span className="text-sm font-medium">{metrics.database_connections}/100</span>
                </div>
                <div className="text-xs text-gray-500">Active database connections</div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Actions</h3>
          <div className="space-y-3">
            <button className="w-full text-left p-3 rounded-md border border-gray-200 hover:bg-gray-50">
              <div className="font-medium text-gray-900">Database Backup</div>
              <div className="text-sm text-gray-500">Create a full database backup</div>
            </button>
            <button className="w-full text-left p-3 rounded-md border border-gray-200 hover:bg-gray-50">
              <div className="font-medium text-gray-900">Clear Cache</div>
              <div className="text-sm text-gray-500">Clear Redis cache and restart services</div>
            </button>
            <button className="w-full text-left p-3 rounded-md border border-gray-200 hover:bg-gray-50">
              <div className="font-medium text-gray-900">Export Analytics</div>
              <div className="text-sm text-gray-500">Download platform analytics report</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Settings Tab Component
const SettingsTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Platform Settings</h3>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Platform Commission Rate (%)
            </label>
            <input
              type="number"
              defaultValue="10"
              min="0"
              max="50"
              className="w-32 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">Commission taken from restaurant orders</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Order Amount (₽)
            </label>
            <input
              type="number"
              defaultValue="500"
              min="0"
              className="w-32 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">Minimum order amount for delivery</p>
          </div>

          <div>
            <label className="flex items-center space-x-3">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm font-medium text-gray-700">
                Enable automatic restaurant verification
              </span>
            </label>
            <p className="text-sm text-gray-500 mt-1">Automatically verify restaurants with complete profiles</p>
          </div>

          <div>
            <label className="flex items-center space-x-3">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm font-medium text-gray-700">
                Enable user referral system
              </span>
            </label>
            <p className="text-sm text-gray-500 mt-1">Allow users to refer friends and earn rewards</p>
          </div>

          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;