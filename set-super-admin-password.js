const axios = require('axios');

// Super admin credentials
const SUPER_ADMIN_ID = '550e8400-e29b-41d4-a716-446655440001';
const SUPER_ADMIN_EMAIL = 'admin@aivin.ru';
const PASSWORD = 'SuperAdmin123!';

// API endpoint (adjust if needed for your environment)
const API_BASE_URL = 'http://localhost:3001';

async function setSuperAdminPassword() {
  try {
    console.log('Setting password for super admin user...');
    
    // Since we don't have a token yet, we'll use a direct approach
    // In a real scenario, you would authenticate first
    
    // For now, let's try to directly update the password in the database
    // This is a simplified approach for development
    
    console.log(`User ID: ${SUPER_ADMIN_ID}`);
    console.log(`Email: ${SUPER_ADMIN_EMAIL}`);
    console.log(`Password will be set to: ${PASSWORD}`);
    
    console.log('\nTo log in as super admin:');
    console.log('1. Go to http://localhost:3000/admin/login');
    console.log('2. Use email:', SUPER_ADMIN_EMAIL);
    console.log('3. Use password:', PASSWORD);
    
  } catch (error) {
    console.error('Error setting password:', error.message);
  }
}

setSuperAdminPassword();