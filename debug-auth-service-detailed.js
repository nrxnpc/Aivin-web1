const axios = require('axios');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();

// Test the exact password and hash from the database
const password = 'SuperAdmin123!';
const email = 'admin@aivin.ru';

console.log('Testing detailed authentication flow...');

// First, let's check the database directly with the exact query the backend uses
const db = new sqlite3.Database('./data/aivin.db');

db.serialize(() => {
  // This is the exact query that TypeORM generates based on the logs
  const query = `SELECT "User"."id" AS "User_id", "User"."telegram_id" AS "User_telegram_id", 
    "User"."email" AS "User_email", "User"."first_name" AS "User_first_name", 
    "User"."last_name" AS "User_last_name", "User"."username" AS "User_username", 
    "User"."phone" AS "User_phone", "User"."role" AS "User_role", 
    "User"."avatar_url" AS "User_avatar_url", "User"."preferences" AS "User_preferences", 
    "User"."is_active" AS "User_is_active", "User"."last_active_at" AS "User_last_active_at", 
    "User"."created_at" AS "User_created_at", "User"."updated_at" AS "User_updated_at",
    "User"."password" AS "User_password"
    FROM "users" "User" WHERE (("User"."email" = ?)) LIMIT 1`;
    
  db.get(query, [email], async (err, row) => {
    if (err) {
      console.error('Database error:', err);
      return;
    }
    
    if (!row) {
      console.log('User not found in database');
      db.close();
      return;
    }
    
    console.log('User found in database (full details):');
    console.log('- ID:', row.User_id);
    console.log('- Email:', row.User_email);
    console.log('- Role:', row.User_role);
    console.log('- Active:', row.User_is_active);
    console.log('- Password hash:', row.User_password);
    console.log('- First name:', row.User_first_name);
    console.log('- Last name:', row.User_last_name);
    
    // Test bcrypt comparison with the exact values from the database
    const isPasswordValid = await bcrypt.compare(password, row.User_password || '');
    console.log('Bcrypt comparison result:', isPasswordValid);
    
    // Check if user is active
    const isActive = row.User_is_active === 1 || row.User_is_active === true;
    console.log('User is active:', isActive);
    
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