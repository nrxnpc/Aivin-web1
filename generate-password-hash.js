const bcrypt = require('bcryptjs');

async function generatePasswordHash() {
  const password = 'SuperAdmin123!';
  const saltRounds = 12;
  
  try {
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('Password:', password);
    console.log('Hashed Password:', hashedPassword);
    
    // Now let's update the database
    console.log('\nTo update the database, run this command:');
    console.log(`docker-compose exec postgres psql -U aivin_user -d aivin -c "UPDATE users SET password = '${hashedPassword}' WHERE id = '550e8400-e29b-41d4-a716-446655440001';"`);
  } catch (error) {
    console.error('Error generating hash:', error);
  }
}

generatePasswordHash();