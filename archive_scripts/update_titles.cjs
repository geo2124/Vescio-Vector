const fs = require('fs');
const path = './src/components/AcademyPage.tsx';
let content = fs.readFileSync(path, 'utf8');

const h2Regex = /<h2 className="text-xl font-bold">Add (\w+)<\/h2>/g;
content = content.replace(h2Regex, '<h2 className="text-xl font-bold">{editingItem ? \'Edit\' : \'Add\'} $1</h2>');

const btnRegex = />Add (\w+)<\/button>/g;
content = content.replace(btnRegex, '>{editingItem ? \'Update\' : \'Add\'} $1</button>');

fs.writeFileSync(path, content);
console.log('Done');
