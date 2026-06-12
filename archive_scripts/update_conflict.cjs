const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

const conflictWarningCode = `
      // Conflict Prevention Engine
      const startDateStr = formData.get('date') as string;
      const startTimeStr = formData.get('startTime') as string;
      const endTimeStr = formData.get('endTime') as string;
      
      const newStart = new Date(\`\${startDateStr}T\${startTimeStr}\`).getTime();
      const newEnd = new Date(\`\${startDateStr}T\${endTimeStr}\`).getTime();

      let hasConflict = false;
      let conflictMsg = '';

      for (const c of classes) {
        if (c.date === startDateStr && c.id !== editingItem?.id) {
          const cStart = new Date(\`\${c.date}T\${c.startTime}\`).getTime();
          const cEnd = new Date(\`\${c.date}T\${c.endTime}\`).getTime();

          if (newStart < cEnd && newEnd > cStart) {
            // Overlap detected!
            if (c.branchId === trainingBranchId) {
              const b = branches.find(b => b.id === c.branchId);
              conflictMsg = \`Facility Conflict: \${b?.name} is already booked for another class from \${c.startTime} to \${c.endTime}.\`;
              hasConflict = true;
              break;
            }
            if (c.teamId === trainingTeamId) {
              const t = teams.find(t => t.id === c.teamId);
              conflictMsg = \`Team Conflict: \${t?.name} already has a class from \${c.startTime} to \${c.endTime}.\`;
              hasConflict = true;
              break;
            }
            const overlappingCoaches = c.coachIds?.filter(id => coachIds.includes(id));
            if (overlappingCoaches && overlappingCoaches.length > 0) {
              const conflictCoach = staff.find(s => s.id === overlappingCoaches[0]);
              conflictMsg = \`Coach Conflict: Coach \${conflictCoach?.firstName} \${conflictCoach?.lastName} is already booked from \${c.startTime} to \${c.endTime}.\`;
              hasConflict = true;
              break;
            }
          }
        }
      }

      if (hasConflict) {
        toast.error(conflictMsg + ' Please resolve the conflict before proceeding.');
        return;
      }
`;

if (!content.includes('// Conflict Prevention Engine')) {
  // Inject before const baseData = ...
  const classTarget = "const baseData = {";
  const p = content.indexOf(classTarget);
  content = content.slice(0, p) + conflictWarningCode + '\n      ' + content.slice(p);
  fs.writeFileSync('src/components/AcademyPage.tsx', content);
  console.log("Injected conflict prevention into handleAddClass");
} else {
  console.log("Already has Conflict Prevention Engine in handleAddClass");
}
