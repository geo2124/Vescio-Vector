import fs from 'fs';
fs.cpSync('src', 'src_backup_pre_ui', {recursive: true});
console.log('Backup created successfully!');
