const fs = require('fs');

const path = './src/components/AcademyPage.tsx';
let content = fs.readFileSync(path, 'utf8');

// Fix the close button
const closeBtnRegex = /<button onClick=\{\(\) => \{ setEditingItem\(null\); setShowAdd([A-Za-z]+)\(false\); \}\}( className="[^"]+")?>\s*<X size=\{20\} \/>\s*<\/button>/g;
content = content.replace(closeBtnRegex, (match, entity) => {
  return `<button type="button" onClick={() => { setEditingItem(null); setShowAdd${entity}(false); }} className={\`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}\`}>
              <ArrowLeft size={16} /> Back
            </button>`;
});

// Fix the other close buttons
const closeBtnRegex2 = /<button onClick=\{\(\) => \{ setEditingItem\(null\); setShowAdd([A-Za-z]+)\(false\); \}\}( className="[^"]+")?>\s*✕\s*<\/button>/g;
content = content.replace(closeBtnRegex2, (match, entity) => {
  return `<button type="button" onClick={() => { setEditingItem(null); setShowAdd${entity}(false); }} className={\`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}\`}>
              <ArrowLeft size={16} /> Back
            </button>`;
});

// Also fix the list rendering so that when the form is shown, the list is hidden.
// Wait, if the form is `absolute inset-0`, it covers the list anyway.
// But it's better to hide the list to avoid scrolling issues.
// Let's just rely on the absolute positioning for now.

// Wait, the user also said "also the demo data is not working, it is supposed to fill the system with demo data on click and after it does we can delete all demo data by clicking it again"
// Let's fix the demo data.
// The demo data adds `academyGames` with `type: 'friendly'`, but the form expects `gameType`.
// Let's fix `loadDemoData` directly in the file.

content = content.replace(
  /opponent: 'City Rivals FC',/g,
  "opponentTeam: 'City Rivals FC',\n        gameType: 'friendly',"
);
content = content.replace(
  /type: 'friendly',/g,
  ""
);

// Also fix academySeminars
content = content.replace(
  /topic: 'Nutrition for Young Athletes',/g,
  "title: 'Nutrition for Young Athletes',"
);
content = content.replace(
  /lecturers: 'Dr\. Jane Smith',/g,
  "description: 'Lecturer: Dr. Jane Smith',"
);

// Also fix the button for demo data.
// The button says: "Load Demo Data" or "Remove Demo Data" based on `players.length > 0`.
// But wait, `loadDemoData` is called automatically if `players.length === 0`.
// If the user wants to "fill the system with demo data on click", maybe we should remove the auto-load!
content = content.replace(
  /if \(currentUser && isInitialLoadComplete && players\.length === 0 && !hasAutoLoaded\.current\) \{\s*hasAutoLoaded\.current = true;\s*loadDemoData\(true\);\s*\}/g,
  "// Auto-load removed as per user request"
);

fs.writeFileSync(path, content);
console.log('Done');
