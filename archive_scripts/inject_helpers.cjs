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

  if (content.includes('const { userData') && !content.includes('customAddDoc')) {
    const helperCode = `
  const customAddDoc = (colFn: any, data: any) => {
    if (colFn?.path && (['staff', 'technicalFiles'].includes(colFn.path) || colFn.path.startsWith('academy'))) {
      data.customerId = userData?.customerId || 'test';
    }
    return addDoc(colFn, data);
  };

  const customSetDoc = (docFn: any, data: any, options?: any) => {
    const colName = docFn?.path ? docFn.path.split('/')[0] : '';
    if (colName && (['staff', 'technicalFiles'].includes(colName) || colName.startsWith('academy'))) {
      data.customerId = userData?.customerId || 'test';
    }
    return setDoc(docFn, data, options);
  };
`;
    content = content.replace(/(const { userData[^;]*;)/, "$1" + helperCode);
  }

  let lines = content.split('\n');
  lines = lines.map(line => {
    if (line.includes('import ') && line.includes('firebase')) return line;
    if (line.includes('const customAddDoc =') || line.includes('const customSetDoc =') || line.includes('return addDoc(') || line.includes('return setDoc(')) return line;
    
    let newLine = line.replace(/\baddDoc\(/g, 'customAddDoc(');
    newLine = newLine.replace(/\bsetDoc\(/g, 'customSetDoc(');
    return newLine;
  });

  fs.writeFileSync(file, lines.join('\n'), 'utf8');
});
console.log('Helpers injected correctly');
