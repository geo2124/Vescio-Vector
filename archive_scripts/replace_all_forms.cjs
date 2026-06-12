const fs = require('fs');

const path = 'src/components/AcademyPage.tsx';
let src = fs.readFileSync(path, 'utf8');

const replacements = {
  'handleAddPlayer': `
<form onSubmit={handleAddPlayer} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date of Birth</label>
      <input type="date" name="dob" defaultValue={editingItem?.dob} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Age Category</label>
      <input name="ageCategory" defaultValue={editingItem?.ageCategory} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="" disabled>Select Team</option>
        {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Branch</label>
      <select name="branchId" defaultValue={editingItem?.branchId || ""} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="" disabled>Select Branch</option>
        {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Height (cm)</label>
      <input name="height" defaultValue={editingItem?.height} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Weight (kg)</label>
      <input name="weight" defaultValue={editingItem?.weight} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Primary Phone</label>
      <input name="primaryPhone" defaultValue={editingItem?.primaryPhone} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Secondary Phone</label>
      <input name="secondaryPhone" defaultValue={editingItem?.secondaryPhone} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">School</label>
      <input name="school" defaultValue={editingItem?.school} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>
  <div className="space-y-2">
    <label className="text-sm font-medium">Address</label>
    <input name="address" defaultValue={editingItem?.address} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
  </div>
  <div className={\`flex gap-6 items-center p-4 rounded-xl border \${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}\`}>
    <label className="flex items-center gap-3 cursor-pointer">
      <input type="checkbox" name="monthlyFeeEnabled" defaultChecked={editingItem?.monthlyFeeEnabled ?? true} className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
      <span className="text-sm font-medium">Enable Monthly Fee</span>
    </label>
    <div className="flex items-center gap-3 flex-1 max-w-xs">
      <label className="text-sm font-medium whitespace-nowrap">Fee Amount: {currency}</label>
      <input type="number" step="0.01" name="monthlyFeeAmount" defaultValue={editingItem?.monthlyFeeAmount ?? 0} className={\`w-full p-2 rounded-lg border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddPlayer(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Player</button>
  </div>
</form>
`,
  'handleAddCoach': `
<form onSubmit={handleAddCoach} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Phone</label>
      <input name="phone" defaultValue={editingItem?.phone} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Role</label>
      <select name="role" defaultValue={editingItem?.role || "Head Coach"} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="Head Coach">Head Coach</option>
        <option value="Assistant Coach">Assistant Coach</option>
        <option value="Fitness Coach">Fitness Coach</option>
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Fee Per Session ({currency})</label>
      <input type="number" step="0.01" name="feePerSession" defaultValue={editingItem?.feePerSession} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Level</label>
      <input name="level" defaultValue={editingItem?.level} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Experience (Years)</label>
      <input name="experience" defaultValue={editingItem?.experience} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">CV File (PDF/Doc)</label>
      <input type="file" name="cvFile" className={\`w-full p-2 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2 lg:col-span-2">
      <label className="text-sm font-medium">ID/Passport Files</label>
      <input type="file" name="idFiles" multiple className={\`w-full p-2 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>

  <div className={\`p-4 rounded-xl border \${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}\`}>
    <label className="flex items-center gap-3 cursor-pointer mb-4">
      <input type="checkbox" checked={coachPortalAccess} onChange={e => setCoachPortalAccess(e.target.checked)} className="w-5 h-5 rounded" />
      <span className="font-semibold">Enable Coach Portal Access</span>
    </label>
    {coachPortalAccess && (
      <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="authMethod" checked={coachAuthMethod === 'username'} onChange={() => setCoachAuthMethod('username')} />
            Username/Password
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="authMethod" checked={coachAuthMethod === 'gmail'} onChange={() => setCoachAuthMethod('gmail')} />
            Gmail Sign-in
          </label>
        </div>
        {coachAuthMethod === 'username' ? (
          <div className="grid grid-cols-2 gap-4">
            <input name="portalUsername" placeholder="Username" className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
            <input name="portalPassword" type="password" placeholder="Password (min 6 chars)" className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
          </div>
        ) : (
          <input name="portalGmail" placeholder="Gmail Address" className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
        )}
      </div>
    )}
  </div>

  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddCoach(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Coach</button>
  </div>
</form>
`,
  'handleAddTeam': `
<form onSubmit={handleAddTeam} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team Name</label>
      <input name="name" defaultValue={editingItem?.name} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Age Category</label>
      <input name="ageCategory" defaultValue={editingItem?.ageCategory} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Head Coach</label>
      <select name="headCoachId" defaultValue={editingItem?.headCoachId || ""} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="" disabled>Select Head Coach</option>
        {coaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Assistant Coach (Optional)</label>
      <select name="assistantCoachId" defaultValue={editingItem?.assistantCoachId || ""} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="">None</option>
        {coaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Manager (Optional)</label>
      <select name="managerId" defaultValue={editingItem?.managerId || ""} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="">None</option>
        {staff.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
      </select>
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddTeam(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Team</button>
  </div>
</form>
`,
  'handleAddBranch': `
<form onSubmit={handleAddBranch} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Branch Name</label>
      <input name="name" defaultValue={editingItem?.name} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">City</label>
      <input name="city" defaultValue={editingItem?.city} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Contact Person</label>
      <input name="contactPerson" defaultValue={editingItem?.contactPerson} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Phone</label>
      <input name="phone" defaultValue={editingItem?.phone} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2 md:col-span-2">
      <label className="text-sm font-medium">Full Address</label>
      <input name="address" defaultValue={editingItem?.address} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddBranch(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Branch</button>
  </div>
</form>
`,
  'handleAddStaff': `
<form onSubmit={handleAddStaff} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date of Birth</label>
      <input type="date" name="dob" defaultValue={editingItem?.dob} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Role</label>
      <input name="role" defaultValue={editingItem?.role} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Phone</label>
      <input name="phone" defaultValue={editingItem?.phone} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`} />
    </div>
    <div className="space-y-2 lg:col-span-3">
      <label className="text-sm font-medium">Branch Assignment</label>
      <select name="branchId" defaultValue={editingItem?.branchId || ""} className={\`w-full p-3 rounded-xl border \${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-200'}\`}>
        <option value="">All Branches / Main Office</option>
        {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddStaff(false); }} className={\`px-6 py-3 rounded-xl font-medium \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}\`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Staff</button>
  </div>
</form>
`
};

for (const [handler, newForm] of Object.entries(replacements)) {
  const startTag = '<form onSubmit={' + handler + '}';
  const startIdx = src.indexOf(startTag);
  if (startIdx !== -1) {
    const endIdx = src.indexOf('</form>', startIdx);
    if (endIdx !== -1) {
      src = src.substring(0, startIdx) + newForm.trim() + src.substring(endIdx + 7);
      console.log('Replaced ' + handler);
    }
  }
}

// Make sure modal containers are wide enough for the grid layouts and forms to prevent scrolling
const modalOuterRegex = /w-full max-w-2xl rounded-xl/g;
src = src.replace(modalOuterRegex, 'w-full max-w-4xl rounded-xl');

// Remove strict max-h to allow slightly more fluid modals
const maxHRegex = /flex flex-col max-h-\[90vh\]/g;
src = src.replace(maxHRegex, 'flex flex-col max-h-[92vh]');

fs.writeFileSync(path, src);
console.log('Saved.');
