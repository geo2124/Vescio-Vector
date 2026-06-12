const fs = require('fs');

let page = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

const codeToReplace = `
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

const newCode = `
  useEffect(() => {
    let style = document.getElementById('dynamic-theme');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dynamic-theme';
      document.head.appendChild(style);
    }
    
    const radiusMap: Record<string, string> = {
      compact: '0.5rem',
      standard: '0.75rem',
      rounded: '1rem'
    };

    const pxMap: Record<string, string> = {
      compact: '0.75rem',
      standard: '1rem',
      comfortable: '1.5rem'
    };
    
    const pyMap: Record<string, string> = {
      compact: '0.5rem',
      standard: '1rem',
      comfortable: '1.5rem'
    };

    style.innerHTML = \`
      :root {
        --academy-primary: \${activeAppearance?.primaryColorLight || '#2563eb'};
        --academy-primary-dark: \${activeAppearance?.primaryColorDark || '#1d4ed8'};
        --academy-accent: \${activeAppearance?.accentColorLight || '#f97316'};
        --academy-accent-dark: \${activeAppearance?.accentColorDark || '#ea580c'};
        
        --radius-card: \${radiusMap[activeAppearance?.cardRadius] || '0.75rem'};
        --density-px: \${pxMap[activeAppearance?.density] || '1rem'};
        --density-py: \${pyMap[activeAppearance?.density] || '1rem'};
      }
    \`;
  }, [activeAppearance]);
`;

page = page.replace(codeToReplace, newCode);

fs.writeFileSync('src/components/AcademyPage.tsx', page, 'utf8');
