const fs = require('fs');

let page = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

// 1. Remove duplicate favicon
page = page.replace(
  /favicon: localFavicon,\n\s*favicon: academyBranding\?\.favicon \|\| '',/,
  `favicon: localFavicon,`
);

// 2. Add onPreview to props interface if missing
if (!page.includes("onPreview?: (preview: any) => void;")) {
  page = page.replace(
    /academySupport\?: any;/,
    `academySupport?: any;\n  onPreview?: (preview: any) => void;`
  );
}

// 3. Add onPreview to props destructuring
page = page.replace(
  /academySupport\n\}\) => \{/,
  `academySupport,\n  onPreview\n}) => {`
);

fs.writeFileSync('src/components/SettingsPage.tsx', page, 'utf8');
