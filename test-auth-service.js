const axios = require('axios');

async function testAuthService() {
  try {
    console.log('Testing authentication service directly...');
    
    // Test login with super admin credentials
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'admin@aivin.ru',
      password: 'SuperAdmin123!'
    });
    
    console.log('✅ Login successful!');
    console.log('Response:', loginResponse.data);
    
  } catch (error) {
    console.error('❌ Login failed:');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
  }
}

testAuthService();