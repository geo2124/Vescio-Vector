const fs = require('fs');

let file = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

// 1. Add new props
file = file.replace(
  /onBroadcastTarget\?: \(target: any\) => void;\n\}/,
  `onBroadcastTarget?: (target: any) => void;\n  academyBranding?: any;\n  academyAppearance?: any;\n  academySupport?: any;\n}`
);

file = file.replace(
  /onBroadcastTarget\n\}\) => \{/,
  `onBroadcastTarget,\n  academyBranding,\n  academyAppearance,\n  academySupport\n}) => {`
);

// 2. Add local states for new settings
file = file.replace(
  /const \[localTitle, setLocalTitle\] = useState\(academyTitle\);/,
  `const [localTitle, setLocalTitle] = useState(academyTitle);
  const [localShortName, setLocalShortName] = useState(academyBranding?.shortName || '');
  const [localDarkLogo, setLocalDarkLogo] = useState(academyBranding?.darkLogo || '');
  const [loginTitle, setLoginTitle] = useState(academyBranding?.loginTitle || '');
  const [loginSubtitle, setLoginSubtitle] = useState(academyBranding?.loginSubtitle || '');
  const [coachPortalTitle, setCoachPortalTitle] = useState(academyBranding?.coachPortalTitle || '');
  const [coachPortalSubtitle, setCoachPortalSubtitle] = useState(academyBranding?.coachPortalSubtitle || '');
  
  const [primaryColorLight, setPrimaryColorLight] = useState(academyAppearance?.primaryColorLight || '#f97316');
  const [primaryColorDark, setPrimaryColorDark] = useState(academyAppearance?.primaryColorDark || '#f97316');
  const [accentColorLight, setAccentColorLight] = useState(academyAppearance?.accentColorLight || '#3b82f6');
  const [accentColorDark, setAccentColorDark] = useState(academyAppearance?.accentColorDark || '#3b82f6');
  const [sidebarStyle, setSidebarStyle] = useState(academyAppearance?.sidebarStyle || 'subtle');
  const [cardRadius, setCardRadius] = useState(academyAppearance?.cardRadius || 'standard');
  const [densityPreset, setDensityPreset] = useState(academyAppearance?.density || 'standard');
  
  const [supportPhone, setSupportPhone] = useState(academySupport?.phone || '');
  const [supportEmail, setSupportEmail] = useState(academySupport?.email || '');
  const [supportWebsite, setSupportWebsite] = useState(academySupport?.website || '');`
);

// 3. Update useEffect sync
file = file.replace(
  /setLocalFeatures\(features\);\n    if \(metadata\) \{/,
  `setLocalFeatures(features);
    if (academyBranding) {
      setLocalShortName(academyBranding.shortName || '');
      setLocalDarkLogo(academyBranding.darkLogo || '');
      setLoginTitle(academyBranding.loginTitle || '');
      setLoginSubtitle(academyBranding.loginSubtitle || '');
      setCoachPortalTitle(academyBranding.coachPortalTitle || '');
      setCoachPortalSubtitle(academyBranding.coachPortalSubtitle || '');
    }
    if (academyAppearance) {
      setPrimaryColorLight(academyAppearance.primaryColorLight || '#f97316');
      setPrimaryColorDark(academyAppearance.primaryColorDark || '#f97316');
      setAccentColorLight(academyAppearance.accentColorLight || '#3b82f6');
      setAccentColorDark(academyAppearance.accentColorDark || '#3b82f6');
      setSidebarStyle(academyAppearance.sidebarStyle || 'subtle');
      setCardRadius(academyAppearance.cardRadius || 'standard');
      setDensityPreset(academyAppearance.density || 'standard');
    }
    if (academySupport) {
      setSupportPhone(academySupport.phone || '');
      setSupportEmail(academySupport.email || '');
      setSupportWebsite(academySupport.website || '');
    }
    if (metadata) {`
);

file = file.replace(
  /\[academyTitle, buttonColorLight, buttonColorDark, metadata, features\]\);/,
  `[academyTitle, buttonColorLight, buttonColorDark, metadata, features, academyBranding, academyAppearance, academySupport]);`
);

// 4. Update handleSave to include new objects
file = file.replace(
  /academyPhoto,\n        features: localFeatures\n      \}\);\n    \}/,
  `academyPhoto,
        features: localFeatures,
        branding: {
          title: localTitle,
          shortName: localShortName,
          lightLogo: academyPhoto,
          darkLogo: localDarkLogo,
          loginTitle,
          loginSubtitle,
          coachPortalTitle,
          coachPortalSubtitle
        },
        appearance: {
          primaryColorLight,
          primaryColorDark,
          accentColorLight,
          accentColorDark,
          sidebarStyle,
          cardRadius,
          density: densityPreset
        },
        support: {
          phone: supportPhone,
          email: supportEmail,
          website: supportWebsite
        }
      });
    }`
);

// 5. Build new UI for Site Settings view
const siteSettingsHTML = `
      {activeView === 'site' ? (
        <div className="space-y-8">
          {/* IDENTITY SECTION */}
          <div className={\`p-4 rounded-xl shadow-sm border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
            <h3 className="font-bold border-b pb-2 mb-4 \${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}">Identity</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Academy Title</label>
                <input 
                  type="text" 
                  value={localTitle}
                  onChange={(e) => setLocalTitle(e.target.value)}
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Short Name (for sidebar/mobile)</label>
                <input 
                  type="text" 
                  value={localShortName}
                  onChange={(e) => setLocalShortName(e.target.value)}
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Light Logo (Default)</label>
                <div className="flex items-center gap-4">
                  <div className={\`w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed overflow-hidden relative group \${isDarkMode ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-300 bg-zinc-100'}\`}>
                    {academyPhoto ? (
                      <img src={academyPhoto} alt="Light Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Upload size={20} className="opacity-50" />
                    )}
                    <label className="absolute inset-0 cursor-pointer opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity flex items-center justify-center">
                      <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                      <Upload size={16} className="text-white" />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Dark Logo (Optional)</label>
                <div className="flex items-center gap-4">
                  <div className={\`w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed overflow-hidden relative group \${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-zinc-900'}\`}>
                    {localDarkLogo ? (
                      <img src={localDarkLogo} alt="Dark Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Upload size={20} className="opacity-50 text-white" />
                    )}
                    <label className="absolute inset-0 cursor-pointer opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity flex items-center justify-center">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const r = new FileReader();
                          r.onloadend = () => setLocalDarkLogo(r.result as string);
                          r.readAsDataURL(file);
                        }
                      }} />
                      <Upload size={16} className="text-white" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BRANDING SECTION */}
          <div className={\`p-4 rounded-xl shadow-sm border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
            <h3 className="font-bold border-b pb-2 mb-4 \${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}">Platform Branding</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Login Page Title</label>
                <input 
                  type="text" 
                  value={loginTitle}
                  onChange={(e) => setLoginTitle(e.target.value)}
                  placeholder="e.g. Welcome to Peak Academy"
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Login Page Subtitle</label>
                <input 
                  type="text" 
                  value={loginSubtitle}
                  onChange={(e) => setLoginSubtitle(e.target.value)}
                  placeholder="e.g. Sign in to access your dashboard"
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Coach Portal Title</label>
                <input 
                  type="text" 
                  value={coachPortalTitle}
                  onChange={(e) => setCoachPortalTitle(e.target.value)}
                  placeholder="e.g. Coach Hub"
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Coach Portal Subtitle</label>
                <input 
                  type="text" 
                  value={coachPortalSubtitle}
                  onChange={(e) => setCoachPortalSubtitle(e.target.value)}
                  placeholder="e.g. Manage your sessions and groups"
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
            </div>
          </div>

          {/* APPEARANCE SECTION */}
          <div className={\`p-4 rounded-xl shadow-sm border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
            <h3 className="font-bold border-b pb-2 mb-4 \${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}">Appearance & Theme</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div>
                <label className="block text-sm font-medium mb-1">Primary Color (Light)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={primaryColorLight} onChange={e => setPrimaryColorLight(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{primaryColorLight}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Primary Color (Dark)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={primaryColorDark} onChange={e => setPrimaryColorDark(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{primaryColorDark}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Accent Color (Light)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColorLight} onChange={e => setAccentColorLight(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{accentColorLight}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Accent Color (Dark)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColorDark} onChange={e => setAccentColorDark(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{accentColorDark}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Sidebar Style</label>
                <select value={sidebarStyle} onChange={e => setSidebarStyle(e.target.value)} className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
                  <option value="subtle">Subtle</option>
                  <option value="solid">Solid Color</option>
                  <option value="elevated">Elevated</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Card Radius</label>
                <select value={cardRadius} onChange={e => setCardRadius(e.target.value)} className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
                  <option value="compact">Compact (8px)</option>
                  <option value="standard">Standard (12px)</option>
                  <option value="rounded">Rounded (16px)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">UI Density</label>
                <select value={densityPreset} onChange={e => setDensityPreset(e.target.value)} className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="comfortable">Comfortable</option>
                </select>
              </div>
            </div>
            
            {/* Legacy Fallback for buttonColors */}
            <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Fallback Button Theme (Legacy)</label>
              <div className="flex gap-2 flex-wrap">
                {colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setActiveLocalColor(color)}
                    className={\`px-3 py-1 rounded-md text-xs font-medium border transition-colors \${
                      activeLocalColor === color 
                        ? 'border-blue-500 bg-blue-500/10 text-blue-500' 
                        : isDarkMode ? 'border-zinc-700 hover:border-zinc-600' : 'border-zinc-300 hover:border-zinc-400'
                    }\`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SUPPORT AND CONTACT SECTION */}
          <div className={\`p-4 rounded-xl shadow-sm border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
            <h3 className="font-bold border-b pb-2 mb-4 \${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}">Support & Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Support Phone</label>
                <input 
                  type="text" 
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Support Email</label>
                <input 
                  type="email" 
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="support@academy.com"
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Website</label>
                <input 
                  type="url" 
                  value={supportWebsite}
                  onChange={(e) => setSupportWebsite(e.target.value)}
                  placeholder="https://academy.com"
                  className={\`w-full p-2.5 rounded-lg border text-sm \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}
                />
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-4">
             <button onClick={handleSave} className="h-10 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white px-6 rounded-lg flex items-center gap-2 font-bold text-sm transition-all shadow-lg shadow-blue-500/20">
              <Save size={18} /> Save Settings
            </button>
          </div>
        </div>
      ) : activeView === 'data' ? (
`;

file = file.replace(/\{activeView === 'site' \? \([\s\S]*? \) : activeView === 'data' \? \(/, siteSettingsHTML);

fs.writeFileSync('src/components/SettingsPage.tsx', file, 'utf8');

