const axios = require('axios');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();

// Test the exact password and hash from the database
const password = 'SuperAdmin123!';
const email = 'admin@aivin.ru';

console.log('Testing full authentication flow...');

// First, let's check the database directly
const db = new sqlite3.Database('./data/aivin.db');

db.serialize(() => {
  db.get(`SELECT id, email, password, role, is_active FROM users WHERE email = ?`, [email], async (err, row) => {
    if (err) {
      console.error('Database error:', err);
      return;
    }
    
    if (!row) {
      console.log('User not found in database');
      db.close();
      return;
    }
    
    console.log('User found in database:');
    console.log('- ID:', row.id);
    console.log('- Email:', row.email);
    console.log('- Role:', row.role);
    console.log('- Active:', row.is_active);
    console.log('- Password hash:', row.password);
    
    // Test bcrypt comparison
    const isPasswordValid = await bcrypt.compare(password, row.password);
    console.log('Bcrypt comparison result:', isPasswordValid);
    
    // Now test the API call
    try {
      console.log('\nTesting API authentication...');
      const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
        email: email,
        password: password
      });
      
      console.log('✅ API Login successful!');
      console.log('Response:', loginResponse.data);
    } catch (error) {
      console.error('❌ API Login failed:');
      console.error('Status:', error.response?.status);
      console.error('Data:', error.response?.data);
      console.error('Message:', error.message);
    }
    
    db.close();
  });
});