const fs = require('fs');

let file = fs.readFileSync('src/components/AcademySidebar.tsx', 'utf8');

if (!file.includes('academyBranding?: any;')) {
  file = file.replace(
    /features\?: Record<string, boolean>;/,
    `features?: Record<string, boolean>;\n  academyBranding?: any;\n  academyAppearance?: any;`
  );

  file = file.replace(
    /academyPhoto,\n  features\n\}\) => \{/,
    `academyPhoto,\n  features,\n  academyBranding,\n  academyAppearance\n}) => {`
  );

  file = file.replace(
    /<div className="w-10 h-10 border-2 border-white\/20 rounded-xl overflow-hidden flex items-center justify-center shrink-0">/,
    `<div className="w-10 h-10 border-2 border-white/20 rounded-xl overflow-hidden flex items-center justify-center shrink-0" style={{ backgroundColor: academyAppearance?.primaryColorLight || 'transparent' }}>`
  );

  file = file.replace(
    /\{academyPhoto \? \(\n\s*<img src=\{academyPhoto\} alt="logo"/,
    `{academyPhoto || academyBranding?.lightLogo || academyBranding?.darkLogo ? (
            <img src={academyPhoto || academyBranding?.lightLogo || academyBranding?.darkLogo} alt="logo"`
  );

  file = file.replace(
    / <h1 className="text-xl font-bold uppercase tracking-widest text-white whitespace-nowrap overflow-hidden text-ellipsis">\n\s*\{academyTitle\}<\/h1>/,
    ` <h1 className="text-xl font-bold uppercase tracking-widest text-white whitespace-nowrap overflow-hidden text-ellipsis">
            {academyBranding?.shortName || academyBranding?.title || academyTitle || "Academy"}</h1>`
  );
  
  file = file.replace(
    /className={`w-64 h-full \${isDarkMode \? 'bg-zinc-950 border-r border-zinc-800' : 'bg-zinc-900 border-r border-zinc-800'} flex flex-col transition-all overflow-hidden z-20 shrink-0`}/,
    `className={\`w-64 h-full \${academyAppearance?.sidebarStyle === 'solid' ? (isDarkMode ? 'bg-zinc-900' : 'bg-blue-900') : academyAppearance?.sidebarStyle === 'elevated' ? (isDarkMode ? 'bg-zinc-900 shadow-xl' : 'bg-zinc-800 shadow-xl') : (isDarkMode ? 'bg-zinc-950 border-r border-zinc-800' : 'bg-zinc-900 border-r border-zinc-800')} flex flex-col transition-all overflow-hidden z-20 shrink-0\`}`
  );
  
  fs.writeFileSync('src/components/AcademySidebar.tsx', file, 'utf8');
}
