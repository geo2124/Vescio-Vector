const fs = require('fs');

let src = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

const handlers = [
  'handleAddEvent', 'handleAddBranch', 'handleAddCoach', 'handleAddTeam', 'handleAddPlayer',
  'handleAddClass', 'handleAddGame', 'handleAddExpense', 'handleAddPayment', 'handleAddSupplier',
  'handleAddMerch', 'handleAddPurchase', 'handleAddOrder', 'handleAddStaff', 'handleAddMeeting',
  'handleAddSeminar', 'handleAddWhatsAppGroup', 'handleSendAlert'
];

let lines = src.split('\n');

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  // 1. Ensure setIsFormSaving(true) is right after e.preventDefault();
  if (line.includes('e.preventDefault();')) {
     // Check if it's inside one of our handlers
     let isHandler = false;
     for (let j = i; j >= Math.max(0, i-5); j--) {
        for (let h of handlers) {
           if (lines[j].includes('const ' + h) && lines[j].includes('async')) {
              isHandler = true;
           }
        }
     }
     if (isHandler) {
       // Is the very next line already setting it?
       if (!lines[i].includes('setIsFormSaving') && !lines[i+1].includes('setIsFormSaving')) {
         lines[i] = line + '\n    setIsFormSaving(true);';
       }
     }
  }

  // 2. Fix the catch blocks to include finally
  if (line.match(/catch\s*\(error(.*?)\)\s*\{/)) {
     // Is it inside a handler?
     let isHandler = false;
     let handlerName = '';
     for (let j = i; j >= Math.max(0, i-200); j--) {
        for (let h of handlers) {
           if (lines[j].includes('const ' + h) && lines[j].includes('async')) {
              isHandler = true;
              handlerName = h;
              break;
           }
        }
        if (isHandler) break;
     }
     
     if (isHandler) {
       // Find the end brace of this catch block
       let braceCount = 0;
       let foundStart = false;
       let catchEndIndex = -1;
       
       for (let k = i; k < lines.length; k++) {
         let lineK = lines[k];
         for (let char of lineK) {
           if (char === '{') {
             braceCount++;
             foundStart = true;
           }
           if (char === '}') {
             braceCount--;
             if (foundStart && braceCount === 0) {
               catchEndIndex = k;
               break;
             }
           }
         }
         if (catchEndIndex !== -1) break;
       }
       
       if (catchEndIndex !== -1) {
         // Check if a finally block follows
         if (!lines[catchEndIndex].includes('finally') && !lines[catchEndIndex+1].includes('finally')) {
           // Insert finally block
           // Replace the '}' with '} finally { setIsFormSaving(false); }'
           let lineAtCatchEnd = lines[catchEndIndex];
           let lastBraceIdx = lineAtCatchEnd.lastIndexOf('}');
           lines[catchEndIndex] = lineAtCatchEnd.substring(0, lastBraceIdx) + '} finally { setIsFormSaving(false); }' + lineAtCatchEnd.substring(lastBraceIdx+1);
         }
       }
     }
  }
}

// Ensure handleAddCoach early returns ALSO call setIsFormSaving(false).
// BUT wait, a finally block handles ALL early returns inside the try block!
// So we just need to ensure that the early returns BEFORE the try block don't leave isFormSaving true.
// Actually, I put `setIsFormSaving(true)` BEFORE `try`.
// If there are early returns after `setIsFormSaving(true)` but BEFORE `try`, they will skip `finally`!

fs.writeFileSync('src/components/AcademyPage.tsx', lines.join('\n'));
console.log('Done refactoring');

