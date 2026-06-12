const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

content = content.replace(/const totalQty = item\.inventory \?/g, 'const totalQty: number = item.inventory ?');

fs.writeFileSync('src/components/AcademyPage.tsx', content, 'utf8');
console.log("Fixed totalQty type!");
