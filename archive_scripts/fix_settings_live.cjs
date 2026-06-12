const fs = require('fs');

let page = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

// Add preview effect and reset handler
const previewLogic = `
  useEffect(() => {
    if (onPreview) {
      onPreview({
        appearance: {
          primaryColorLight,
          primaryColorDark,
          accentColorLight,
          accentColorDark,
          sidebarStyle,
          cardRadius,
          density: densityPreset
        },
        branding: {
          title: localTitle,
          shortName: localShortName,
          lightLogo: academyPhoto,
          darkLogo: localDarkLogo,
          favicon: academyBranding?.favicon || '',
          loginTitle,
          loginSubtitle,
          coachPortalTitle,
          coachPortalSubtitle
        }
      });
    }
  }, [
    primaryColorLight, primaryColorDark, accentColorLight, accentColorDark, 
    sidebarStyle, cardRadius, densityPreset,
    localTitle, localShortName, academyPhoto, localDarkLogo, 
    loginTitle, loginSubtitle, coachPortalTitle, coachPortalSubtitle, onPreview
  ]);

  const handleResetAppearance = () => {
    setPrimaryColorLight('#2563eb');
    setPrimaryColorDark('#3b82f6');
    setAccentColorLight('#f97316');
    setAccentColorDark('#ea580c');
    setSidebarStyle('subtle');
    setCardRadius('standard');
    setDensityPreset('standard');
  };
`;

page = page.replace(
  /const activeLocalColor = isDarkMode \? localColorDark : localColorLight;([\s\S]*?)const handleSave = \(\) => \{/,
  previewLogic + '\n  const handleSave = () => {'
);

// Add favicon upload logic and branding saving
page = page.replace(
  /const \[localDarkLogo, setLocalDarkLogo\] = useState(.*?);/,
  `const [localDarkLogo, setLocalDarkLogo] = useState(academyBranding?.darkLogo || '');\n  const [localFavicon, setLocalFavicon] = useState(academyBranding?.favicon || '');`
);

page = page.replace(
  /darkLogo: localDarkLogo,/,
  `darkLogo: localDarkLogo,\n          favicon: localFavicon,`
);

// Remove specific legacy HTML blocks and the extra save button
page = page.replace(
  /\{\/\* Legacy Fallback for buttonColors \*\/\}([\s\S]*?)<\/div>\s*<\/div>\s*\{\/\* SUPPORT AND CONTACT SECTION \*\/\}/,
  `</div>\n\n          {/* SUPPORT AND CONTACT SECTION */}`
);

// Add reset appearance button
page = page.replace(
  /<h3 className="font-bold border-b pb-2 mb-4 \$\{isDarkMode \? 'border-zinc-800' : 'border-zinc-100'\}">Appearance & Theme<\/h3>/,
  `<div className="flex justify-between items-center border-b pb-2 mb-4 border-zinc-100 dark:border-zinc-800">
              <h3 className="font-bold">Appearance & Theme</h3>
              <button onClick={handleResetAppearance} className="text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors">Reset to Default</button>
            </div>`
);

// Update light logo title to "Light Logo (Primary)", dark logo to "Dark Logo (Optional, dark mode only)", add Favicon
page = page.replace(
  /<label className="block text-sm font-medium mb-2">Light Logo \(Default\)<\/label>/,
  `<label className="block text-sm font-medium">Light Logo (Primary)</label>\n                <p className="text-xs text-zinc-500 mb-2">Used globally (light mode defaults to this).</p>`
);

page = page.replace(
  /<label className="block text-sm font-medium mb-2">Dark Logo \(Optional\)<\/label>/,
  `<label className="block text-sm font-medium">Dark Logo (Optional, dark mode only)</label>\n                <p className="text-xs text-zinc-500 mb-2">Used only if the user is in Dark mode.</p>`
);

page = page.replace(
  /<div className="grid grid-cols-1 md:grid-cols-2 gap-6">/,
  `<div className="grid grid-cols-1 md:grid-cols-3 gap-6">` // Change grid columns
);

// Insert favicon element
const faviconElement = `
              <div>
                <label className="block text-sm font-medium">Favicon (Browser Tab)</label>
                <p className="text-xs text-zinc-500 mb-2">Square icon (e.g. 32x32) for the browser tab.</p>
                <div className="flex items-center gap-4">
                  <div className={\`w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed overflow-hidden relative group \${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-zinc-900'}\`}>
                    {localFavicon ? (
                      <img src={localFavicon} alt="Favicon" className="w-full h-full object-cover" />
                    ) : (
                      <Upload size={20} className="opacity-50 text-white" />
                    )}
                    <label className="absolute inset-0 cursor-pointer opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity flex items-center justify-center">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const r = new FileReader();
                          r.onloadend = () => setLocalFavicon(r.result as string);
                          r.readAsDataURL(file);
                        }
                      }} />
                      <Upload size={16} className="text-white" />
                    </label>
                  </div>
                </div>
              </div>
`;

page = page.replace(
  /<\/div>\s*<\/div>\s*<\/div>\s*\{\/\* BRANDING SECTION \*\/\}/,
  `${faviconElement}\n            </div>\n          </div>\n\n          {/* BRANDING SECTION */}`
);

// Remove specific legacy HTML blocks and the extra save button from the bottom of 'site' view, if it exists
page = page.replace(
  /<div className="flex justify-end pt-4">\s*<button onClick=\{handleSave\} className="h-10 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white px-6 rounded-lg flex items-center gap-2 font-bold text-sm transition-all shadow-lg shadow-blue-500\/20">\s*<Save size=\{18\} \/> Save Settings\s*<\/button>\s*<\/div>/,
  ``
);

fs.writeFileSync('src/components/SettingsPage.tsx', page, 'utf8');

