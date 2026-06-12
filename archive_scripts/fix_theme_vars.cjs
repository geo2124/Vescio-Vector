const fs = require('fs');

let page = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

if (!page.includes("id='dynamic-theme'")) {
  const codeToInject = `
  useEffect(() => {
    let style = document.getElementById('dynamic-theme');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dynamic-theme';
      document.head.appendChild(style);
    }
    
    style.innerHTML = \`
      :root {
        --academy-primary: \${activeAppearance?.primaryColorLight || '#2563eb'};
        --academy-primary-dark: \${activeAppearance?.primaryColorDark || '#1d4ed8'};
        --academy-accent: \${activeAppearance?.accentColorLight || '#f97316'};
        --academy-accent-dark: \${activeAppearance?.accentColorDark || '#ea580c'};
      }
    \`;
  }, [activeAppearance]);
`;

  page = page.replace(
    /useEffect\(\(\) => \{\n\s*if \(!currentUser\) return;/,
    `${codeToInject}\n\n  useEffect(() => {\n    if (!currentUser) return;`
  );

  fs.writeFileSync('src/components/AcademyPage.tsx', page, 'utf8');
}
