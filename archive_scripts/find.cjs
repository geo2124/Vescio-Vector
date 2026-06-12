const fs = require('fs');

function find(name, dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    if (f === 'node_modules') continue;
    const path = dir + '/' + f;
    try {
      if (fs.statSync(path).isDirectory()) {
         find(name, path);
      } else {
         if (f.includes(name)) console.log(path);
      }
    } catch {}
  }
}
find('transcript.jsonl', '/');
