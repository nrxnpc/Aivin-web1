const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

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
const FIRST_NAME = 'Александр';
const LAST_NAME = 'Петров';

async function createSuperAdmin() {
  const client = new Client(dbConfig);
  
  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('Connected successfully!');
    
    console.log('Checking if super admin user already exists...');
    const checkQuery = `
      SELECT id, email FROM users 
      WHERE email = $1 AND role = 'super_admin'
    `;
    
    const checkResult = await client.query(checkQuery, [SUPER_ADMIN_EMAIL]);
    
    if (checkResult.rowCount > 0) {
      console.log('Super admin user already exists. Updating password...');
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(PASSWORD, saltRounds);
      
      const updateQuery = `
        UPDATE users 
        SET password = $1, first_name = $2, last_name = $3
        WHERE email = $4 AND role = 'super_admin'
        RETURNING id, email, first_name, last_name
      `;
      
      const updateResult = await client.query(updateQuery, [hashedPassword, FIRST_NAME, LAST_NAME, SUPER_ADMIN_EMAIL]);
      console.log('Password updated successfully!');
      console.log('User details:', updateResult.rows[0]);
    } else {
      console.log('Creating new super admin user...');
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(PASSWORD, saltRounds);
      const userId = uuidv4();
      
      const insertQuery = `
        INSERT INTO users (id, email, password, first_name, last_name, role, is_active)
        VALUES ($1, $2, $3, $4, $5, 'super_admin', true)
        RETURNING id, email, first_name, last_name
      `;
      
      const insertResult = await client.query(insertQuery, [userId, SUPER_ADMIN_EMAIL, hashedPassword, FIRST_NAME, LAST_NAME]);
      console.log('Super admin user created successfully!');
      console.log('User details:', insertResult.rows[0]);
    }
    
    console.log('\nTo log in as super admin:');
    console.log('1. Go to http://localhost:3000/admin/login');
    console.log('2. Use email:', SUPER_ADMIN_EMAIL);
    console.log('3. Use password:', PASSWORD);
    
  } catch (error) {
    console.error('Error creating super admin:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await client.end();
    console.log('Database connection closed.');
  }
}

createSuperAdmin();