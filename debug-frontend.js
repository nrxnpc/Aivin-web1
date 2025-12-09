// Debug script to simulate frontend behavior
const axios = require('axios');

async function debugFrontend() {
  try {
    console.log('=== Frontend Simulation Debug ===\n');
    
    // Step 1: Login
    console.log('1. Logging in as super admin...');
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    const token = loginResponse.data.access_token;
    console.log('   ✅ Login successful\n');
    
    // Step 2: Simulate what the frontend does in loadDashboardData
    console.log('2. Simulating frontend dashboard data loading...');
    
    // This is what the frontend does in the SuperAdminDashboard component
    console.log('   a. Calling adminAPI.getPlatformStats()...');
    try {
      const platformStatsResponse = await axios.get('http://localhost:3001/api/admin/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const platformStats = {
        total_users: platformStatsResponse.data.analytics.total_users,
        active_users_24h: platformStatsResponse.data.analytics.weekly_new_users,
        total_restaurants: platformStatsResponse.data.analytics.total_restaurants,
        pending_restaurants: platformStatsResponse.data.pending_moderation,
        total_transactions: 0,
        total_revenue: platformStatsResponse.data.analytics.weekly_revenue,
        growth_rate: 0,
        reported_issues: 0
      };
      
      console.log('      ✅ PlatformStats transformation successful');
      console.log('      Stats:', platformStats);
    } catch (error) {
      console.error('      ❌ Error in getPlatformStats:', error.response?.data || error.message);
      throw error;
    }
    
    console.log('');
    
    // Step 3: Simulate getSystemMetrics
    console.log('   b. Calling adminAPI.getSystemMetrics()...');
    try {
      // This is what the frontend does - calls the same endpoint but returns mock data
      await axios.get('http://localhost:3001/api/admin/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const systemMetrics = {
        cpu_usage: 45,
        memory_usage: 67,
        database_connections: 12,
        api_response_time: 42,
        cache_hit_rate: 89
      };
      
      console.log('      ✅ SystemMetrics mock successful');
      console.log('      Metrics:', systemMetrics);
    } catch (error) {
      console.error('      ❌ Error in getSystemMetrics:', error.response?.data || error.message);
      throw error;
    }
    
    console.log('');
    
    console.log('🎉 Frontend simulation completed successfully!');
    console.log('   The issue is likely in the React component state management or rendering.');
    
  } catch (error) {
    console.error('❌ ERROR in frontend simulation:', error.response?.data || error.message);
  }
}

debugFrontend();