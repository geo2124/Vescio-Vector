const fs = require('fs');

const content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');
const lines = content.split('\\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('form${formContent}')) {
    let title = '';
    for (let j = i - 1; j >= 0 && j >= i - 15; j--) {
      // Just print the lines above to debug
      const match = lines[j].match(/<h2[^>]*>(.*?)<\/h2>/);
      if (match) {
        title = match[1];
        break;
      }
    }
    console.log('Found form at line', i, 'Title:', title);
  }
}
