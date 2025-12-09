const bcrypt = require('bcryptjs');

// Test the exact password and hash from the database
const password = 'SuperAdmin123!';
const hash = '$2b$12$zCYFkLszk9fXZcLGFp91zeQcB7AYME/iyNqO50Ii1.vc4LkeVEj16';

console.log('Testing bcrypt comparison...');
console.log('Password:', password);
console.log('Hash:', hash);

bcrypt.compare(password, hash).then(result => {
  console.log('Comparison result:', result);
  if (result) {
    console.log('✅ Password matches hash');
  } else {
    console.log('❌ Password does not match hash');
  }
});