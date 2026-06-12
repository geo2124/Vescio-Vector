const fs = require('fs');

let file = fs.readFileSync('src/components/SetupWizard.tsx', 'utf8');

// Fix Step 3 inputs
file = file.replace(
  /<input type="number" defaultValue=\{5\} className=\{`w-full p-4 rounded-2xl border \$\{isDarkMode \? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'\}`\} \/>/,
  `<input type="number" value={wizardData.financial.paymentGracePeriod} onChange={e => setWizardData({...wizardData, financial: {...wizardData.financial, paymentGracePeriod: parseInt(e.target.value) || 0}})} className={\`w-full p-4 rounded-2xl border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}\`} />`
);

file = file.replace(
  /<input type="number" defaultValue=\{30\} className=\{`w-full p-4 rounded-2xl border \$\{isDarkMode \? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'\}`\} \/>/,
  `<input type="number" value={wizardData.financial.lockoutPeriod} onChange={e => setWizardData({...wizardData, financial: {...wizardData.financial, lockoutPeriod: parseInt(e.target.value) || 0}})} className={\`w-full p-4 rounded-2xl border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}\`} />`
);

// Fix Step 5 inputs
file = file.replace(
  /<input type="color" defaultValue="#2563eb"/,
  `<input type="color" value={wizardData.branding.primaryColor} onChange={e => setWizardData({...wizardData, branding: {...wizardData.branding, primaryColor: e.target.value}})}`
);

file = file.replace(
  /<span className="font-mono text-sm opacity-60">#2563EB<\/span>/,
  `<span className="font-mono text-sm opacity-60 uppercase">{wizardData.branding.primaryColor}</span>`
);

file = file.replace(
  /<input type="color" defaultValue="#f97316"/,
  `<input type="color" value={wizardData.branding.accentColor} onChange={e => setWizardData({...wizardData, branding: {...wizardData.branding, accentColor: e.target.value}})}`
);

file = file.replace(
  /<span className="font-mono text-sm opacity-60">#F97316<\/span>/,
  `<span className="font-mono text-sm opacity-60 uppercase">{wizardData.branding.accentColor}</span>`
);

// Fix buttons
file = file.replace(
  /<button className="flex-1 p-4 rounded-2xl border border-zinc-800 bg-zinc-950 text-white flex items-center justify-center gap-2">/,
  `<button onClick={() => setWizardData({...wizardData, branding: {...wizardData.branding, defaultMode: 'dark'}})} className={\`flex-1 p-4 rounded-2xl border flex items-center justify-center gap-2 transition-all \${wizardData.branding.defaultMode === 'dark' ? 'border-blue-500 bg-blue-500/10 text-blue-500' : 'border-zinc-800 bg-zinc-950 text-white'}\`}>`
);

file = file.replace(
  /<button className="flex-1 p-4 rounded-2xl border border-zinc-200 bg-white text-zinc-900 flex items-center justify-center gap-2">/,
  `<button onClick={() => setWizardData({...wizardData, branding: {...wizardData.branding, defaultMode: 'light'}})} className={\`flex-1 p-4 rounded-2xl border flex items-center justify-center gap-2 transition-all \${wizardData.branding.defaultMode === 'light' ? 'border-blue-500 bg-blue-50/50 text-blue-600' : 'border-zinc-200 bg-white text-zinc-900'}\`}>`
);

// Fix Step 2 inputs mapping structure arrays
file = file.replace(
  /<input \n\s*type="text" \n\s*placeholder="Branch Name[^"]*"\n\s*className=[^>]*>/,
  `<input 
                      type="text" 
                      value={wizardData.structure.branches[0].name}
                      onChange={e => {
                        const newBranches = [...wizardData.structure.branches];
                        newBranches[0].name = e.target.value;
                        setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                      }}
                      placeholder="Branch Name (e.g. Main High School)"
                      className={\`p-3 rounded-xl border text-sm \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                    />`
);

file = file.replace(
  /<input \n\s*type="text" \n\s*placeholder="City"\n\s*className=[^>]*>/,
  `<input 
                      type="text" 
                      value={wizardData.structure.branches[0].city}
                      onChange={e => {
                        const newBranches = [...wizardData.structure.branches];
                        newBranches[0].city = e.target.value;
                        setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                      }}
                      placeholder="City"
                      className={\`p-3 rounded-xl border text-sm \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                    />`
);

file = file.replace(
  /<input \n\s*type="text" \n\s*placeholder="Team Name[^"]*"\n\s*className=[^>]*>/,
  `<input 
                      type="text" 
                      value={wizardData.structure.teams[0].name}
                      onChange={e => {
                        const newTeams = [...wizardData.structure.teams];
                        newTeams[0].name = e.target.value;
                        setWizardData({...wizardData, structure: {...wizardData.structure, teams: newTeams}});
                      }}
                      placeholder="Team Name (e.g. Under 14 Elite)"
                      className={\`p-3 rounded-xl border text-sm \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                    />`
);

file = file.replace(
  /<select className=\{`p-3 rounded-xl border text-sm[^\}]*`\}>/,
  `<select value={wizardData.structure.teams[0].ageCategory} onChange={e => {
                        const newTeams = [...wizardData.structure.teams];
                        newTeams[0].ageCategory = e.target.value;
                        setWizardData({...wizardData, structure: {...wizardData.structure, teams: newTeams}});
                      }} className={\`p-3 rounded-xl border text-sm \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>`
);

fs.writeFileSync('src/components/SetupWizard.tsx', file, 'utf8');
