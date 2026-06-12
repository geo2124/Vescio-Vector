const fs = require('fs');

const path = './src/components/AcademyPage.tsx';
let content = fs.readFileSync(path, 'utf8');

const lines = content.split('\n');

let duplicateStart = -1;
for (let i = 1; i < lines.length; i++) {
  if (lines[i].trim().startsWith('import React, { useState, useEffect, useRef } from \'react\';')) {
    duplicateStart = i;
    break;
  }
}

console.log('Duplicate Start:', duplicateStart);

if (duplicateStart !== -1) {
  let newLines = lines.slice(0, duplicateStart);
  
  let lastFormsStart = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].includes('{showAddEvent && (')) {
      lastFormsStart = i;
      break;
    }
  }
  
  console.log('Last Forms Start:', lastFormsStart);
  
  if (lastFormsStart !== -1) {
    const formsLines = lines.slice(lastFormsStart);
    
    let mainEndIndex = -1;
    for (let i = newLines.length - 1; i >= 0; i--) {
      if (newLines[i].includes('</main>')) {
        mainEndIndex = i;
        break;
      }
    }
    
    console.log('Main End Index:', mainEndIndex);
    
    if (mainEndIndex !== -1) {
      const cleanLines = newLines.slice(0, mainEndIndex + 1);
      cleanLines.push(...formsLines);
      
      fs.writeFileSync(path, cleanLines.join('\n'));
      console.log('File fixed!');
    }
  }
}
