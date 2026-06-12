const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

const conflictWarningCodeGame = `
      // Conflict Prevention Engine
      const gameDateStr = formData.get('date') as string;
      const gameTimeStr = formData.get('time') as string;
      const gameTeamId = formData.get('teamId') as string;
      
      const newStart = new Date(\`\${gameDateStr}T\${gameTimeStr}\`).getTime();
      const newEnd = newStart + (2 * 60 * 60 * 1000); // assume 2 hours for games

      let hasConflict = false;
      let conflictMsg = '';

      for (const g of games) {
        if (g.date === gameDateStr && g.id !== editingItem?.id) {
          const gStart = new Date(\`\${g.date}T\${g.time}\`).getTime();
          const gEnd = gStart + (2 * 60 * 60 * 1000);

          if (newStart < gEnd && newEnd > gStart) {
            if (g.teamId === gameTeamId) {
              const t = teams.find(t => t.id === g.teamId);
              conflictMsg = \`Team Conflict: \${t?.name} already has a game scheduled at \${g.time}.\`;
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

if (content.indexOf('// Conflict Prevention Engine Game') === -1) {
  const gTarget = "const data: any = {";
  const p = content.indexOf(gTarget);
  // I need to ensure it's in handleAddGame
  const handleAddGamePos = content.indexOf('const handleAddGame =');
  const targetPos = content.indexOf(gTarget, handleAddGamePos);
  
  if (targetPos > -1) {
    content = content.slice(0, targetPos) + conflictWarningCodeGame + '\n      ' + content.slice(targetPos);
    fs.writeFileSync('src/components/AcademyPage.tsx', content);
    console.log("Injected conflict prevention into handleAddGame");
  }
}
