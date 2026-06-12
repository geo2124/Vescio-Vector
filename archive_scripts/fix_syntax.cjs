const fs = require('fs');
let page = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

page = page.replace(/\s*<\/div>\n\s*\)\}\n\s*<\/div>\n\s*\);\n\};/, `\n    </div>\n  );\n};\n`);

fs.writeFileSync('src/components/SettingsPage.tsx', page, 'utf8');
