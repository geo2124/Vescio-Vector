const fs = require('fs');

let page = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

if (!page.includes('const [previewAppearance,')) {
  page = page.replace(
    /const \[academyAppearance, setAcademyAppearance\] = useState<any>\(\{\}\);/,
    `const [academyAppearance, setAcademyAppearance] = useState<any>({});
  const [previewAppearance, setPreviewAppearance] = useState<any>(null);
  const [previewBranding, setPreviewBranding] = useState<any>(null);

  const activeAppearance = previewAppearance || academyAppearance;
  const activeBranding = previewBranding || academyBranding;`
  );

  page = page.replace(
    /<SettingsPage \n\s*isDarkMode=\{isDarkMode\}/,
    `<SettingsPage 
                  isDarkMode={isDarkMode}
                  onPreview={(preview: any) => {
                    if (preview.appearance !== undefined) setPreviewAppearance(preview.appearance);
                    if (preview.branding !== undefined) setPreviewBranding(preview.branding);
                  }}`
  );

  page = page.replace(
    /academyBranding=\{academyBranding\}\n\s*academyAppearance=\{academyAppearance\}/g,
    `academyBranding={activeBranding}
                  academyAppearance={activeAppearance}`
  );

  fs.writeFileSync('src/components/AcademyPage.tsx', page, 'utf8');
}
