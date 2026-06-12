const fs = require('fs');

let file = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

file = file.replace(
  /\} from 'firebase\/firestore';/,
  `, writeBatch } from 'firebase/firestore';`
);

fs.writeFileSync('src/components/AcademyPage.tsx', file, 'utf8');
