const fs = require('fs');

let page = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

if (!page.includes("document.getElementById('dynamic-favicon')")) {
  const codeToInject = `
  useEffect(() => {
    if (activeBranding?.favicon) {
      let link = document.getElementById('dynamic-favicon') as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.id = 'dynamic-favicon';
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = activeBranding.favicon;
    }
  }, [activeBranding?.favicon]);
`;

  page = page.replace(
    /useEffect\(\(\) => \{\n\s*if \(!currentUser\) return;/,
    `${codeToInject}\n\n  useEffect(() => {\n    if (!currentUser) return;`
  );

  fs.writeFileSync('src/components/AcademyPage.tsx', page, 'utf8');
}
