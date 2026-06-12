const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

content = content.replace(/await setDoc\((classDoc),\s*\{ \.\.\.baseData,\s*(date[^}]+)\}\s*\);/g, 'await setDoc($1, { ...baseData, $2}, { merge: true });');
content = content.replace(/await setDoc\((doc\([^,]+,\s*'academyMetadata'[^)]+\)),\s*\{([^{}]+)\}\s*\);/g, 'await setDoc($1, {$2}, { merge: true });');

fs.writeFileSync('src/components/AcademyPage.tsx', content);
console.log("Fixed setDoc with object literals");
