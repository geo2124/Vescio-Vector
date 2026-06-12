const fs = require('fs');

let file = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

const coachCreationCode = `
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

      // Optional: Create First Coach
      if (data.admin.createFirstCoach) {
        const coachRef = doc(collection(db, 'academyCoaches'));
        batch.set(coachRef, {
          name: 'Head Coach (Placeholder)',
          email: '',
          phone: '',
          role: 'Head Coach',
          teams: [],
          salary: { type: 'monthly', rate: 0 },
          createdAt: new Date().toISOString(),
          uid: currentUser.uid
        });
      }
`;

file = file.replace(
  /\/\/ Save Teams[\s\S]*?uid: currentUser.uid\n\s*\}\);\n\s*\}\n\s*\}/,
  coachCreationCode
);

fs.writeFileSync('src/components/AcademyPage.tsx', file, 'utf8');
