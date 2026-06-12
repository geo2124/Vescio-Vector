const fs = require('fs');

function find(dir) {
  try {
     const files = fs.readdirSync(dir);
     for (const f of files) {
       if (f === 'node_modules' || f.startsWith('sys') || f.startsWith('proc')) continue;
       const path = dir + '/' + f;
       try {
         if (fs.statSync(path).isDirectory()) {
            find(path);
         } else {
            if (f.includes('transcript.jsonl')) console.log(path);
         }
       } catch {}
     }
  } catch {}
}
find('/workspace');
find('/root');
find('/tmp');
find('/.gemini');
