import axios from 'axios'

const API_BASE_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:3001/api'

// Create axios instance with auth token
const api = axios.create({
  baseURL: API_BASE_URL,
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Restaurant Admin API Functions

export const getDashboardStats = async () => {
  const response = await api.get('/restaurant/dashboard')
  return response.data
}

export const getRestaurantAnalytics = async (restaurantId: string, days: number = 30) => {
  const response = await api.get(`/restaurant/${restaurantId}/analytics?days=${days}`)
  return response.data
}

export const getMenuItems = async (restaurantId: string) => {
  const response = await api.get(`/restaurant/${restaurantId}/menu`)
  return response.data
}

export const createMenuItem = async ({ restaurantId, data }: { restaurantId: string; data: any }) => {
  const response = await api.post(`/restaurant/${restaurantId}/menu`, data)
  return response.data
}

export const updateMenuItem = async (itemId: string, data: any) => {
  const response = await api.put(`/restaurant/menu/${itemId}`, data)
  return response.data
}

export const deleteMenuItem = async (itemId: string) => {
  const response = await api.delete(`/restaurant/menu/${itemId}`)
  return response.data
}

export const getCampaigns = async (restaurantId: string) => {
  const response = await api.get(`/restaurant/${restaurantId}/campaigns`)
  return response.data
}

export const createCampaign = async ({ restaurantId, data }: { restaurantId: string; data: any }) => {
  const response = await api.post(`/restaurant/${restaurantId}/campaigns`, data)
  return response.data
}

export const updateCampaign = async (campaignId: string, data: any) => {
  const response = await api.put(`/restaurant/campaigns/${campaignId}`, data)
  return response.data
}

export const deleteCampaign = async (campaignId: string) => {
  const response = await api.delete(`/restaurant/campaigns/${campaignId}`)
  return response.data
}

// iiko Integration API Functions
export const getIikoSettings = async (restaurantId: string) => {
  const response = await api.get(`/restaurant/${restaurantId}/iiko-settings`)
  return response.data
}

export const updateIikoSettings = async (restaurantId: string, data: any) => {
  const response = await api.put(`/restaurant/${restaurantId}/iiko-settings`, data)
  return response.data
}

export const syncIikoMenu = async (restaurantId: string) => {
  const response = await api.post(`/restaurant/${restaurantId}/iiko-sync`)
  return response.data
}

export const testIikoConnection = async (restaurantId: string) => {
  const response = await api.post(`/restaurant/${restaurantId}/iiko-test`)
  return response.data
}

// Restaurant Admin Management API Functions
export const getRestaurantAdmins = async (restaurantId: string) => {
  const response = await api.get(`/restaurant/${restaurantId}/admins`)
  return response.data
}

export const addRestaurantAdmin = async (restaurantId: string, data: { user_id: string }) => {
  const response = await api.post(`/restaurant/${restaurantId}/admins`, data)
  return response.data
}

export const removeRestaurantAdmin = async (restaurantId: string, data: { restaurant_admin_id: string }) => {
  const response = await api.delete(`/restaurant/${restaurantId}/admins`, { data })
  return response.data
}

// Restaurant Settings API Functions
export const updateRestaurantSettings = async (restaurantId: string, data: any) => {
  const response = await api.put(`/restaurant/${restaurantId}/settings`, data)
  return response.data
}

export const getRestaurantSettings = async (restaurantId: string) => {
  const response = await api.get(`/restaurant/${restaurantId}/settings`)
  return response.data
}
