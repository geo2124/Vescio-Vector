const fs = require('fs');

let content = fs.readFileSync('src/components/technical/SharedFolder.tsx', 'utf-8');

// fix youtubeData
content = content.replace(/const youtubeData = \{/g, "const youtubeData = {\n      customerId: userData?.customerId || 'none',");

// fix handleAddFolder `addDoc`
content = content.replace(/await addDoc\(collection\(db, 'technicalFiles'\), \{/g, "await addDoc(collection(db, 'technicalFiles'), {\n          customerId: userData?.customerId || 'none',");

fs.writeFileSync('src/components/technical/SharedFolder.tsx', content);

console.log("Fixed SharedFolder.tsx");
