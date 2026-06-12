import * as fs from 'fs';

const files = [
  'src/components/AcademyPage.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // Fix dashboard layout spacing to be denser
  content = content.replace(/<div className="space-y-6 animate-in fade-in duration-500 mb-8 mt-4">/g, '<div className="space-y-4 animate-in fade-in duration-500 mb-6 mt-2">');

  fs.writeFileSync(file, content, 'utf8');
});
