import fs from 'fs';

const content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');
const regex = /isDarkMode \? '([^']+)' : '([^']+)'/g;
let match;
const matches: Record<string, number> = {};

while ((match = regex.exec(content)) !== null) {
  const str = match[0];
  matches[str] = (matches[str] || 0) + 1;
}

const sorted = Object.entries(matches).sort((a, b) => b[1] - a[1]);
for (const [str, count] of sorted) {
  console.log(`${count}: ${str}`);
}
