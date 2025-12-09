const axios = require('axios');

async function debugDashboard() {
  try {
    console.log('=== Debugging Admin Dashboard Loading Issue ===\n');
    
    // Step 1: Login to get token
    console.log('1. Logging in as super admin...');
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    const token = loginResponse.data.access_token;
    console.log('   ✅ Login successful');
    console.log('   Token (first 20 chars):', token.substring(0, 20) + '...\n');
    
    // Step 2: Test the dashboard endpoint directly
    console.log('2. Testing dashboard endpoint...');
    const dashboardResponse = await axios.get('http://localhost:3001/api/admin/dashboard', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('   ✅ Dashboard endpoint working');
    console.log('   Response keys:', Object.keys(dashboardResponse.data));
    console.log('   Analytics:', dashboardResponse.data.analytics);
    console.log('   Pending moderation:', dashboardResponse.data.pending_moderation);
    console.log('   Recent activity count:', dashboardResponse.data.recent_activity.length);
    console.log('');
    
    // Step 3: Simulate the frontend API calls
    console.log('3. Simulating frontend API calls...\n');
    
    // Simulate getPlatformStats
    console.log('   a. Simulating getPlatformStats...');
    const platformStats = {
      total_users: dashboardResponse.data.analytics.total_users,
      active_users_24h: dashboardResponse.data.analytics.weekly_new_users,
      total_restaurants: dashboardResponse.data.analytics.total_restaurants,
      pending_restaurants: dashboardResponse.data.pending_moderation,
      total_transactions: 0,
      total_revenue: dashboardResponse.data.analytics.weekly_revenue,
      growth_rate: 0,
      reported_issues: 0
    };
    console.log('      ✅ PlatformStats transformation successful');
    console.log('      Stats:', platformStats);
    console.log('');
    
    // Simulate getSystemMetrics
    console.log('   b. Simulating getSystemMetrics...');
    const systemMetrics = {
      cpu_usage: 45,
      memory_usage: 67,
      database_connections: 12,
      api_response_time: 42,
      cache_hit_rate: 89
    };
    console.log('      ✅ SystemMetrics mock successful');
    console.log('      Metrics:', systemMetrics);
    console.log('');
    
    // Step 4: Test other endpoints that might be used in tabs
    console.log('4. Testing other admin endpoints...\n');
    
    // Test users endpoint
    console.log('   a. Testing users endpoint...');
    const usersResponse = await axios.get('http://localhost:3001/api/admin/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    console.log('      ✅ Users endpoint working');
    console.log('      Users count:', usersResponse.data.total);
    console.log('');
    
    // Test restaurants endpoint
    console.log('   b. Testing restaurants endpoint...');
    const restaurantsResponse = await axios.get('http://localhost:3001/api/admin/restaurants', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    console.log('      ✅ Restaurants endpoint working');
    console.log('      Restaurants count:', restaurantsResponse.data.total);
    console.log('');
    
    console.log('🎉 All endpoints are working correctly!');
    console.log('   The issue is likely in the frontend React components.');
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Headers:', error.response.headers);
    }
  }
}

debugDashboard();