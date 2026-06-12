const fs = require('fs');

const file = 'src/components/AcademyPage.tsx';
let content = fs.readFileSync(file, 'utf8');

// we'll replace transaction.set(..., {
// but only if it's an object literal and inside AcademyPage.tsx
content = content.replace(/transaction\.set\(([^,]+),\s*\{/g, "transaction.set($1, { customerId: userData?.customerId, ");

fs.writeFileSync(file, content, 'utf8');
console.log('transactions fixed');
