import * as fs from 'fs';

const files = [
  'src/components/SettingsPage.tsx',
  'src/components/UsersRolesPage.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');

  // Replace big p-6 padding with p-5 to make it denser
  content = content.replace(/p-6 rounded-2xl/g, 'p-4 rounded-xl shadow-sm');
  
  // Custom button replacements
  content = content.replace(/className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-\[11px\] transition-all shadow-lg shadow-orange-500\/20 whitespace-nowrap"/g, 'className={`h-9 px-4 rounded-lg flex items-center gap-2 font-bold text-xs transition-all shadow-sm whitespace-nowrap text-white ${colorMap?.[activeButtonColor] || "bg-orange-500 hover:bg-orange-600"}`}');
  
  // Search inputs
  content = content.replace(/w-full h-10 pl-10 pr-4 rounded-xl text-sm border shadow-sm transition-all focus:ring-2 focus:ring-orange-500\/20 outline-none/g, 'w-full h-9 pl-10 pr-4 rounded-lg text-sm border shadow-sm transition-all focus:ring-2 outline-none focus:ring-opacity-20');

  content = content.replace(/className={`h-10 px-3 rounded-xl text-xs font-bold uppercase tracking-tight border outline-none min-w-\[140px\] \${isDarkMode \? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}/g, 'className={`h-9 px-3 rounded-lg text-xs font-semibold border outline-none min-w-[140px] ${isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"}`}');

  fs.writeFileSync(file, content, 'utf8');
});
