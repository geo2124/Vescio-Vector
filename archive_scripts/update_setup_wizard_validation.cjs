const fs = require('fs');

let file = fs.readFileSync('src/components/SetupWizard.tsx', 'utf8');

const replacementLogic = `  const isNextDisabled = () => {
    if (step === 1) return !wizardData.identity.title || !wizardData.identity.shortName;
    if (step === 2) return !wizardData.structure.branches[0].name || !wizardData.structure.teams[0].name;
    if (step === 6) return !wizardData.admin.confirmInfo;
    return false;
  };`;

file = file.replace(
  /const isNextDisabled = \(\) => \{\n\s*if \(step === 1\) return !wizardData\.identity\.title \|\| !wizardData\.identity\.shortName;\n\s*return false;\n\s*};\n/,
  replacementLogic + '\n'
);

fs.writeFileSync('src/components/SetupWizard.tsx', file, 'utf8');
