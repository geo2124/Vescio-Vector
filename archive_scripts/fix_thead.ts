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

  // Fix table headers to apply sticky header styling
  content = content.replace(/<thead>\s*<tr className={`border-b \${isDarkMode \? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-500'}`}>\s*<th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">/g, '<thead className={`sticky top-0 z-10 ${isDarkMode ? "bg-zinc-900" : "bg-white"}`}>\n<tr className="border-b border-zinc-200 dark:border-zinc-800">\n<th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">');
  
  content = content.replace(/<thead>\s*<tr className={`border-b border-zinc-500\/10`}>\s*<th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">/g, '<thead className={`sticky top-0 z-10 ${isDarkMode ? "bg-zinc-900" : "bg-white"}`}>\n<tr className="border-b border-zinc-200 dark:border-zinc-800">\n<th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">');

  fs.writeFileSync(file, content, 'utf8');
});
