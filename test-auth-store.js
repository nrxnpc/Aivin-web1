// Test auth store functionality
console.log('Testing auth store...');

// Simulate the user object structure from the backend
const testUser = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  email: 'admin@aivin.ru',
  first_name: 'Александр',
  last_name: 'Петров',
  role: 'super_admin'
};

console.log('Test user object:', testUser);
console.log('Role check:', testUser.role !== 'super_admin' ? 'ACCESS DENIED' : 'ACCESS GRANTED');

// Test different role values
const testRoles = ['super_admin', 'SUPER_ADMIN', 'superadmin', 'admin', 'user'];

testRoles.forEach(role => {
  console.log(`Role "${role}":`, role !== 'super_admin' ? 'ACCESS DENIED' : 'ACCESS GRANTED');
});

console.log('\n✅ The role check should work correctly with "super_admin"');