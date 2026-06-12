const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

if (!content.includes("import { toast }")) {
  content = content.replace("import { BAMLogo", "import { toast } from 'sonner';\nimport { BAMLogo");
}

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
