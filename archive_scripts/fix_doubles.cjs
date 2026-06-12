const fs = require('fs');
const files = [
  'src/components/AcademyPage.tsx',
  'src/components/CoachPortal.tsx',
  'src/components/UserManagement.tsx',
  'src/components/RoleManagement.tsx',
  'src/components/AcademySidebar.tsx',
  'src/components/technical/PracticePlansReview.tsx',
  'src/components/technical/PracticalFile.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/where\('customerId', '==', userData\?\.customerId\), where\('customerId', '==', userData\?\.customerId\)\)/g, "where('customerId', '==', userData?.customerId)");
  content = content.replace(/where\('customerId', '==', userData\?\.customerId\)\)\)/g, "where('customerId', '==', userData?.customerId))");
  fs.writeFileSync(file, content, 'utf8');
});
console.log('Fixed doubles');
