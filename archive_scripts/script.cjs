const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

// We want to keep the data filtering ones, which are like:
// if (userData?.role === 'branch_manager') return ...
// We only want to replace the JSX conditional rendering ones:
// {userData?.role === 'admin' && (
// {['admin', 'branch_manager'].includes(userData?.role || '') && (

// Wait, we need to keep the ones for "Load Demo Data" and "Remove Demo Data" which are around line 1569.
// Let's just replace all of them, and then manually fix the Demo Data one if needed.
// Actually, the user said "whatever he sees is in his power to read/write/edit".
// The Demo Data button is in the Header. The header is always visible.
// If we make it visible to everyone, anyone can load/remove demo data.
// Let's keep the demo data button admin only.
// I'll just replace the ones that are inside the tabs.

content = content.replace(/\{userData\?\.role === 'admin' && \(/g, '{true && (');
content = content.replace(/\{\[.*?\]\.includes\(userData\?\.role \|\| ''\) && \(/g, '{true && (');

fs.writeFileSync('src/components/AcademyPage.tsx', content);
console.log('Done');
