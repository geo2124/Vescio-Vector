import * as fs from 'fs';

const files = [
  'src/components/AcademyPage.tsx',
  'src/components/ReportsPage.tsx',
  'src/components/CoachPayroll.tsx',
  'src/components/FinanceTracking.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // Density & Card UI adjustments
  // Replace big p-6 padding with p-5 to make it denser
  content = content.replace(/p-6 rounded-2xl/g, 'p-4 rounded-xl shadow-sm');
  
  // Replace mt-4, mb-8, gap-6 with smaller values
  content = content.replace(/flex flex-col gap-6 mb-8 mt-4/g, 'flex flex-col gap-4 mb-6 mt-2');
  
  // Also fix ReportsPage which had the exact same structure
  content = content.replace(/space-y-8 animate-in fade-in duration-500 mt-4/g, 'space-y-6 animate-in fade-in duration-500 mt-2');

  // For the sub panels and generic white backgrounds
  content = content.replace(/p-6 bg-white dark:bg-zinc-900 rounded-2xl border/g, 'p-4 bg-white dark:bg-zinc-900 rounded-xl border shadow-sm');
  content = content.replace(/p-8/g, 'p-6'); // Reduce main huge paddings
  content = content.replace(/rounded-2xl/g, 'rounded-xl'); // Unify rounding to xl (which is 12px)

  fs.writeFileSync(file, content, 'utf8');
});
