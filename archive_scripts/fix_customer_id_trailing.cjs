const fs = require('fs');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');

  // Regex to match `{ customerId: userData?.customerId, ` etc.
  content = content.replace(/customerId:\s*userData\?\.customerId,/g, "customerId: userData?.customerId || 'none',");
  content = content.replace(/customerId:\s*userData\.customerId,/g, "customerId: userData?.customerId || 'none',");

  fs.writeFileSync(filePath, content);
}

processFile('src/components/AcademyPage.tsx');
processFile('src/components/CoachPortal.tsx');
processFile('src/components/BAMAdminPage.tsx');

console.log("Fixed trailing commas for customerId replacements.");
