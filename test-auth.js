// Simple test to verify auth flow
const axios = require('axios');

async function testAuthFlow() {
  try {
    console.log('Testing authentication flow...');
    
    // 1. Login as super admin
    console.log('\n1. Logging in as super admin...');
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    console.log('✓ Login successful');
    console.log('  Token:', loginResponse.data.access_token.substring(0, 20) + '...');
    console.log('  User role:', loginResponse.data.user.role);
    console.log('  User ID:', loginResponse.data.user.id);
    
    // 2. Test accessing protected super admin endpoint
    console.log('\n2. Testing super admin dashboard access...');
    const dashboardResponse = await axios.get('http://localhost:3001/api/admin/dashboard', {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.access_token}`
      }
    });
    
    console.log('✓ Dashboard access successful');
    console.log('  Total users:', dashboardResponse.data.analytics.total_users);
    console.log('  Total restaurants:', dashboardResponse.data.analytics.total_restaurants);
    
    // 3. Test user profile endpoint
    console.log('\n3. Testing user profile access...');
    const profileResponse = await axios.get('http://localhost:3001/api/auth/profile', {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.access_token}`
      }
    });
    
    console.log('✓ Profile access successful');
    console.log('  Profile role:', profileResponse.data.role);
    console.log('  Profile email:', profileResponse.data.email);
    
    console.log('\n🎉 All tests passed! Authentication flow is working correctly.');
    console.log('\nTo access the admin dashboard in the browser:');
    console.log('1. Go to http://localhost:3000/admin/login');
    console.log('2. Enter email: admin@aivin.ru');
    console.log('3. Enter password: SuperAdmin123!');
    console.log('4. You should be redirected to http://localhost:3000/admin/dashboard');
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      console.log('\n🔐 Authentication failed. Please check credentials.');
    } else if (error.response?.status === 403) {
      console.log('\n🚫 Access denied. User may not have super_admin role.');
    } else {
      console.log('\n⚠️  Unexpected error occurred.');
    }
  }
}

testAuthFlow();