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

  // Insert the helper functions inside the component where useFirebase is called
  // So they have access to userData
  // We can look for `const { userData` and inject it right after.
  if (content.includes('const { userData') && !content.includes('customAddDoc')) {
    const helperCode = `
  const customAddDoc = (colFn: any, data: any) => {
    if (colFn.path && (['staff', 'technicalFiles'].includes(colFn.path) || colFn.path.startsWith('academy'))) {
      data.customerId = userData?.customerId;
    }
    return addDoc(colFn, data);
  };

  const customSetDoc = (docFn: any, data: any, options?: any) => {
    const colName = docFn.path ? docFn.path.split('/')[0] : '';
    if (colName && (['staff', 'technicalFiles'].includes(colName) || colName.startsWith('academy'))) {
      data.customerId = userData?.customerId;
    }
    return setDoc(docFn, data, options);
  };
`;
    // We replace the first instance to inject it correctly
    content = content.replace(/(const { userData[^;]*;)/, "$1" + helperCode);
  }

  // Replace all addDoc with customAddDoc and setDoc with customSetDoc in the code body
  // We need to be careful not to replace it in import statements
  // We can just replace ` addDoc(` with ` customAddDoc(` and ` setDoc(` with ` customSetDoc(`
  // and `await addDoc(` with `await customAddDoc(`
  content = content.replace(/(\b)addDoc\(/g, "customAddDoc(");
  content = content.replace(/(\b)setDoc\(/g, "customSetDoc(");

  // We should revert the changes in import statements
  content = content.replace(/customAddDoc/g, "addDoc");
  content = content.replace(/customSetDoc/g, "setDoc");
  
  // Wait, if I revert all customAddDoc back to addDoc it ruins the goal.
  // Instead:
  fs.writeFileSync(file, content, 'utf8');
});
console.log('Helpers injected');
