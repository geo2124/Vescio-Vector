const fs = require('fs');
let code = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

const regex = /<h2 className="text-2xl font-bold mb-2">([\s\S]*?)<\/h2>/g;
let match;
while ((match = regex.exec(code)) !== null) {
  console.log(match[1]);
}
