const fs = require('fs');

let ap = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');
ap = ap.replace(/await setDoc\(doc\(collection\(db, 'academyGames'\)\), data\);/g, "await setDoc(doc(collection(db, 'academyGames')), data, { merge: true });");
ap = ap.replace(/await setDoc\(notifRef, \{/g, "await setDoc(notifRef, {");
fs.writeFileSync('src/components/AcademyPage.tsx', ap);

let pf = fs.readFileSync('src/components/technical/PracticalFile.tsx', 'utf-8');
pf = pf.replace(/await setDoc\(formDoc, \{/g, "await setDoc(formDoc, {");
pf = pf.replace(/uid: currentUser.uid\n\s*\}\);/g, "uid: currentUser.uid\n      }, { merge: true });");
fs.writeFileSync('src/components/technical/PracticalFile.tsx', pf);

console.log("Fixed missing merge: true on edge case setDocs");
