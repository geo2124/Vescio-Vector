const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

// I will look for the start of the mapping for the grid view
// and look for lines 4589 to 4619 which are the ones causing the issue
// Actually, let's just delete from 4589 through 4619.

const lines = content.split('\n');

// 4589 to 4619 is 31 lines.
lines.splice(4588, 30); // splice is 0-indexed, so 4589 is index 4588. 31 lines is 31 elements.

fs.writeFileSync('src/components/AcademyPage.tsx', lines.join('\n'), 'utf8');
console.log("Deleted redundant grid block!");
