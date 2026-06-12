const fs = require('fs');
let page = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

page = page.replace(
  /<\/button>\n\s*<\/div>\n\s*\);\n\s*\};/,
  `</button>
        </div>
      )}
    </div>
  );
};`
);

fs.writeFileSync('src/components/SettingsPage.tsx', page, 'utf8');
