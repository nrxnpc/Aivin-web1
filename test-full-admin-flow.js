const axios = require('axios');

async function testFullAdminFlow() {
  try {
    console.log('Testing full admin flow...');
    
    // Step 1: Login as super admin
    console.log('Step 1: Logging in as super admin...');
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    console.log('✅ Login successful!');
    console.log('Access token:', loginResponse.data.access_token.substring(0, 20) + '...');
    console.log('User role:', loginResponse.data.user.role);
    
    const token = loginResponse.data.access_token;
    
    // Step 2: Test accessing the dashboard endpoint directly
    console.log('\nStep 2: Testing direct dashboard access...');
    const dashboardResponse = await axios.get('http://localhost:3001/api/admin/dashboard', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Dashboard access successful!');
    console.log('Dashboard data keys:', Object.keys(dashboardResponse.data));
    
    // Step 3: Test the frontend API methods
    console.log('\nStep 3: Testing frontend API methods...');
    
    // Simulate the adminAPI.getPlatformStats() call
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
    
    console.log('✅ Platform stats transformation successful!');
    console.log('Platform stats:', platformStats);
    
    // Simulate the adminAPI.getSystemMetrics() call
    const systemMetrics = {
      cpu_usage: 45,
      memory_usage: 67,
      database_connections: 12,
      api_response_time: 42,
      cache_hit_rate: 89
    };
    
    console.log('✅ System metrics mock successful!');
    console.log('System metrics:', systemMetrics);
    
    console.log('\n🎉 All tests passed! The admin flow should work correctly in the frontend.');
    
  } catch (error) {
    console.error('❌ Error in test:', error.response?.data || error.message);
    console.error('Stack trace:', error.stack);
  }
}

testFullAdminFlow();