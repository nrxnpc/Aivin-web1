// Debug script to check auth store contents
const fs = require('fs');

// Check if localStorage file exists (in a real browser environment)
console.log('Debugging auth store...');

// Simulate what would happen in the browser
const mockUser = {
  id: 123456,
  first_name: 'Александр',
  last_name: 'Петров',
  email: 'admin@aivin.ru',
  role: 'super_admin'
};

console.log('Mock user data:', mockUser);
console.log('Role check result:', mockUser.role !== 'super_admin' ? 'ACCESS DENIED' : 'ACCESS GRANTED');

// Check the actual auth store implementation
console.log('\nChecking auth store implementation...');

// The issue might be that the user object structure is different than expected
const possibleUserStructures = [
  { role: 'super_admin' },
  { role: 'SUPER_ADMIN' },
  { role: 'superadmin' },
  { user_role: 'super_admin' },
  { type: 'super_admin' }
];

possibleUserStructures.forEach((user, index) => {
  console.log(`Structure ${index + 1}:`, user);
  console.log(`  Role check:`, user.role !== 'super_admin' ? 'ACCESS DENIED' : 'ACCESS GRANTED');
});

console.log('\n💡 Solution: Check that the user object in the auth store has the correct structure');
console.log('   and that the role field is properly set to "super_admin" (lowercase with underscore)');