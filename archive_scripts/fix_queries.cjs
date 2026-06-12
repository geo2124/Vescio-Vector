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
  
  // Replace query(collection(db, 'academyXXX')
  // We want to add where('customerId', '==', userData?.customerId) as the next argument
  content = content.replace(/query\(\s*collection\(\s*db\s*,\s*'(academy[a-zA-Z]+)'\s*\)/g, 
    "query(collection(db, '$1'), where('customerId', '==', userData?.customerId))");
    
  // Some queries already have where clauses:
  // query(collection(db, 'academyXXX'), where(...), orderBy(...))
  content = content.replace(/query\(\s*collection\(\s*db\s*,\s*'(academy[a-zA-Z]+)'\s*\)\s*,/g, 
    "query(collection(db, '$1'), where('customerId', '==', userData?.customerId),");

  // What about onSnapshot(collection(...)) without query wrapper?
  // We should wrap it in a query!
  content = content.replace(/onSnapshot\(\s*collection\(\s*db\s*,\s*'(academy[a-zA-Z]+)'\s*\)\s*,/g, 
    "onSnapshot(query(collection(db, '$1'), where('customerId', '==', userData?.customerId)),");

  fs.writeFileSync(file, content, 'utf8');
});
console.log('Queries updated');
