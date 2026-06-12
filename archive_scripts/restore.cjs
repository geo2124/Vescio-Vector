const { execSync } = require('child_process');
try {
  execSync('git checkout -- src/components/AcademyPage.tsx');
  console.log('Restored');
} catch (e) {
  console.error(e.message);
}
