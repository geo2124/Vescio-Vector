const fs = require('fs');

const path = './src/components/AcademyPage.tsx';
const content = fs.readFileSync(path, 'utf8');
const lines = content.split('\n');

// The original file starts at line 4046 (index 4045)
// Wait, let's find it dynamically
let originalStart = -1;
for (let i = lines.length - 1; i >= 0; i--) {
  if (lines[i].trim().startsWith('import React, { useState, useEffect, useRef } from \'react\';')) {
    originalStart = i;
    break;
  }
}

if (originalStart !== -1) {
  const originalLines = lines.slice(originalStart);
  
  // Now find </main> in originalLines
  let mainEndIndex = -1;
  for (let i = 0; i < originalLines.length; i++) {
    if (originalLines[i].includes('</main>')) {
      mainEndIndex = i;
      break;
    }
  }
  
  // Now find the forms start
  let formsStart = -1;
  for (let i = mainEndIndex; i < originalLines.length; i++) {
    if (originalLines[i].includes('{showAddEvent && (')) {
      formsStart = i;
      break;
    }
  }
  
  // Now find the forms end (before showDeleteConfirm)
  let formsEnd = -1;
  for (let i = formsStart; i < originalLines.length; i++) {
    if (originalLines[i].includes('{showDeleteConfirm && (')) {
      formsEnd = i - 1; // The empty line before it
      break;
    }
  }
  
  if (mainEndIndex !== -1 && formsStart !== -1 && formsEnd !== -1) {
    const formsContent = originalLines.slice(formsStart, formsEnd);
    
    // Remove forms from their current position
    originalLines.splice(formsStart, formsEnd - formsStart);
    
    // Find </main> again since indices changed
    mainEndIndex = originalLines.findIndex(line => line.includes('</main>'));
    
    // Insert forms before </main>
    originalLines.splice(mainEndIndex, 0, ...formsContent);
    
    // Write back
    fs.writeFileSync(path, originalLines.join('\n'));
    console.log('Successfully restored and fixed AcademyPage.tsx!');
  } else {
    console.log('Could not find all markers:', { mainEndIndex, formsStart, formsEnd });
  }
} else {
  console.log('Could not find original start');
}
