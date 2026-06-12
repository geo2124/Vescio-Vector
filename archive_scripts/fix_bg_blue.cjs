const fs = require('fs');
let page = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

// Replace standard blue classes with dynamically styled buttons using primaryColorLight
page = page.replace(
  /className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"/,
  `className="p-2 text-white rounded-lg hover:opacity-90 transition-opacity" style={{ backgroundColor: primaryColorLight }}`
);

fs.writeFileSync('src/components/SettingsPage.tsx', page, 'utf8');
