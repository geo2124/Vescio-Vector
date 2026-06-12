const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

// I will look for the specific sequence that marks the start of the block to delete
const blockStart = "              {merchTab === 'catalog' && (\n                <div className=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-2\">";
const blockEnd = "              )}";

// The block ends at the 4672nd line roughly, I need to match the specific closing structure
// Let's refine the search
const startPattern = '              {merchTab === \'catalog\' && (';
const startIdx = content.indexOf(startPattern);

// The block looks to be lines 4588 to 4672
// I will just use string manipulation to find it
if (startIdx !== -1) {
    const endIdx = content.indexOf('              )}', startIdx + 1000); 
    // This is risky if I get the wrong closing bracket, let me be safer.

    // Let's find the closing brace of the *inner* map.
    // The inner map returns a div with key={item.id}.
    // Actually, I can just find the end of the div that map returns.
    
    // Easier: Just replace the whole chunk precisely.
    const originalBlock = content.substring(startIdx, content.indexOf('              )}', startIdx) + 16);
    
    // Now verify the block is the one I intended to delete (it starts with the catalog rendering grid)
    if (originalBlock.includes('grid grid-cols-1 sm:grid-cols-2')) {
        content = content.replace(originalBlock, '');
        fs.writeFileSync('src/components/AcademyPage.tsx', content, 'utf8');
        console.log("Deleted redundant block successfully!");
    } else {
        console.log("Block not found or did not match expected structure.");
    }
} else {
    console.log("Could not find start index.");
}
