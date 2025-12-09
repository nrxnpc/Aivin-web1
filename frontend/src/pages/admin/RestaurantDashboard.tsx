import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { 
  BarChart3, 
  Users, 
  Eye, 
  Heart, 
  DollarSign, 
  TrendingUp,
  Calendar,
  Settings,
  Menu as MenuIcon,
  Package,
  Plus,
  Edit,
  Trash2,
  Play,
  Pause,
  Activity
} from 'lucide-react'
import { toast } from 'react-hot-toast'

import { useAuthStore } from '../../store/authStore'
import { adminAPI } from '../../api/admin'
import SettingsContent from '../../components/admin/SettingsContent'
import { 
  getDashboardStats, 
  getMenuItems, 
  getCampaigns,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  createCampaign,
  updateCampaign,
  getIikoSettings,
  updateIikoSettings,
  syncIikoMenu,
  testIikoConnection
} from '../../api/restaurant'

interface DashboardStats {
  restaurant_id: string
  restaurant_name: string
  total_views: number
  weekly_views: number
  total_swipes: number
  weekly_swipes: number
  total_bookings: number
  weekly_bookings: number
  total_revenue: number
  weekly_revenue: number
  conversion_rate: number
  rating: number
  review_count: number
}

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  is_available: boolean
  is_featured: boolean
  images: string[]
}

interface Campaign {
  id: string
  name: string
  description: string
  discount_type: string
  discount_value: number
  status: string
  starts_at: string
  ends_at: string
  usage_count: number
  usage_limit: number
}

interface IikoSettings {
  iiko_enabled: boolean
  iiko_api_key: string | null
  iiko_organization_id: string | null
  iiko_terminal_id: string | null
  iiko_last_sync: string | null
  iiko_sync_status: string | null
}

const RestaurantDashboard: React.FC = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'menu' | 'campaigns' | 'iiko' | 'settings'>('dashboard')
  const [showMenuModal, setShowMenuModal] = useState(false)
  const [showCampaignModal, setShowCampaignModal] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)

  // Check if user is restaurant admin
  useEffect(() => {
    if (!user || user.role !== 'restaurant_admin') {
      navigate('/admin/login')
    }
  }, [user, navigate])

  // Fetch dashboard data
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>(
    ['dashboard-stats'],
    getDashboardStats,
    { refetchInterval: 30000 }
  )

  const { data: menuItems, isLoading: menuLoading } = useQuery<MenuItem[]>(
    ['menu-items', stats?.restaurant_id],
    () => getMenuItems(stats!.restaurant_id),
    { enabled: !!stats?.restaurant_id }
  )

  const { data: campaigns, isLoading: campaignsLoading } = useQuery<Campaign[]>(
    ['campaigns', stats?.restaurant_id],
    () => getCampaigns(stats!.restaurant_id),
    { enabled: !!stats?.restaurant_id }
  )

  // Fetch iiko settings
  const { data: iikoSettings, isLoading: iikoSettingsLoading } = useQuery<IikoSettings>(
    ['iiko-settings', stats?.restaurant_id],
    () => getIikoSettings(stats!.restaurant_id),
    { enabled: !!stats?.restaurant_id }
  )

  // Mutations
  const createMenuMutation = useMutation(
    (variables: { restaurantId: string; data: any }) => createMenuItem(variables),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['menu-items'])
        setShowMenuModal(false)
        toast.success('Блюдо добавлено успешно!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при добавлении блюда')
        console.error('Create menu item error:', error)
      }
    }
  )

  const updateMenuMutation = useMutation(
    (variables: { id: string; data: Partial<MenuItem> }) => updateMenuItem(variables.id, variables.data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['menu-items'])
        setEditingItem(null)
        toast.success('Блюдо обновлено!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при обновлении блюда')
        console.error('Update menu item error:', error)
      }
    }
  )

  const deleteMenuMutation = useMutation(
    (itemId: string) => deleteMenuItem(itemId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['menu-items'])
        toast.success('Блюдо удалено!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при удалении блюда')
        console.error('Delete menu item error:', error)
      }
    }
  )

  const updateIikoSettingsMutation = useMutation(
    (variables: { restaurantId: string; data: Partial<IikoSettings> }) => 
      updateIikoSettings(variables.restaurantId, variables.data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['iiko-settings'])
        toast.success('Настройки iiko обновлены!')
      },
      onError: (error: any) => {
        toast.error('Ошибка при обновлении настроек iiko')
        console.error('Update iiko settings error:', error)
      }
    }
  )

  const syncIikoMenuMutation = useMutation(
    (restaurantId: string) => syncIikoMenu(restaurantId),
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries(['menu-items'])
        queryClient.invalidateQueries(['iiko-settings'])
        toast.success(data.message)
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Ошибка при синхронизации меню iiko')
        console.error('Sync iiko menu error:', error)
      }
    }
  )

  const testIikoConnectionMutation = useMutation(
    (restaurantId: string) => testIikoConnection(restaurantId),
    {
      onSuccess: (data: any) => {
        queryClient.invalidateQueries(['iiko-settings'])
        toast[data.status === 'success' ? 'success' : 'error'](data.message)
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Ошибка при тестировании подключения iiko')
        console.error('Test iiko connection error:', error)
      }
    }
  )

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {stats?.restaurant_name || 'Панель управления'}
              </h1>
              <p className="text-sm text-gray-500">Управление рестораном</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Онлайн</span>
              </div>
              <button className="p-2 text-gray-400 hover:text-gray-600">
                <Settings size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'dashboard', label: 'Аналитика', icon: BarChart3 },
              { id: 'menu', label: 'Меню', icon: MenuIcon },
              { id: 'campaigns', label: 'Акции', icon: Package },
              { id: 'iiko', label: 'iiko', icon: Activity },
              { id: 'settings', label: 'Настройки', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon size={16} />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardContent stats={stats} />
        )}
        
        {activeTab === 'menu' && (
          <MenuContent 
            menuItems={menuItems}
            isLoading={menuLoading}
            onEdit={setEditingItem}
            onDelete={(id) => deleteMenuMutation.mutate(id)}
            onAdd={() => setShowMenuModal(true)}
          />
        )}
        
        {activeTab === 'campaigns' && (
          <CampaignsContent 
            campaigns={campaigns}
            isLoading={campaignsLoading}
            onEdit={setEditingCampaign}
            onAdd={() => setShowCampaignModal(true)}
          />
        )}

        {activeTab === 'iiko' && (
          <IikoContent 
            settings={iikoSettings}
            isLoading={iikoSettingsLoading}
            onUpdateSettings={(data) => updateIikoSettingsMutation.mutate({ restaurantId: stats!.restaurant_id, data })}
            onSyncMenu={() => syncIikoMenuMutation.mutate(stats!.restaurant_id)}
            onTestConnection={() => testIikoConnectionMutation.mutate(stats!.restaurant_id)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsContent 
            restaurantId={stats?.restaurant_id || ''}
            restaurantName={stats?.restaurant_name || ''}
          />
        )}
      </div>

      {/* Modals */}
      {showMenuModal && (
        <MenuItemModal
          onClose={() => setShowMenuModal(false)}
          onSave={(data) => createMenuMutation.mutate({ restaurantId: stats!.restaurant_id, data })}
          isLoading={createMenuMutation.isLoading}
        />
      )}

      {editingItem && (
        <MenuItemModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={(data) => updateMenuMutation.mutate({ id: editingItem.id, data })}
          isLoading={updateMenuMutation.isLoading}
        />
      )}
    </div>
  )
}

// Dashboard Content Component
const DashboardContent: React.FC<{ stats: DashboardStats | undefined }> = ({ stats }) => {
  if (!stats) return null

  const statCards = [
    {
      title: 'Просмотры',
      value: stats.total_views,
      weeklyValue: stats.weekly_views,
      icon: Eye,
      color: 'blue',
      change: stats.weekly_views > 0 ? '+' + Math.round((stats.weekly_views / Math.max(stats.total_views - stats.weekly_views, 1)) * 100) + '%' : '0%'
    },
    {
      title: 'Лайки',
      value: stats.total_swipes,
      weeklyValue: stats.weekly_swipes,
      icon: Heart,
      color: 'red',
      change: stats.weekly_swipes > 0 ? '+' + Math.round((stats.weekly_swipes / Math.max(stats.total_swipes - stats.weekly_swipes, 1)) * 100) + '%' : '0%'
    },
    {
      title: 'Заказы',
      value: stats.total_bookings,
      weeklyValue: stats.weekly_bookings,
      icon: Users,
      color: 'green',
      change: stats.weekly_bookings > 0 ? '+' + Math.round((stats.weekly_bookings / Math.max(stats.total_bookings - stats.weekly_bookings, 1)) * 100) + '%' : '0%'
    },
    {
      title: 'Выручка',
      value: `${stats.total_revenue.toLocaleString()} ₽`,
      weeklyValue: `${stats.weekly_revenue.toLocaleString()} ₽`,
      icon: DollarSign,
      color: 'purple',
      change: stats.weekly_revenue > 0 ? '+' + Math.round((stats.weekly_revenue / Math.max(stats.total_revenue - stats.weekly_revenue, 1)) * 100) + '%' : '0%'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">
                  На этой неделе: {stat.weeklyValue}
                </p>
              </div>
              <div className={`p-3 rounded-full bg-${stat.color}-100`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600 font-medium">{stat.change}</span>
              <span className="text-sm text-gray-500 ml-1">за неделю</span>
            </div>
          </div>
        ))}
      </div>

      {/* Conversion Rate */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Конверсия</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold text-blue-600">{stats.conversion_rate.toFixed(1)}%</p>
            <p className="text-sm text-gray-500">Просмотры → Заказы</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-gray-900">⭐ {stats.rating}</p>
            <p className="text-sm text-gray-500">{stats.review_count} отзывов</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Menu Content Component
const MenuContent: React.FC<{
  menuItems: MenuItem[] | undefined
  isLoading: boolean
  onEdit: (item: MenuItem) => void
  onDelete: (id: string) => void
  onAdd: () => void
}> = ({ menuItems, isLoading, onEdit, onDelete, onAdd }) => {
  if (isLoading) {
    return <div className="text-center py-8">Загрузка меню...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Управление меню</h2>
        <button
          onClick={onAdd}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
        >
          <Plus size={16} />
          <span>Добавить блюдо</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems?.map((item) => (
          <div key={item.id} className="bg-white rounded-lg shadow overflow-hidden">
            {item.images?.[0] && (
              <img 
                src={item.images[0]} 
                alt={item.name}
                className="w-full h-48 object-cover"
              />
            )}
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <span className="text-lg font-bold text-blue-600">{item.price} ₽</span>
              </div>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {item.description}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex space-x-2">
                  {item.is_featured && (
                    <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded">
                      Рекомендуемое
                    </span>
                  )}
                  <span className={`px-2 py-1 text-xs rounded ${
                    item.is_available 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {item.is_available ? 'Доступно' : 'Недоступно'}
                  </span>
                </div>
                <div className="flex space-x-1">
                  <button
                    onClick={() => onEdit(item)}
                    className="p-1 text-gray-400 hover:text-blue-600"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Campaigns Content Component  
const CampaignsContent: React.FC<{
  campaigns: Campaign[] | undefined
  isLoading: boolean
  onEdit: (campaign: Campaign) => void
  onAdd: () => void
}> = ({ campaigns, isLoading, onEdit, onAdd }) => {
  if (isLoading) {
    return <div className="text-center py-8">Загрузка акций...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Управление акциями</h2>
        <button
          onClick={onAdd}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700"
        >
          <Plus size={16} />
          <span>Создать акцию</span>
        </button>
      </div>

      <div className="space-y-4">
        {campaigns?.map((campaign) => (
          <div key={campaign.id} className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    campaign.status === 'active' 
                      ? 'bg-green-100 text-green-800'
                      : campaign.status === 'paused'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {campaign.status === 'active' ? 'Активна' : 
                     campaign.status === 'paused' ? 'Приостановлена' : 'Черновик'}
                  </span>
                </div>
                <p className="text-gray-600 mb-3">{campaign.description}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>
                    Скидка: {campaign.discount_value}
                    {campaign.discount_type === 'percentage' ? '%' : ' ₽'}
                  </span>
                  <span>Использовано: {campaign.usage_count}/{campaign.usage_limit || '∞'}</span>
                  <span>
                    {new Date(campaign.starts_at).toLocaleDateString()} - {new Date(campaign.ends_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onEdit(campaign)}
                  className="p-2 text-gray-400 hover:text-blue-600"
                >
                  <Edit size={16} />
                </button>
                <button className="p-2 text-gray-400 hover:text-green-600">
                  {campaign.status === 'active' ? <Pause size={16} /> : <Play size={16} />}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// iiko Content Component
const IikoContent: React.FC<{
  settings: IikoSettings | undefined
  isLoading: boolean
  onUpdateSettings: (data: Partial<IikoSettings>) => void
  onSyncMenu: () => void
  onTestConnection: () => void
}> = ({ settings, isLoading, onUpdateSettings, onSyncMenu, onTestConnection }) => {
  const [formData, setFormData] = useState({
    iiko_enabled: settings?.iiko_enabled || false,
    iiko_api_key: settings?.iiko_api_key || '',
    iiko_organization_id: settings?.iiko_organization_id || '',
    iiko_terminal_id: settings?.iiko_terminal_id || '',
  })

  useEffect(() => {
    if (settings) {
      setFormData({
        iiko_enabled: settings.iiko_enabled || false,
        iiko_api_key: settings.iiko_api_key || '',
        iiko_organization_id: settings.iiko_organization_id || '',
        iiko_terminal_id: settings.iiko_terminal_id || '',
      })
    }
  }, [settings])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdateSettings(formData)
  }

  const handleSync = () => {
    if (window.confirm('Вы уверены, что хотите синхронизировать меню из iiko? Это заменит текущее меню.')) {
      onSyncMenu()
    }
  }

  const handleTestConnection = () => {
    onTestConnection()
  }

  if (isLoading) {
    return <div className="text-center py-8">Загрузка настроек iiko...</div>
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Интеграция с iiko</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="iiko_enabled"
              checked={formData.iiko_enabled}
              onChange={(e) => setFormData({ ...formData, iiko_enabled: e.target.checked })}
              className="h-4 w-4 text-blue-600 rounded"
            />
            <label htmlFor="iiko_enabled" className="ml-2 block text-sm text-gray-900">
              Включить интеграцию с iiko
            </label>
          </div>

          {formData.iiko_enabled && (
            <>
              <div>
                <label htmlFor="iiko_api_key" className="block text-sm font-medium text-gray-700 mb-1">
                  API ключ iiko
                </label>
                <input
                  type="password"
                  id="iiko_api_key"
                  value={formData.iiko_api_key}
                  onChange={(e) => setFormData({ ...formData, iiko_api_key: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="Введите API ключ"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Найдите API ключ в настройках iiko под названием "API Login"
                </p>
              </div>

              <div>
                <label htmlFor="iiko_organization_id" className="block text-sm font-medium text-gray-700 mb-1">
                  ID организации iiko
                </label>
                <input
                  type="text"
                  id="iiko_organization_id"
                  value={formData.iiko_organization_id}
                  onChange={(e) => setFormData({ ...formData, iiko_organization_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="Введите ID организации"
                />
              </div>

              <div>
                <label htmlFor="iiko_terminal_id" className="block text-sm font-medium text-gray-700 mb-1">
                  ID терминала iiko (опционально)
                </label>
                <input
                  type="text"
                  id="iiko_terminal_id"
                  value={formData.iiko_terminal_id}
                  onChange={(e) => setFormData({ ...formData, iiko_terminal_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="Введите ID терминала"
                />
              </div>
            </>
          )}

          <div className="flex space-x-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Сохранить настройки
            </button>

            {formData.iiko_enabled && (
              <>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Тест подключения
                </button>

                <button
                  type="button"
                  onClick={handleSync}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                >
                  Синхронизировать меню
                </button>
              </>
            )}
          </div>
        </form>

        {settings?.iiko_last_sync && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Последняя синхронизация</h3>
            <p className="text-sm text-gray-600">
              Дата: {new Date(settings.iiko_last_sync).toLocaleString()}
            </p>
            {settings.iiko_sync_status && (
              <p className="text-sm text-gray-600">
                Статус: {settings.iiko_sync_status}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// Menu Item Modal Component
const MenuItemModal: React.FC<{
  item?: MenuItem
  onClose: () => void
  onSave: (data: Partial<MenuItem>) => void
  isLoading: boolean
}> = ({ item, onClose, onSave, isLoading }) => {
  const [formData, setFormData] = useState({
    name: item?.name || '',
    description: item?.description || '',
    price: item?.price || 0,
    is_available: item?.is_available ?? true,
    is_featured: item?.is_featured ?? false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">
          {item ? 'Редактировать блюдо' : 'Добавить блюдо'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Название
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Описание
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Цена (₽)
            </label>
            <input
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
          </div>
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.is_available}
                onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                className="mr-2"
              />
              Доступно
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="mr-2"
              />
              Рекомендуемое
            </label>
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
              disabled={isLoading}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RestaurantDashboard