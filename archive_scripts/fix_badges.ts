import * as fs from 'fs';

const files = [
  'src/components/AcademyPage.tsx',
  'src/components/CoachPayroll.tsx',
  'src/components/FinanceTracking.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // Neutral (Gray)
  content = content.replace(/className={`px-2 py-0.5 rounded-full text-\[10px\] font-bold uppercase tracking-wider \${isDarkMode \? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border border-zinc-500/20"');
  
  content = content.replace(/className={`px-2 py-0.5 rounded text-\[10px\] font-black uppercase tracking-widest \${isDarkMode \? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-500'}`}/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border border-zinc-500/20"');

  // Success (Green)
  content = content.replace(/className={`px-2 py-0.5 rounded text-\[10px\] font-black uppercase \${isDarkMode \? 'bg-green-900\/30 text-green-400 border border-green-800\/50' : 'bg-green-100 text-green-700 border border-green-200'}`}/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20"');

  content = content.replace(/className="px-2 py-0.5 rounded text-\[10px\] font-black uppercase bg-green-100 text-green-700 dark:bg-green-900\/30 dark:text-green-400 border border-green-200 dark:border-green-800\/50"/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20"');

  // Warning (Amber)
  content = content.replace(/className={`px-2 py-0.5 rounded text-\[10px\] font-black uppercase \${isDarkMode \? 'bg-amber-900\/30 text-amber-400 border border-amber-800\/50' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"');

  content = content.replace(/className="px-2 py-0.5 rounded text-\[10px\] font-black uppercase bg-amber-100 text-amber-700 dark:bg-amber-900\/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800\/50"/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"');
  
  // Danger (Red)
  content = content.replace(/className={`px-2 py-0.5 rounded text-\[10px\] font-black uppercase \${isDarkMode \? 'bg-red-900\/30 text-red-400 border border-red-800\/50' : 'bg-red-100 text-red-700 border border-red-200'}`}/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"');

  // Info (Blue)
  content = content.replace(/className={`px-2 py-0.5 rounded text-\[10px\] font-black uppercase \${isDarkMode \? 'bg-blue-900\/30 text-blue-400 border border-blue-800\/50' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}/g, 'className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"');

  fs.writeFileSync(file, content, 'utf8');
});
