const fs = require('fs');

let file = fs.readFileSync('src/components/LoginPage.tsx', 'utf8');

if (!file.includes('useState<any>(null)')) {
  file = file.replace(
    /import \{ useFirebase \} from '\.\.\/contexts\/FirebaseContext';/,
    `import { useFirebase } from '../contexts/FirebaseContext';\nimport { collection, query, limit, getDocs } from 'firebase/firestore';\nimport { db } from '../firebase';\nimport { useEffect } from 'react';`
  );

  file = file.replace(
    /const \[isSubmitting, setIsSubmitting\] = useState\(false\);/,
    `const [isSubmitting, setIsSubmitting] = useState(false);\n  const [branding, setBranding] = useState<any>(null);\n  const [appearance, setAppearance] = useState<any>(null);\n\n  useEffect(() => {\n    getDocs(query(collection(db, 'academySettings'), limit(1))).then(snap => {\n      if (!snap.empty) {\n        const data = snap.docs[0].data();\n        setBranding(data.branding);\n        setAppearance(data.appearance);\n      }\n    }).catch(console.error);\n  }, []);`
  );

  file = file.replace(
    /className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-600\/20"/,
    `className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-600/20 overflow-hidden" style={appearance?.primaryColorLight ? { backgroundColor: appearance.primaryColorLight, boxShadow: \`0 20px 25px -5px \${appearance.primaryColorLight}40\` } : {}}`
  );

  file = file.replace(
    /<ShieldCheck className="text-white" size=\{32\} \/>/,
    `{branding?.lightLogo || branding?.darkLogo ? (
              <img src={branding?.lightLogo || branding?.darkLogo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <ShieldCheck className="text-white" size={40} />
            )}`
  );

  file = file.replace(
    /<h2 className="mt-6 text-center text-3xl font-extrabold text-zinc-900 tracking-tight">\n\s*Academy Manager\n\s*<\/h2>/,
    `<h2 className="mt-6 text-center text-3xl font-extrabold text-zinc-900 tracking-tight">
          {branding?.loginTitle || branding?.title || "Academy Manager"}
        </h2>`
  );

  file = file.replace(
    /<p className="mt-2 text-center text-sm text-zinc-600">\n\s*Sign in to access your dashboard\n\s*<\/p>/,
    `<p className="mt-2 text-center text-sm text-zinc-600">
          {branding?.loginSubtitle || "Sign in to access your dashboard"}
        </p>`
  );

  file = file.replace(
    /className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"/,
    `className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 transition-all hover:brightness-110 active:scale-95" style={{ backgroundColor: appearance?.primaryColorLight || '#2563eb' }}`
  );

  fs.writeFileSync('src/components/LoginPage.tsx', file, 'utf8');
}
