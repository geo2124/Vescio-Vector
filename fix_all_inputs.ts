import fs from 'fs';
import path from 'path';

function walk(dir: string, fileList: string[] = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const stat = fs.statSync(path.join(dir, file));
    if (stat.isDirectory()) {
      if (file !== 'ui' && file !== 'archive_scripts') {
        walk(path.join(dir, file), fileList);
      }
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      fileList.push(path.join(dir, file));
    }
  }
  return fileList;
}

const files = walk('src/components');

for (const filePath of files) {
  let content = fs.readFileSync(filePath, 'utf-8');
  let originalContent = content;

  content = content.replace(/isDarkMode \? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200'");
  content = content.replace(/isDarkMode \? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200'");

  content = content.replace(/isDarkMode \? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-50 border-zinc-200'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200'");
  content = content.replace(/isDarkMode \? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200'");

  // also cases where it was single:
  content = content.replace(/isDarkMode \? 'bg-zinc-950 border-zinc-800'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white'");
  content = content.replace(/isDarkMode \? 'bg-zinc-900 border-zinc-800'/g, "isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white'");

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Updated ${filePath}`);
  }
}
