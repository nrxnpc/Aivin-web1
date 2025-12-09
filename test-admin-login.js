const axios = require('axios');

async function testAdminLogin() {
  try {
    console.log('Testing admin login...');
    
    // Test login with super admin credentials
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    console.log('Login successful!');
    console.log('Access token:', loginResponse.data.access_token);
    console.log('User role:', loginResponse.data.user.role);
    
    // Test accessing super admin dashboard
    const dashboardResponse = await axios.get('http://localhost:3001/api/admin/dashboard', {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.access_token}`
      }
    });
    
    console.log('Dashboard access successful!');
    console.log('Dashboard data:', dashboardResponse.data);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testAdminLogin();