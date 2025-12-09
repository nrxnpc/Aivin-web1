const { Client } = require('pg');
const bcrypt = require('bcryptjs');

// Database connection configuration
const dbConfig = {
  host: 'localhost',
  port: 5432,
  database: 'aivin',
  user: 'aivin_user',
  password: 'aivin_password',
};

// Super admin credentials
const SUPER_ADMIN_EMAIL = 'admin@aivin.ru';
const PASSWORD = 'SuperAdmin123!';

async function setSuperAdminPassword() {
  const client = new Client(dbConfig);
  
  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('Connected successfully!');
    
    console.log('Hashing password...');
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(PASSWORD, saltRounds);
    
    console.log('Updating super admin password in database...');
    const query = `
      UPDATE users 
      SET password = $1 
      WHERE email = $2 AND role = 'super_admin'
      RETURNING id, email, first_name, last_name
    `;
    
    const result = await client.query(query, [hashedPassword, SUPER_ADMIN_EMAIL]);
    
    if (result.rowCount > 0) {
      console.log('Password updated successfully!');
      console.log('User details:', result.rows[0]);
      
      console.log('\nTo log in as super admin:');
      console.log('1. Go to http://localhost:3000/admin/login');
      console.log('2. Use email:', SUPER_ADMIN_EMAIL);
      console.log('3. Use password:', PASSWORD);
    } else {
      console.log('Super admin user not found in database.');
      console.log('Please check if the user exists with email:', SUPER_ADMIN_EMAIL);
    }
    
  } catch (error) {
    console.error('Error setting password:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await client.end();
    console.log('Database connection closed.');
  }
}

setSuperAdminPassword();