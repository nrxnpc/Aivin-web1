const axios = require('axios');

async function testRestaurantAdminLogin() {
  try {
    console.log('Testing restaurant admin login...');
    
    // Test login with restaurant admin credentials
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'owner1@restaurant.ru',
      password: 'RestaurantOwner123!'
    });
    
    console.log('✅ Login successful!');
    console.log('Access token:', loginResponse.data.access_token);
    console.log('User role:', loginResponse.data.user.role);
    console.log('User name:', loginResponse.data.user.first_name, loginResponse.data.user.last_name);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testRestaurantAdminLogin();