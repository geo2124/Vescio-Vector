import * as fs from 'fs';

let content = fs.readFileSync('firestore.rules', 'utf8');

content = content.replace(
  /match \/academySettings\/\{settingId\} \{\s*allow read: if isOwner\(settingId\) \|\| isAcademyMember\(\);\s*allow write: if isOwner\(settingId\) \|\| isAdmin\(\);\s*\}/,
  `match /academySettings/{settingId} {
      allow read: if true;
      allow write: if isOwner(settingId) || isAdmin();
    }`
);

fs.writeFileSync('firestore.rules', content, 'utf8');
