const fs = require('fs');

let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf-8');

// 1. Add showAddAlert state
if (!content.includes('const [showAddAlert, setShowAddAlert]')) {
  content = content.replace(
    /const \[showNotifications, setShowNotifications\] = useState\(false\);/,
    "const [showNotifications, setShowNotifications] = useState(false);\n  const [showAddAlert, setShowAddAlert] = useState(false);\n  const [alertForm, setAlertForm] = useState({ title: '', message: '', type: 'info' });"
  );
}

// 2. Add handleSendAlert function
if (!content.includes('const handleSendAlert =')) {
  const insertIndex = content.indexOf('const handleAddClass');
  const alertFunc = `
  const handleSendAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userData?.customerId) return;
    try {
      await addDoc(collection(db, 'academyNotifications'), {
        customerId: userData.customerId,
        title: alertForm.title,
        message: alertForm.message,
        type: alertForm.type,
        date: new Date().toISOString(),
        read: false,
        uid: currentUser.uid
      });
      toast.success('Alert broadcasted successfully');
      setShowAddAlert(false);
      setAlertForm({ title: '', message: '', type: 'info' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'academyNotifications');
      toast.error('Failed to send alert');
    }
  };

`;
  content = content.slice(0, insertIndex) + alertFunc + content.slice(insertIndex);
}

// 3. Add "New Alert" button to notification dropdown
if (!content.includes('setShowAddAlert(true)')) {
  content = content.replace(
    /<h3 className="font-bold text-sm">Notifications<\/h3>/,
    `<div className="flex items-center gap-2">
      <h3 className="font-bold text-sm">Notifications</h3>
      {(userData?.role === 'admin' || userData?.role === 'academy_admin' || userData?.role === 'technical_director') && (
        <button onClick={() => { setShowNotifications(false); setShowAddAlert(true); }} className="p-1 rounded-lg bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors">
          <Plus size={14} />
        </button>
      )}
    </div>`
  );
}

// 4. Add the Alert Modal
if (!content.includes('Send Push Alert')) {
  const modalHTML = `
      {showAddAlert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={\`\${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'} border p-6 rounded-3xl max-w-sm w-full shadow-2xl\`}
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                  <Bell size={24} />
                </div>
                <h2 className="text-xl font-bold tracking-tight">Send Push Alert</h2>
                <p className="text-sm text-zinc-500 mt-1">Broadcast an instant notification</p>
              </div>
              <button type="button" onClick={() => setShowAddAlert(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSendAlert} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Alert Type</label>
                <select value={alertForm.type} onChange={(e) => setAlertForm({...alertForm, type: e.target.value})} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}\`}>
                  <option value="info">General Info</option>
                  <option value="urgent">Urgent / Rained Out</option>
                  <option value="billing">Billing / Due</option>
                  <option value="system">System Notification</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Title</label>
                <input required value={alertForm.title} onChange={(e) => setAlertForm({...alertForm, title: e.target.value})} placeholder="E.g. Training Canceled" className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}\`} />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Message</label>
                <textarea required value={alertForm.message} onChange={(e) => setAlertForm({...alertForm, message: e.target.value})} placeholder="Provide details..." rows={3} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}\`} />
              </div>
              
              <button type="submit" className="w-full py-3 px-4 rounded-xl text-white font-bold transition-all relative overflow-hidden group" style={{ backgroundColor: activeButtonColor }}>
                <span className="relative z-10 flex items-center justify-center gap-2">Broadcast Alert</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
`;
  const insertPoint = content.lastIndexOf('</AnimatePresence>');
  content = content.slice(0, insertPoint) + modalHTML + content.slice(insertPoint);
}

fs.writeFileSync('src/components/AcademyPage.tsx', content);
