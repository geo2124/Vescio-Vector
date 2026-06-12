const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

const target1 = `        {isPackageModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">`;

const replace1 = `        {isSubscriptionModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-xl bg-white rounded-3xl shadow-xl flex flex-col overflow-hidden max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingSubscription ? 'Edit Subscription' : 'New Subscription'}</h2>
                <button onClick={() => setIsSubscriptionModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const sub: any = {
                  customerId: (form.elements.namedItem('customerId') as HTMLSelectElement).value,
                  packageId: (form.elements.namedItem('packageId') as HTMLSelectElement).value,
                  billingCycle: (form.elements.namedItem('billingCycle') as HTMLSelectElement).value,
                  startDate: (form.elements.namedItem('startDate') as HTMLInputElement).value,
                  nextBillingDate: (form.elements.namedItem('nextBillingDate') as HTMLInputElement).value,
                  endDate: (form.elements.namedItem('endDate') as HTMLInputElement).value || null,
                  status: (form.elements.namedItem('status') as HTMLSelectElement).value,
                  price: parseFloat((form.elements.namedItem('price') as HTMLInputElement).value) || 0,
                  currency: 'USD',
                  autoRenew: (form.elements.namedItem('autoRenew') as HTMLInputElement).checked,
                  trial: (form.elements.namedItem('trial') as HTMLInputElement).checked,
                  isDeleted: false
                };
                
                if (editingSubscription) {
                  await updateDoc(doc(db, 'bamSubscriptions', editingSubscription.id), { ...sub, updatedAt: serverTimestamp() });
                } else {
                  await addDoc(collection(db, 'bamSubscriptions'), { ...sub, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
                }
                setIsSubscriptionModalOpen(false);
              }} className="p-6 overflow-y-auto flex-1">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1">Customer (Academy)</label>
                    <select name="customerId" defaultValue={editingSubscription?.customerId || ''} required className="w-full p-3 bg-zinc-50 border rounded-xl">
                      <option value="">Select Customer...</option>
                      {customers.map(c => <option key={c.id} value={c.id}>{c.academyName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1">Package</label>
                    <select name="packageId" defaultValue={editingSubscription?.packageId || ''} required className="w-full p-3 bg-zinc-50 border rounded-xl">
                      <option value="">Select Package...</option>
                      {packages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">Price</label>
                      <input name="price" type="number" step="0.01" defaultValue={editingSubscription?.price || ''} required className="w-full p-3 bg-zinc-50 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">Billing Cycle</label>
                      <select name="billingCycle" defaultValue={editingSubscription?.billingCycle || 'monthly'} className="w-full p-3 bg-zinc-50 border rounded-xl">
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">Start Date</label>
                      <input name="startDate" type="date" defaultValue={editingSubscription?.startDate || new Date().toISOString().split('T')[0]} required className="w-full p-3 bg-zinc-50 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">Next Billing Date</label>
                      <input name="nextBillingDate" type="date" defaultValue={editingSubscription?.nextBillingDate || new Date().toISOString().split('T')[0]} required className="w-full p-3 bg-zinc-50 border rounded-xl" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">End Date (Optional)</label>
                      <input name="endDate" type="date" defaultValue={editingSubscription?.endDate || ''} className="w-full p-3 bg-zinc-50 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">Status</label>
                      <select name="status" defaultValue={editingSubscription?.status || 'active'} className="w-full p-3 bg-zinc-50 border rounded-xl">
                        <option value="active">Active</option>
                        <option value="trial">Trial</option>
                        <option value="paused">Paused</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="expired">Expired</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-sm font-bold">
                      <input type="checkbox" name="autoRenew" defaultChecked={editingSubscription ? editingSubscription.autoRenew : true} className="rounded" />
                      Auto-Renew
                    </label>
                    <label className="flex items-center gap-2 text-sm font-bold">
                      <input type="checkbox" name="trial" defaultChecked={editingSubscription ? editingSubscription.trial : false} className="rounded" />
                      Is Trial
                    </label>
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t flex justify-end gap-3">
                  <button type="button" onClick={() => setIsSubscriptionModalOpen(false)} className="px-6 py-3 font-bold text-zinc-500 hover:bg-zinc-100 rounded-xl">Cancel</button>
                  <button type="submit" className="px-6 py-3 font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700">Save</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {isPackageModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">`;

content = content.replace(target1, replace1);

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
