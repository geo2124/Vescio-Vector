const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

// The player save function currently uses `customerId: userData?.customerId`
// which can result in undefined if userData is not fully populated,
// breaking Firestore. Also it lacked `{ merge: true }`.

let startIdx = content.indexOf('const handleAddPlayer = async');
let endIdx = content.indexOf('const uploadFile = async', startIdx);
let handleAddPlayerText = content.substring(startIdx, endIdx);

let newHandleAddPlayerText = handleAddPlayerText;

newHandleAddPlayerText = newHandleAddPlayerText.replace(/customerId: userData\?\.customerId,/g, "customerId: userData?.customerId || 'none',");
newHandleAddPlayerText = newHandleAddPlayerText.replace(/transaction\.set\(playerDocRef, \{ customerId: userData\?\.customerId \|\| 'none',  \.\.\.data, accountBalance: currentBalance \}\);/g, "transaction.set(playerDocRef, { customerId: userData?.customerId || 'none', ...data, accountBalance: currentBalance }, { merge: true });");

content = content.substring(0, startIdx) + newHandleAddPlayerText + content.substring(endIdx);

fs.writeFileSync('src/components/AcademyPage.tsx', content);

console.log("Fixed handleAddPlayer");
