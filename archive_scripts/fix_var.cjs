const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

content = content.replace(
  /const startDateStr = formData\.get\('date'\) as string;\n\s*const startDate = new Date\(startDateStr\);/,
  "const startDate = new Date(startDateStr);"
);

fs.writeFileSync('src/components/AcademyPage.tsx', content);
