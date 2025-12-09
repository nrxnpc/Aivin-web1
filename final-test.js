// Final test to simulate the complete admin dashboard flow
const axios = require('axios');

async function finalTest() {
  try {
    console.log('=== Final Admin Dashboard Test ===\n');
    
    // Step 1: Login
    console.log('1. Logging in as super admin...');
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    const token = loginResponse.data.access_token;
    console.log('   ✅ Login successful\n');
    
    // Step 2: Get dashboard data (what the frontend does)
    console.log('2. Fetching dashboard data...');
    const dashboardResponse = await axios.get('http://localhost:3001/api/admin/dashboard', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('   ✅ Dashboard data received');
    console.log('   Data structure:', Object.keys(dashboardResponse.data));
    console.log('   Analytics keys:', Object.keys(dashboardResponse.data.analytics));
    console.log('   Pending moderation:', dashboardResponse.data.pending_moderation);
    console.log('   Recent activity count:', dashboardResponse.data.recent_activity.length);
    console.log('');
    
    // Step 3: Transform data as the frontend would (getPlatformStats)
    console.log('3. Transforming data for PlatformStats...');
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
    
    console.log('   ✅ PlatformStats transformation successful');
    console.log('   Stats values:', {
      total_users: platformStats.total_users,
      total_restaurants: platformStats.total_restaurants,
      pending_restaurants: platformStats.pending_restaurants,
      total_revenue: platformStats.total_revenue
    });
    console.log('');
    
    // Step 4: Mock system metrics (getSystemMetrics)
    console.log('4. Getting system metrics (mock)...');
    const systemMetrics = {
      cpu_usage: 45,
      memory_usage: 67,
      database_connections: 12,
      api_response_time: 42,
      cache_hit_rate: 89
    };
    
    console.log('   ✅ SystemMetrics mock successful\n');
    
    // Step 5: Verify the data can be used in the UI components
    console.log('5. Verifying data for UI components...');
    
    // Check if we have all required data for the stat cards
    const requiredStats = [
      'total_users',
      'active_users_24h', 
      'total_restaurants',
      'pending_restaurants',
      'total_revenue'
    ];
    
    for (const stat of requiredStats) {
      if (platformStats[stat] === undefined) {
        throw new Error(`Missing required stat: ${stat}`);
      }
    }
    
    console.log('   ✅ All required stats present\n');
    
    console.log('🎉 SUCCESS: All tests passed!');
    console.log('   The admin dashboard should now work correctly.');
    console.log('   To test in browser:');
    console.log('   1. Go to http://localhost:3000/admin/login');
    console.log('   2. Login with email: admin@aivin.ru');
    console.log('   3. Password: SuperAdmin123!');
    console.log('   4. You should see the Super Admin Dashboard');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error('   Details:', error.response?.data || error.stack);
  }
}

finalTest();