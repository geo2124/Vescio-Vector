const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

let startIdx = content.indexOf('const handleAddPlayer = async');
let endIdx = content.indexOf('const uploadFile = async', startIdx);
let handleAddPlayerText = content.substring(startIdx, endIdx);

let newHandleAddPlayerText = handleAddPlayerText.replace(
  'try {',
  'try {\n      console.log("Saving player with data", Object.fromEntries(formData));'
);

newHandleAddPlayerText = newHandleAddPlayerText.replace(
  'console.error("Error saving player", error);',
  'console.error("Error saving player - full details:", error, JSON.stringify(error));'
);

content = content.substring(0, startIdx) + newHandleAddPlayerText + content.substring(endIdx);
fs.writeFileSync('src/components/AcademyPage.tsx', content);

console.log("Added logs to player save");
