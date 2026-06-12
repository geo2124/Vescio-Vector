const fs = require('fs');

let file = fs.readFileSync('src/components/CoachPortal.tsx', 'utf8');

if (!file.includes('const [branding, setBranding] = useState<any>(null);')) {
  file = file.replace(
    /const \[coachDetails, setCoachDetails\] = useState<any>\(null\);/,
    `const [coachDetails, setCoachDetails] = useState<any>(null);\n  const [branding, setBranding] = useState<any>(null);\n  const [appearance, setAppearance] = useState<any>(null);`
  );

  file = file.replace(
    /useEffect\(\(\) => \{\n    if \(!isAuthReady \|\| !userData\?.uid\) return;/,
    `useEffect(() => {
    // Load branding
    getDocs(query(collection(db, 'academySettings'), limit(1))).then(snap => {
      if (!snap.empty) {
        setBranding(snap.docs[0].data().branding);
        setAppearance(snap.docs[0].data().appearance);
      }
    }).catch(console.error);
    
    if (!isAuthReady || !userData?.uid) return;`
  );

  file = file.replace(
    /import \{ collection, query, onSnapshot, addDoc, updateDoc, doc, where, deleteDoc, getDoc \} from 'firebase\/firestore';/,
    `import { collection, query, onSnapshot, addDoc, updateDoc, doc, where, deleteDoc, getDoc, limit, getDocs } from 'firebase/firestore';`
  );

  // Apply to sidebar/header
  file = file.replace(
    /<h1 className="text-xl font-bold">Coach Portal<\/h1>/,
    `<h1 className="text-xl font-bold">{branding?.coachPortalTitle || 'Coach Portal'}</h1>
            <p className="text-xs text-blue-100 hidden sm:block">{branding?.coachPortalSubtitle || 'Manage your team and sessions'}</p>`
  );

  file = file.replace(
    /<div className="w-10 h-10 bg-white\/20 rounded-full flex items-center justify-center">/,
    `<div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center overflow-hidden">
                {branding?.lightLogo || branding?.darkLogo ? (
                   <img src={branding?.lightLogo || branding?.darkLogo} alt="Logo" className="w-full h-full object-cover" />
                ) : `
  );
  
  file = file.replace(
    / <User className="text-white" size=\{20\} \/>\n              <\/div>/,
    ` <User className="text-white" size={20} />\n                )}\n              </div>`
  );

  file = file.replace(
    /className="bg-blue-600 text-white p-4 uppercase shadow-md sticky top-0 z-50"/,
    `className="text-white p-4 uppercase shadow-md sticky top-0 z-50 transition-colors" style={{ backgroundColor: appearance?.primaryColorLight || '#2563eb' }}`
  );

  fs.writeFileSync('src/components/CoachPortal.tsx', file, 'utf8');
}
