import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download, 
  CreditCard,
  PieChart,
  BarChart3
} from 'lucide-react';
import { adminAPI } from '../../api/admin';

interface FinancialSummary {
  total_revenue: number;
  commission_earned: number;
  pending_payments: number;
  processed_payments: number;
  monthly_growth: number;
  top_restaurants: Array<{
    id: string;
    name: string;
    revenue: number;
    commission: number;
    orders_count: number;
  }>;
  revenue_by_month: Array<{
    month: string;
    revenue: number;
    commission: number;
    orders: number;
  }>;
  payment_methods: Array<{
    method: string;
    count: number;
    amount: number;
    percentage: number;
  }>;
}

interface Transaction {
  id: string;
  user: {
    id: string;
    name: string;
  };
  restaurant: {
    id: string;
    name: string;
  };
  amount: number;
  commission: number;
  status: string;
  payment_method: string;
  created_at: string;
  confirmed_at?: string;
}

export const FinancialManagement: React.FC = () => {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    loadFinancialData();
  }, [dateRange]);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      const [summaryData, transactionsData] = await Promise.all([
        adminAPI.getFinancialSummary(),
        adminAPI.getTransactions({ 
          limit: 50,
          ...(dateRange !== 'all' && {
            start_date: getStartDate(dateRange),
            end_date: new Date().toISOString()
          })
        }),
      ]);
      
      setSummary(summaryData);
      setTransactions(transactionsData.transactions || []);
    } catch (error) {
      console.error('Error loading financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStartDate = (range: string): string => {
    const now = new Date();
    switch (range) {
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
      case '1y':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return new Date(0).toISOString();
    }
  };

  const exportFinancialReport = async () => {
    try {
      await adminAPI.exportData('transactions', 'csv');
    } catch (error) {
      console.error('Error exporting financial report:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Financial Management</h2>
        <div className="flex items-center space-x-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
            <option value="all">All time</option>
          </select>
          <button
            onClick={exportFinancialReport}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: DollarSign },
            { id: 'analytics', name: 'Analytics', icon: BarChart3 },
            { id: 'transactions', name: 'Transactions', icon: CreditCard },
          ].map((tab) => {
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
      {activeTab === 'overview' && summary && (
        <OverviewTab summary={summary} />
      )}
      {activeTab === 'analytics' && summary && (
        <AnalyticsTab summary={summary} />
      )}
      {activeTab === 'transactions' && (
        <TransactionsTab transactions={transactions} />
      )}
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ summary: FinancialSummary }> = ({ summary }) => {
  const statsCards = [
    {
      title: 'Total Revenue',
      value: `₽${summary.total_revenue.toLocaleString()}`,
      change: `+${summary.monthly_growth}%`,
      changeType: summary.monthly_growth > 0 ? 'increase' : 'decrease',
      icon: DollarSign,
      color: 'blue',
    },
    {
      title: 'Commission Earned',
      value: `₽${summary.commission_earned.toLocaleString()}`,
      change: `₽${(summary.commission_earned * 0.1).toLocaleString()} this month`,
      changeType: 'increase',
      icon: TrendingUp,
      color: 'green',
    },
    {
      title: 'Processed Payments',
      value: summary.processed_payments.toLocaleString(),
      change: `${summary.pending_payments} pending`,
      changeType: 'neutral',
      icon: CreditCard,
      color: 'purple',
    },
    {
      title: 'Growth Rate',
      value: `${summary.monthly_growth}%`,
      change: 'vs last month',
      changeType: summary.monthly_growth > 0 ? 'increase' : 'decrease',
      icon: summary.monthly_growth > 0 ? TrendingUp : TrendingDown,
      color: summary.monthly_growth > 0 ? 'green' : 'red',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-md bg-${card.color}-100`}>
                  <Icon className={`h-6 w-6 text-${card.color}-600`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                  <p className={`text-xs ${
                    card.changeType === 'increase' ? 'text-green-600' :
                    card.changeType === 'decrease' ? 'text-red-600' :
                    'text-gray-500'
                  }`}>
                    {card.change}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Top Restaurants */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Top Performing Restaurants</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {summary.top_restaurants.slice(0, 5).map((restaurant, index) => (
              <div key={restaurant.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                      #{index + 1}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{restaurant.name}</p>
                    <p className="text-sm text-gray-500">{restaurant.orders_count} orders</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">₽{restaurant.revenue.toLocaleString()}</p>
                  <p className="text-sm text-green-600">₽{restaurant.commission.toLocaleString()} commission</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Analytics Tab Component
const AnalyticsTab: React.FC<{ summary: FinancialSummary }> = ({ summary }) => {
  return (
    <div className="space-y-8">
      {/* Revenue Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue Trends</h3>
        <div className="h-64 flex items-end justify-center space-x-2">
          {summary.revenue_by_month.map((month, index) => (
            <div key={month.month} className="flex flex-col items-center">
              <div
                className="bg-blue-600 rounded-t"
                style={{
                  height: `${(month.revenue / Math.max(...summary.revenue_by_month.map(m => m.revenue))) * 200}px`,
                  width: '40px'
                }}
              ></div>
              <p className="text-xs text-gray-500 mt-2">{month.month}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Methods</h3>
          <div className="space-y-4">
            {summary.payment_methods.map((method) => (
              <div key={method.method} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {method.method.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {method.percentage.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    ₽{method.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Performance</h3>
          <div className="space-y-4">
            {summary.revenue_by_month.slice(-3).map((month) => (
              <div key={month.month} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-900">{month.month}</span>
                  <span className="text-sm text-gray-500">{month.orders} orders</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">
                    ₽{month.revenue.toLocaleString()}
                  </span>
                  <span className="text-sm text-green-600">
                    ₽{month.commission.toLocaleString()} commission
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Transactions Tab Component
const TransactionsTab: React.FC<{ transactions: Transaction[] }> = ({ transactions }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Recent Transactions</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Transaction
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Restaurant
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Commission
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions.map((transaction) => (
              <tr key={transaction.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {transaction.id.slice(0, 8)}...
                    </div>
                    <div className="text-sm text-gray-500">
                      by {transaction.user.name}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{transaction.restaurant.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    ₽{transaction.amount.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500">
                    {transaction.payment_method}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-green-600">
                    ₽{transaction.commission.toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(transaction.status)}`}>
                    {transaction.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(transaction.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FinancialManagement;