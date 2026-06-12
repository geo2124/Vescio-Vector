const fs = require('fs');
const path = require('path');

function findFile(dir, filename) {
  try {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      if (file === 'node_modules' || file === '.git') continue;
      const fullPath = path.join(dir, file);
      try {
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          const res = findFile(fullPath, filename);
          if (res) return res;
        } else if (file === filename) {
          return fullPath;
        }
      } catch (e) {}
    }
  } catch (e) {}
  return null;
}

console.log(findFile('/', 'transcript.jsonl'));
