const fs = require('fs');

const path = './src/components/AcademyPage.tsx';
let content = fs.readFileSync(path, 'utf8');

// 1. Add editingItem state
if (!content.includes('const [editingItem')) {
  content = content.replace(
    'const [showAddCoach, setShowAddCoach] = useState(false);',
    'const [editingItem, setEditingItem] = useState<any>(null);\n  const [showAddCoach, setShowAddCoach] = useState(false);'
  );
}

// 2. Modify handleAdd functions to support updateDoc
const handleAddRegex = /const handleAdd(\w+) = async \(e: React\.FormEvent<HTMLFormElement>\) => \{([\s\S]*?)try \{([\s\S]*?)await addDoc\(collection\(db, '([^']+)'\), (\{[\s\S]*?\})\);([\s\S]*?)\} catch \(error\) \{ console\.error\("Error adding [^"]+", error\); \}\n  \};/g;

content = content.replace(handleAddRegex, (match, entity, beforeTry, insideTryBeforeAdd, collectionName, dataObj, afterAdd) => {
  // We need to extract the data object and use it for both add and update
  const updateLogic = `
    try {
      const data = ${dataObj};
      if (editingItem) {
        await updateDoc(doc(db, '${collectionName}', editingItem.id), data);
      } else {
        await addDoc(collection(db, '${collectionName}'), data);
      }
      setEditingItem(null);${afterAdd}
    } catch (error) { console.error("Error saving ${entity.toLowerCase()}", error); }
  };`;
  
  return `const handleAdd${entity} = async (e: React.FormEvent<HTMLFormElement>) => {${beforeTry}${updateLogic}`;
});

// 3. Add Edit buttons to the lists
// This is trickier because the lists are rendered differently.
// Let's find the delete buttons and add an edit button before them.
const deleteBtnRegex = /<button onClick=\{\(\) => deleteDocHandler\('([^']+)', ([^.]+)\.id\)\} className="text-red-500 p-1 hover:bg-red-500\/10 rounded">\s*<Trash2 size=\{16\} \/>\s*<\/button>/g;

content = content.replace(deleteBtnRegex, (match, collectionName, itemVar) => {
  // Determine which modal to show based on collectionName
  let modalSetter = '';
  if (collectionName === 'academyBranches') modalSetter = 'setShowAddBranch(true)';
  else if (collectionName === 'academyCoaches') modalSetter = 'setShowAddCoach(true)';
  else if (collectionName === 'academyTeams') modalSetter = 'setShowAddTeam(true)';
  else if (collectionName === 'academyPlayers') modalSetter = 'setShowAddPlayer(true)';
  else if (collectionName === 'academyClasses') modalSetter = 'setShowAddClass(true)';
  else if (collectionName === 'academyPayments') modalSetter = 'setShowAddPayment(true)';
  else if (collectionName === 'academyMerchandise') modalSetter = 'setShowAddMerch(true)';
  else if (collectionName === 'academyOrders') modalSetter = 'setShowAddOrder(true)';
  else if (collectionName === 'academySuppliers') modalSetter = 'setShowAddSupplier(true)';
  else if (collectionName === 'academyStaff') modalSetter = 'setShowAddStaff(true)';
  else if (collectionName === 'academyEvents') modalSetter = 'setShowAddEvent(true)';
  else if (collectionName === 'academyGames') modalSetter = 'setShowAddGame(true)';
  
  if (modalSetter) {
    return `<button onClick={() => { setEditingItem(${itemVar}); ${modalSetter}; }} className="text-blue-500 p-1 hover:bg-blue-500/10 rounded mr-2">
                          <Edit2 size={16} />
                        </button>
                        ${match}`;
  }
  return match;
});

// 4. Update the "Add" buttons to clear editingItem
const addBtnRegex = /<button onClick=\{\(\) => setShowAdd(\w+)\(true\)\} className="[^"]+">\s*<Plus size=\{16\} \/> Add \w+\s*<\/button>/g;
content = content.replace(addBtnRegex, (match) => {
  return match.replace('setShowAdd', 'setEditingItem(null); setShowAdd');
});

// 5. Update form inputs to use defaultValue={editingItem?.fieldName}
// This is very complex to do with regex reliably.
// Let's just do a basic replacement for standard inputs.
const inputRegex = /<input([^>]+)name="([^"]+)"([^>]*)>/g;
content = content.replace(inputRegex, (match, before, name, after) => {
  if (match.includes('defaultValue') || match.includes('type="file"') || match.includes('type="radio"') || match.includes('type="checkbox"')) return match;
  return `<input${before}name="${name}" defaultValue={editingItem?.${name}}${after}>`;
});

const selectRegex = /<select([^>]+)name="([^"]+)"([^>]*)>/g;
content = content.replace(selectRegex, (match, before, name, after) => {
  if (match.includes('defaultValue')) return match;
  return `<select${before}name="${name}" defaultValue={editingItem?.${name}}${after}>`;
});

const textareaRegex = /<textarea([^>]+)name="([^"]+)"([^>]*)>/g;
content = content.replace(textareaRegex, (match, before, name, after) => {
  if (match.includes('defaultValue')) return match;
  return `<textarea${before}name="${name}" defaultValue={editingItem?.${name}}${after}>`;
});

// Add updateDoc to imports
if (!content.includes('updateDoc')) {
  content = content.replace('addDoc,', 'addDoc, updateDoc,');
}

fs.writeFileSync(path, content);
console.log('Done');
