const fs = require('fs');

let file = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

if (!file.includes('const batch = writeBatch(db);')) {
  // We need to make sure we import writeBatch
  if (!file.includes('writeBatch')) {
    file = file.replace(
      /import \{ collection, query, onSnapshot, addDoc, updateDoc, doc, where, deleteDoc, getDoc \} from 'firebase\/firestore';/,
      `import { collection, query, onSnapshot, addDoc, updateDoc, doc, where, deleteDoc, getDoc, writeBatch } from 'firebase/firestore';`
    );
  }

  const replacementCode = `// Setup Wizard Logic
  const handleSetupComplete = async (data: any) => {
    try {
      if (!currentUser) return;
      const batch = writeBatch(db);

      // Save Settings
      const settingsRef = doc(db, 'academySettings', currentUser.uid);
      batch.set(settingsRef, {
        isSetupComplete: true,
        features: {
           merchandise: data.features.merchandise,
           events: data.features.events,
           reports: data.features.reports,
           payroll: data.features.payroll,
           communications: true
        },
        financial: {
           paymentGracePeriod: data.financial.paymentGracePeriod,
           lockoutPeriod: data.financial.lockoutPeriod,
           defaultMonthlyFee: data.financial.defaultMonthlyFee
        },
        branding: {
           title: data.identity.title,
           shortName: data.identity.shortName,
           lightLogo: data.identity.logo,
           darkLogo: data.identity.logo,
           loginTitle: \`Welcome to \${data.identity.title}\`,
           coachPortalTitle: \`\${data.identity.shortName} Coach Hub\`
        },
        appearance: {
           primaryColorLight: data.branding.primaryColor,
           primaryColorDark: data.branding.primaryColor,
           accentColorLight: data.branding.accentColor,
           accentColorDark: data.branding.accentColor,
           sidebarStyle: 'solid',
           cardRadius: 'standard',
           density: 'standard',
           defaultMode: data.branding.defaultMode
        }
      }, { merge: true });

      // Save Branches
      let firstBranchId = '';
      for (let i = 0; i < data.structure.branches.length; i++) {
        const b = data.structure.branches[i];
        if (b.name) {
          const branchRef = doc(collection(db, 'academyBranches'));
          if (i === 0) firstBranchId = branchRef.id;
          batch.set(branchRef, {
            name: b.name,
            address: b.city,
            phone: '',
            createdAt: new Date().toISOString(),
            uid: currentUser.uid
          });
        }
      }

      // Save Teams
      for (const t of data.structure.teams) {
        if (t.name) {
          const teamRef = doc(collection(db, 'academyTeams'));
          batch.set(teamRef, {
            name: t.name,
            teamType: t.ageCategory,
            branchId: firstBranchId, // Link to the first branch
            color: data.branding.primaryColor,
            createdAt: new Date().toISOString(),
            uid: currentUser.uid
          });
        }
      }

      await batch.commit();
      
      // Update local state and skip refresh
      setIsSetupComplete(true);
      toast.success('Academy setup complete!');
    } catch (error) {
      console.error('Error during setup completion:', error);
      toast.error('Failed to save setup data');
    }
  };`;

  file = file.replace(
    /if \(isSetupComplete === false && userData\?.role === 'admin'\) \{[\s\S]*?return \([\s\S]*?<SetupWizard[\s\S]*?onComplete=\{\(data\) => \{[^}]*\}\}[\s\S]*?\/>[\s\S]*?\);[\s\S]*?\}/,
    `${replacementCode}\n\n  if (isSetupComplete === false && userData?.role === 'admin') {
    return (
      <SetupWizard 
        isDarkMode={isDarkMode} 
        onComplete={handleSetupComplete} 
      />
    );
  }`
  );

  fs.writeFileSync('src/components/AcademyPage.tsx', file, 'utf8');
}
