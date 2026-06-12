const fs = require('fs');
let page = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

page = page.replace(
  /<Upload size=\{16\} className="text-white" \/>\n\s*<\/label>\n\s*<\/div>\n\s*<\/div>\n\s*<div>\n\s*<label className="block text-sm font-medium">Favicon/,
  `<Upload size={16} className="text-white" />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium">Favicon`
);

fs.writeFileSync('src/components/SettingsPage.tsx', page, 'utf8');
