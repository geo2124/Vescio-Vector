const fs = require('fs');

let page = fs.readFileSync('src/components/SettingsPage.tsx', 'utf8');

// Replace the black button with a primary themed button aligned to bottom-right
const newSaveButton = `      {activeView !== 'communications' && (
        <div className="pt-8 mt-8 border-t border-zinc-500/10 flex items-center justify-end gap-4">
          {showNotification && (
            <div className="text-sm font-medium flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-300 mr-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle size={16} />
              Settings updated successfully
            </div>
          )}
          <button 
            onClick={handleSave}
            style={{ backgroundColor: primaryColorLight }}
            className="flex items-center justify-center gap-2 text-white hover:brightness-110 px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-black/10 active:scale-95"
          >
            <Save size={18} />
            Save Configuration
          </button>
        </div>
      )}`;

page = page.replace(
  /\{activeView !== 'communications' && \([\s\S]*?<\/div>\s*\)\}/,
  newSaveButton
);

fs.writeFileSync('src/components/SettingsPage.tsx', page, 'utf8');
