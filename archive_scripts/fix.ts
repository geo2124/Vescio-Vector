import * as fs from 'fs';

const files = [
  'src/components/AcademyPage.tsx',
  'src/components/CoachPayroll.tsx',
  'src/components/SettingsPage.tsx',
  'src/components/UsersRolesPage.tsx',
  'src/components/PracticePlans.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  content = content.replace(/className={`border-b border-zinc-100 dark:border-zinc-800\/50 hover:bg-zinc-50 dark:hover:bg-zinc-800\/30`}\s*>>/g, 'className={`border-b border-zinc-100 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/30`}>');

  fs.writeFileSync(file, content, 'utf8');
});
