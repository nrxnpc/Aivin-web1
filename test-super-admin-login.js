const axios = require('axios');

async function testSuperAdminLogin() {
  try {
    console.log('Testing super admin login...');
    
    // Test login with super admin credentials
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    console.log('✅ Login successful!');
    console.log('Access token:', loginResponse.data.access_token);
    console.log('User role:', loginResponse.data.user.role);
    console.log('User name:', loginResponse.data.user.first_name, loginResponse.data.user.last_name);
    
    // Test accessing super admin dashboard
    const dashboardResponse = await axios.get('http://localhost:3001/api/admin/dashboard', {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.access_token}`
      }
    });
    
    console.log('✅ Dashboard access successful!');
    console.log('Dashboard data:', JSON.stringify(dashboardResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testSuperAdminLogin();