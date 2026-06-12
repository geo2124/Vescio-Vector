const fs = require('fs');
let file = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

file = file.replace(
  /academyPhoto=\{academyPhoto\}\n\s*features=\{features\}\n\s*\/>/,
  `academyPhoto={academyPhoto}
          features={features}
          academyBranding={academyBranding}
          academyAppearance={academyAppearance}
        />`
);

fs.writeFileSync('src/components/AcademyPage.tsx', file, 'utf8');
