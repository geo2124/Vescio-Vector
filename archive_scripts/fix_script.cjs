const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

// The file incorrectly contains literals like max-w-${size} and <form${formContent}</form>.
// Wait, I can't just fix it universally easily because the values are lost.
// I should just git checkout the file, and then run a FIXED script!
