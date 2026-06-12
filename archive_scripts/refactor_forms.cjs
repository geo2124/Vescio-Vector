const fs = require('fs');

const path = './src/components/AcademyPage.tsx';
let content = fs.readFileSync(path, 'utf8');

// The goal is to change the modal forms into full-page forms that replace the list view.
// Currently, the forms are at the end of the file, like:
// {showAddCoach && (
//   <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//     <div className={`w-full max-w-md rounded-2xl p-6 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} max-h-[90vh] overflow-y-auto`}>
//       <div className="flex justify-between items-center mb-4">
//         <h2 className="text-xl font-bold">{editingItem ? 'Edit' : 'Add'} Coach</h2>
//         <button onClick={() => { setEditingItem(null); setShowAddCoach(false); }}><X size={20} /></button>
//       </div>
//       <form ...>
//       ...
//       </form>
//     </div>
//   </div>
// )}

// We can replace the outer container of the forms to make them look like a full page.
// Instead of moving them inside the activeTab checks, we can just make them cover the main area.
// But wait, if they are outside <main>, they will cover the whole screen or sidebar.
// Let's move them inside <main> first.

// Let's find the end of <main>
const mainEndIndex = content.indexOf('</main>');
if (mainEndIndex === -1) {
  console.error('Could not find </main>');
  process.exit(1);
}

// Let's extract all the forms
const formsStart = content.indexOf('{showAddEvent && (');
const formsEnd = content.indexOf('</div>\n    </div>\n  );\n}');

if (formsStart !== -1 && formsStart > mainEndIndex) {
  const formsContent = content.substring(formsStart, formsEnd);
  
  // Remove forms from the end
  content = content.substring(0, formsStart) + content.substring(formsEnd);
  
  // Insert forms before </main>
  content = content.replace('</main>', formsContent + '\n        </main>');
}

// Now let's change the styling of the forms
// from: <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
// to: <div className="absolute inset-0 z-40 bg-[#F8F9FA] dark:bg-[#0A0A0B] p-8 overflow-y-auto">
// Wait, if we use absolute, the <main> needs to be relative.
content = content.replace('<main className="flex-1 p-8 overflow-y-auto"', '<main className="flex-1 p-8 overflow-y-auto relative"');

const modalOuterRegex = /<div className="fixed inset-0 bg-black\/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">/g;
content = content.replace(modalOuterRegex, '<div className={`absolute inset-0 z-40 p-8 overflow-y-auto ${isDarkMode ? \'bg-[#0A0A0B]\' : \'bg-[#F8F9FA]\'}`}>');

// And the inner container:
// from: <div className={`w-full max-w-md rounded-2xl p-6 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} max-h-[90vh] overflow-y-auto`}>
// to: <div className={`max-w-3xl mx-auto rounded-2xl p-8 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} border ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
const modalInnerRegex = /<div className=\{`w-full max-w-(md|lg|2xl|xl) rounded-2xl p-6 \$\{isDarkMode \? 'bg-zinc-900' : 'bg-white'\} max-h-\[90vh\] overflow-y-auto`\}>/g;
content = content.replace(modalInnerRegex, '<div className={`max-w-3xl mx-auto rounded-2xl p-8 ${isDarkMode ? \'bg-zinc-900\' : \'bg-white\'} border ${isDarkMode ? \'border-zinc-800\' : \'border-zinc-200\'}`}>');

// Also handle the ones that might not have max-h-[90vh] overflow-y-auto
const modalInnerRegex2 = /<div className=\{`w-full max-w-(md|lg|2xl|xl) rounded-2xl p-6 \$\{isDarkMode \? 'bg-zinc-900' : 'bg-white'\}`\}>/g;
content = content.replace(modalInnerRegex2, '<div className={`max-w-3xl mx-auto rounded-2xl p-8 ${isDarkMode ? \'bg-zinc-900\' : \'bg-white\'} border ${isDarkMode ? \'border-zinc-800\' : \'border-zinc-200\'}`}>');

// Also handle showAddEvent which has slightly different classes
const eventModalInnerRegex = /<div className=\{`w-full max-w-2xl rounded-2xl p-6 overflow-y-auto max-h-\[90vh\] \$\{isDarkMode \? 'bg-zinc-900' : 'bg-white'\}`\}>/g;
content = content.replace(eventModalInnerRegex, '<div className={`max-w-3xl mx-auto rounded-2xl p-8 ${isDarkMode ? \'bg-zinc-900\' : \'bg-white\'} border ${isDarkMode ? \'border-zinc-800\' : \'border-zinc-200\'}`}>');

// Change the header of the form to look more like a page header
const formHeaderRegex = /<h2 className="text-xl font-bold">([^<]+)<\/h2>/g;
content = content.replace(formHeaderRegex, '<h2 className="text-2xl font-bold mb-2">$1</h2>');

// Change the close button to a "Back" button
const closeBtnRegex = /<button onClick=\{([^}]+)\}( className="[^"]+")?>\s*<X size=\{20\} \/>\s*<\/button>/g;
content = content.replace(closeBtnRegex, (match, onClick) => {
  return `<button onClick={${onClick}} className={\`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}\`}>
              <ArrowLeft size={16} /> Back
            </button>`;
});

// Write back
fs.writeFileSync(path, content);
console.log('Done');
