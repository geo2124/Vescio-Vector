const fs = require('fs');

let file = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

if (!file.includes('const [academyBranding, setAcademyBranding]')) {
  file = file.replace(
    /const \[features, setFeatures\] = useState<Record<string, boolean>>/,
    `const [academyBranding, setAcademyBranding] = useState<any>({});
  const [academyAppearance, setAcademyAppearance] = useState<any>({});
  const [academySupport, setAcademySupport] = useState<any>({});
  const [features, setFeatures] = useState<Record<string, boolean>>`
  );

  file = file.replace(
    /if \(data.buttonColorDark\) setButtonColorDark\(data.buttonColorDark\);/,
    `if (data.buttonColorDark) setButtonColorDark(data.buttonColorDark);
        if (data.branding) setAcademyBranding(data.branding);
        if (data.appearance) setAcademyAppearance(data.appearance);
        if (data.support) setAcademySupport(data.support);`
  );

  file = file.replace(
    /buttonColorDark=\{buttonColorDark\}/,
    `buttonColorDark={buttonColorDark}
                  academyBranding={academyBranding}
                  academyAppearance={academyAppearance}
                  academySupport={academySupport}`
  );
  
  fs.writeFileSync('src/components/AcademyPage.tsx', file, 'utf8');
}
