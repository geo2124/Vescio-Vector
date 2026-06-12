const fs = require('fs');

let lines = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8').split('\n');

const lineLineStr = lines[5825]; // index 5825 is line 5826
if (lineLineStr.includes('</div>')) {
  lines.splice(5825, 1);
  fs.writeFileSync('src/components/AcademyPage.tsx', lines.join('\n'));
}
