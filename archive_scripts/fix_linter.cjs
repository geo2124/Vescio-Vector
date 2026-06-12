const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

// fix `games` to `academyGames`
content = content.replace(/for \(const g of games\) \{/g, 'for (const g of academyGames) {');

// import Bell
if (!content.includes('Bell, ') && !content.includes(', Bell')) {
  content = content.replace(/} from 'lucide-react';/, ', Bell } from "lucide-react";');
}

fs.writeFileSync('src/components/AcademyPage.tsx', content);

console.log("Fixed linter errors");
