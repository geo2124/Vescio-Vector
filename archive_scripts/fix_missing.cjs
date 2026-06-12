const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

// Pattern for data objects 
const dataVarNames = ['data', 'baseData', 'orderData', 'eventData', 'meetingData', 'seminarData'];

for (const p of dataVarNames) {
  const regex = new RegExp(`(const\\s+${p}(?:\\s*:\\s*any)?\\s*=\\s*\\{\\s*\\n)`, 'g');
  content = content.replace(regex, `$1        customerId: userData?.customerId || 'none',\n`);
}

// Ensure setting merge: true
content = content.replace(/await setDoc\(([^,]+),\s*(data|baseData|orderData|eventData|meetingData|seminarData)\);/g, 'await setDoc($1, $2, { merge: true });');

// also replace some other setDocs if they are there like setDoc(doc(collection(db, 'academyGames')), data)
content = content.replace(/await setDoc\(([^,]+),\s*(data|baseData|orderData|eventData|meetingData|seminarData)\)\s*;/g, 'await setDoc($1, $2, { merge: true });');

fs.writeFileSync('src/components/AcademyPage.tsx', content);
console.log("Fixed missing customerId and merge flags in AcademyPage");
