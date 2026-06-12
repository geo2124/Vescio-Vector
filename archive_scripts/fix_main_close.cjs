const fs = require('fs');
let lines = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8').split('\n');

lines.splice(5824, 4, '        </div>', '      </main>');

fs.writeFileSync('src/components/AcademyPage.tsx', lines.join('\n'));
