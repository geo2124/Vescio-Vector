import fs from 'fs';

const filePath = 'src/components/AcademyPage.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

const oldString1 = "isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'";
const newString1 = "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'";

content = content.split(oldString1).join(newString1);

const oldString2 = "isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'";
const newString2 = "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'";

content = content.split(oldString2).join(newString2);

content = content.replace(/isDarkMode \? 'bg-zinc-950 border-zinc-800'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white'");
content = content.replace(/isDarkMode \? 'bg-zinc-900 border-zinc-800'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white'");

fs.writeFileSync(filePath, content, 'utf-8');
console.log('done');
