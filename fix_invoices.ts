import fs from 'fs';

const filePath = 'src/components/accounting/InvoiceManager.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

content = content.replace(/isDarkMode \? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200'");
content = content.replace(/isDarkMode \? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200'");
content = content.replace(/isDarkMode \? 'bg-zinc-900 hover:bg-zinc-800' : 'bg-zinc-100 hover:bg-zinc-200'/g, "isDarkMode ? 'bg-zinc-800 text-white hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'");

fs.writeFileSync(filePath, content, 'utf-8');
console.log('done invoices');
