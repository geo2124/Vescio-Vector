const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

const regex = /<div className=\{`absolute inset-0 z-40 p-6 overflow-y-auto \$\{isDarkMode \? 'bg-\[#0A0A0B\]' : 'bg-\[#F8F9FA\]'\}`\}>\s*<div className=\{`max-w-([A-Za-z0-9-]+) mx-auto rounded-xl p-6 \$\{isDarkMode \? 'bg-zinc-900' : 'bg-white'\} border \$\{isDarkMode \? 'border-zinc-800' : 'border-zinc-200'\}`\}>\s*<div className="flex justify-between items-center mb-6">([\s\S]*?)<\/div>([\s\S]*?)<\/div>\s*<\/div>/g;

content = content.replace(regex, (match, size, headerContent, restContent) => {
  return `<div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={\`w-full max-w-\${size} rounded-xl flex flex-col max-h-[90vh] \${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200' } overflow-hidden shadow-xl\`}>
            <div className={\`p-6 border-b shrink-0 flex items-center justify-between \${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}\`}>
${headerContent}
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
${restContent}            </div>
          </div>
        </div>`;
});

fs.writeFileSync('src/components/AcademyPage.tsx', content);
console.log('Done refactoring remaining modals.');
