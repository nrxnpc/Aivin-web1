import React, { useState, useEffect } from 'react';
import { 
  Code, 
  Server, 
  Activity, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Database,
  Zap,
  Globe,
  Copy,
  ExternalLink
} from 'lucide-react';
import { adminAPI } from '../../api/admin';

interface APIEndpoint {
  method: string;
  path: string;
  description: string;
  auth_required: boolean;
  roles: string[];
  parameters?: Array<{
    name: string;
    type: string;
    required: boolean;
    description: string;
  }>;
  example_request?: string;
  example_response?: string;
}

interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  services: Array<{
    name: string;
    status: 'up' | 'down' | 'degraded';
    response_time: number;
    last_check: string;
    uptime: number;
  }>;
  database: {
    status: 'connected' | 'disconnected';
    connections: number;
    query_time: number;
  };
  cache: {
    status: 'connected' | 'disconnected';
    hit_rate: number;
    memory_usage: number;
  };
}

export const APIDocumentation: React.FC = () => {
  const [activeTab, setActiveTab] = useState('endpoints');
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('auth');

  useEffect(() => {
    loadSystemHealth();
    const interval = setInterval(loadSystemHealth, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadSystemHealth = async () => {
    try {
      const data = await adminAPI.getSystemHealth();
      setHealth(data);
    } catch (error) {
      console.error('Error loading system health:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const apiEndpoints: Record<string, APIEndpoint[]> = {
    auth: [
      {
        method: 'POST',
        path: '/api/auth/telegram',
        description: 'Authenticate user via Telegram Web App',
        auth_required: false,
        roles: [],
        parameters: [
          { name: 'initData', type: 'string', required: true, description: 'Telegram Web App init data' },
          { name: 'hash', type: 'string', required: true, description: 'HMAC hash for verification' }
        ],
        example_request: `{
  "initData": "query_id=...",
  "hash": "abc123..."
}`,
        example_response: `{
  "access_token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "first_name": "John",
    "role": "user"
  }
}`
      },
      {
        method: 'POST',
        path: '/api/auth/login',
        description: 'Login with email and password (admin users)',
        auth_required: false,
        roles: [],
        parameters: [
          { name: 'email', type: 'string', required: true, description: 'Admin email address' },
          { name: 'password', type: 'string', required: true, description: 'Admin password' }
        ]
      }
    ],
    user: [
      {
        method: 'GET',
        path: '/api/user/invites',
        description: 'Get personalized restaurant recommendations',
        auth_required: true,
        roles: ['user'],
        parameters: [
          { name: 'cuisine', type: 'string', required: false, description: 'Filter by cuisine type' },
          { name: 'budget_min', type: 'number', required: false, description: 'Minimum budget in rubles' },
          { name: 'budget_max', type: 'number', required: false, description: 'Maximum budget in rubles' },
          { name: 'limit', type: 'number', required: false, description: 'Number of results (default: 10)' }
        ]
      },
      {
        method: 'POST',
        path: '/api/user/swipe',
        description: 'Record user swipe action for AI learning',
        auth_required: true,
        roles: ['user'],
        parameters: [
          { name: 'restaurant_id', type: 'string', required: true, description: 'Restaurant ID' },
          { name: 'action', type: 'string', required: true, description: 'like, dislike, or super_like' },
          { name: 'context', type: 'object', required: false, description: 'Additional context data' }
        ]
      }
    ],
    restaurant: [
      {
        method: 'GET',
        path: '/api/restaurant/dashboard',
        description: 'Get restaurant dashboard analytics',
        auth_required: true,
        roles: ['restaurant_admin'],
        parameters: [
          { name: 'period', type: 'string', required: false, description: 'Time period: 7d, 30d, 90d' }
        ]
      },
      {
        method: 'POST',
        path: '/api/restaurant/:id/menu',
        description: 'Add menu item to restaurant',
        auth_required: true,
        roles: ['restaurant_admin'],
        parameters: [
          { name: 'name', type: 'string', required: true, description: 'Menu item name' },
          { name: 'description', type: 'string', required: false, description: 'Item description' },
          { name: 'price', type: 'number', required: true, description: 'Item price in rubles' },
          { name: 'category', type: 'string', required: true, description: 'Food category' }
        ]
      }
    ],
    admin: [
      {
        method: 'GET',
        path: '/api/admin/analytics',
        description: 'Get platform-wide analytics',
        auth_required: true,
        roles: ['super_admin'],
        parameters: []
      },
      {
        method: 'PUT',
        path: '/api/admin/users/:id/status',
        description: 'Update user status (ban, activate, suspend)',
        auth_required: true,
        roles: ['super_admin'],
        parameters: [
          { name: 'status', type: 'string', required: true, description: 'active, banned, or suspended' },
          { name: 'reason', type: 'string', required: false, description: 'Reason for status change' }
        ]
      }
    ]
  };

  const tabs = [
    { id: 'endpoints', name: 'API Endpoints', icon: Code },
    { id: 'health', name: 'System Health', icon: Activity },
    { id: 'monitoring', name: 'Monitoring', icon: Server },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">API Documentation & Monitoring</h2>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            health?.status === 'healthy' ? 'bg-green-500' :
            health?.status === 'degraded' ? 'bg-yellow-500' :
            'bg-red-500'
          }`}></div>
          <span className="text-sm text-gray-600">
            System Status: {health?.status || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Tabs */}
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

      {/* Content */}
      {activeTab === 'endpoints' && (
        <APIEndpointsTab 
          endpoints={apiEndpoints} 
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onCopy={copyToClipboard}
        />
      )}
      {activeTab === 'health' && (
        <SystemHealthTab health={health} loading={loading} />
      )}
      {activeTab === 'monitoring' && (
        <MonitoringTab />
      )}
    </div>
  );
};

// API Endpoints Tab
const APIEndpointsTab: React.FC<{
  endpoints: Record<string, APIEndpoint[]>;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onCopy: (text: string) => void;
}> = ({ endpoints, selectedCategory, onCategoryChange, onCopy }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Categories Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium text-gray-900 mb-4">API Categories</h3>
          <nav className="space-y-2">
            {Object.keys(endpoints).map((category) => (
              <button
                key={category}
                onClick={() => onCategoryChange(category)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium ${
                  selectedCategory === category
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
                <span className="ml-2 text-xs text-gray-500">
                  ({endpoints[category].length})
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Endpoints List */}
      <div className="lg:col-span-3">
        <div className="space-y-4">
          {endpoints[selectedCategory]?.map((endpoint, index) => (
            <div key={index} className="bg-white rounded-lg shadow">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      endpoint.method === 'GET' ? 'bg-green-100 text-green-800' :
                      endpoint.method === 'POST' ? 'bg-blue-100 text-blue-800' :
                      endpoint.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {endpoint.method}
                    </span>
                    <code className="text-sm font-mono text-gray-900">
                      {endpoint.path}
                    </code>
                  </div>
                  <div className="flex items-center space-x-2">
                    {endpoint.auth_required && (
                      <span className="px-2 py-1 text-xs font-medium rounded bg-orange-100 text-orange-800">
                        Auth Required
                      </span>
                    )}
                    <button
                      onClick={() => onCopy(endpoint.path)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-gray-700 mb-4">{endpoint.description}</p>

                {endpoint.roles.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Required Roles:</h4>
                    <div className="flex flex-wrap gap-2">
                      {endpoint.roles.map((role) => (
                        <span key={role} className="px-2 py-1 text-xs font-medium rounded bg-purple-100 text-purple-800">
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {endpoint.parameters && endpoint.parameters.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Parameters:</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Name
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Type
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Required
                            </th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              Description
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {endpoint.parameters.map((param) => (
                            <tr key={param.name}>
                              <td className="px-3 py-2 text-sm font-mono text-gray-900">
                                {param.name}
                              </td>
                              <td className="px-3 py-2 text-sm text-gray-500">
                                {param.type}
                              </td>
                              <td className="px-3 py-2 text-sm">
                                {param.required ? (
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                ) : (
                                  <span className="text-gray-400">Optional</span>
                                )}
                              </td>
                              <td className="px-3 py-2 text-sm text-gray-700">
                                {param.description}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {endpoint.example_request && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Example Request:</h4>
                    <div className="bg-gray-900 rounded-md p-4 overflow-x-auto">
                      <pre className="text-sm text-green-400">
                        <code>{endpoint.example_request}</code>
                      </pre>
                    </div>
                  </div>
                )}

                {endpoint.example_response && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Example Response:</h4>
                    <div className="bg-gray-900 rounded-md p-4 overflow-x-auto">
                      <pre className="text-sm text-blue-400">
                        <code>{endpoint.example_response}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// System Health Tab
const SystemHealthTab: React.FC<{
  health: SystemHealth | null;
  loading: boolean;
}> = ({ health, loading }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!health) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-gray-500">Unable to load system health data</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">System Status</h3>
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${
            health.status === 'healthy' ? 'bg-green-100 text-green-800' :
            health.status === 'degraded' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {health.status === 'healthy' ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span className="font-medium capitalize">{health.status}</span>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {health.services.map((service) => (
          <div key={service.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-900">{service.name}</h4>
              <div className={`w-3 h-3 rounded-full ${
                service.status === 'up' ? 'bg-green-500' :
                service.status === 'degraded' ? 'bg-yellow-500' :
                'bg-red-500'
              }`}></div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Response Time:</span>
                <span className="font-medium">{service.response_time}ms</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Uptime:</span>
                <span className="font-medium">{service.uptime.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Last Check:</span>
                <span className="font-medium">
                  {new Date(service.last_check).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Database & Cache Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Database className="h-6 w-6 text-blue-600" />
            <h4 className="text-lg font-medium text-gray-900">Database</h4>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className={`font-medium ${
                health.database.status === 'connected' ? 'text-green-600' : 'text-red-600'
              }`}>
                {health.database.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Connections:</span>
              <span className="font-medium">{health.database.connections}/100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Query Time:</span>
              <span className="font-medium">{health.database.query_time}ms</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Zap className="h-6 w-6 text-orange-600" />
            <h4 className="text-lg font-medium text-gray-900">Cache (Redis)</h4>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Status:</span>
              <span className={`font-medium ${
                health.cache.status === 'connected' ? 'text-green-600' : 'text-red-600'
              }`}>
                {health.cache.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Hit Rate:</span>
              <span className="font-medium">{health.cache.hit_rate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Memory Usage:</span>
              <span className="font-medium">{health.cache.memory_usage}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Monitoring Tab
const MonitoringTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
            <Globe className="h-6 w-6 text-blue-600 mb-2" />
            <h4 className="font-medium text-gray-900">API Docs</h4>
            <p className="text-sm text-gray-500">Open Swagger documentation</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
            <Server className="h-6 w-6 text-green-600 mb-2" />
            <h4 className="font-medium text-gray-900">Server Logs</h4>
            <p className="text-sm text-gray-500">View application logs</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
            <Database className="h-6 w-6 text-purple-600 mb-2" />
            <h4 className="font-medium text-gray-900">Database Admin</h4>
            <p className="text-sm text-gray-500">Access database interface</p>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">External Links</h3>
        <div className="space-y-3">
          <a
            href="http://localhost:3001/api/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="flex items-center space-x-3">
              <Code className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">Swagger API Documentation</span>
            </div>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </a>
          <a
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="flex items-center space-x-3">
              <Zap className="h-5 w-5 text-orange-600" />
              <span className="font-medium text-gray-900">AI Engine API Docs</span>
            </div>
            <ExternalLink className="h-4 w-4 text-gray-400" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default APIDocumentation;