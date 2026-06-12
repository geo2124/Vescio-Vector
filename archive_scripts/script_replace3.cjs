const fs = require('fs');
const path = 'src/components/AcademyPage.tsx';
let src = fs.readFileSync(path, 'utf8');

function rep(handler, html) {
  const startTag = '<form onSubmit={' + handler + '}';
  const startIdx = src.indexOf(startTag);
  if (startIdx !== -1) {
    const endIdx = src.indexOf('</form>', startIdx);
    if (endIdx !== -1) {
      src = src.substring(0, startIdx) + html.trim() + src.substring(endIdx + 7);
      console.log('Replaced ' + handler);
    }
  }
}

rep('handleAddClass', `
<form onSubmit={handleAddClass} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Start Time</label>
      <input type="time" name="startTime" defaultValue={editingItem?.startTime} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">End Time</label>
      <input type="time" name="endTime" defaultValue={editingItem?.endTime} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2 md:col-span-2 lg:col-span-3">
      <label className="text-sm font-medium">Field / Court</label>
      <input name="fieldId" defaultValue={editingItem?.fieldId} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddClass(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Class</button>
  </div>
</form>
`);

rep('handleAddGame', `
<form onSubmit={handleAddGame} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="" disabled>Select Team</option>
        {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Opponent Team</label>
      <input name="opponentTeam" defaultValue={editingItem?.opponentTeam} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Location / Field</label>
      <input name="location" defaultValue={editingItem?.location} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Time</label>
      <input type="time" name="time" defaultValue={editingItem?.time} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Game Type</label>
      <select name="gameType" defaultValue={editingItem?.gameType || "friendly"} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="friendly">Friendly</option>
        <option value="league">League Game</option>
        <option value="tournament">Tournament (Knockout)</option>
        <option value="qualifier">Qualifier</option>
      </select>
    </div>
    <div className="space-y-2 md:col-span-2 lg:col-span-3">
      <label className="text-sm font-medium">Tournament Name (Optional)</label>
      <input name="tournamentName" defaultValue={editingItem?.tournamentName} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddGame(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Game</button>
  </div>
</form>
`);

rep('handleAddPayment', `
<form onSubmit={handleAddPayment} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Payment Type</label>
      <select name="type" defaultValue={editingItem?.type || "monthly"} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="monthly">Monthly Subscription</option>
        <option value="walk-in">Walk-in Payment</option>
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Amount ({currency})</label>
      <input name="amount" type="number" step="0.01" defaultValue={editingItem?.amount || selectedPlayerForPayment?.monthlyFeeAmount} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input name="date" type="date" defaultValue={editingItem?.date || new Date().toISOString().split("T")[0]} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Status</label>
      <select name="status" defaultValue={editingItem?.status || "paid"} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="paid">Paid</option>
        <option value="pending">Pending</option>
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Months to Pay</label>
      <input name="monthsToPay" type="number" defaultValue="1" min="1" className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Sessions Included</label>
      <input name="sessionsIncluded" type="number" defaultValue={editingItem?.sessionsIncluded || ""} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setSelectedPlayerForPayment(null); setShowAddPayment(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Payment</button>
  </div>
</form>
`);

rep('handleAddEvent', `
<form onSubmit={handleAddEvent} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Event Title</label>
      <input name="title" defaultValue={editingItem?.title} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Location</label>
      <input name="location" defaultValue={editingItem?.location} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">WhatsApp Link (Optional)</label>
      <input name="whatsappLink" type="url" defaultValue={editingItem?.whatsappLink} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Start Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">End Date (Optional)</label>
      <input type="date" name="endDate" defaultValue={editingItem?.endDate} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Time</label>
      <input type="time" name="time" defaultValue={editingItem?.time} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Fees ({currency})</label>
      <input name="fees" type="number" step="0.01" defaultValue={editingItem?.fees} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Discount / Offers</label>
      <input name="discountRange" defaultValue={editingItem?.discountRange} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2 md:col-span-2 lg:col-span-3">
      <label className="text-sm font-medium">Description</label>
      <textarea name="description" rows={3} defaultValue={editingItem?.description} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddEvent(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Event</button>
  </div>
</form>
`);

fs.writeFileSync(path, src);
