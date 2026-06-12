const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

const target1 = `{activeTab === 'packages' && (
                <button onClick={() => { setEditingPackage(null); setIsPackageModalOpen(true); }} className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                  <Plus size={16} /> Create Package
                </button>
              )}`;

const target2 = `             {activeTab === 'packages' && (
               <div className="grid md:grid-cols-2 gap-4">`;

const replace1 = `{activeTab === 'subscriptions' && (
                <button onClick={() => { setEditingSubscription(null); setIsSubscriptionModalOpen(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                  <Plus size={16} /> New Subscription
                </button>
              )}
              {activeTab === 'packages' && (
                <button onClick={() => { setEditingPackage(null); setIsPackageModalOpen(true); }} className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                  <Plus size={16} /> Create Package
                </button>
              )}`;

const replace2 = `             {activeTab === 'subscriptions' && (
               <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                 <table className="w-full text-left text-sm">
                   <thead className="bg-zinc-50 border-b">
                     <tr>
                       <th className="p-4 font-bold text-zinc-500">Academy</th>
                       <th className="p-4 font-bold text-zinc-500">Package</th>
                       <th className="p-4 font-bold text-zinc-500">Cycle</th>
                       <th className="p-4 font-bold text-zinc-500">Price</th>
                       <th className="p-4 font-bold text-zinc-500">Next Billing</th>
                       <th className="p-4 font-bold text-zinc-500">Status</th>
                       <th className="p-4 font-bold text-zinc-500">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y">
                     {visibleSubscriptions.length === 0 ? (
                       <tr><td colSpan={7} className="p-8 text-center text-zinc-500">No subscriptions found.</td></tr>
                     ) : (
                       visibleSubscriptions.map(sub => {
                         const cust = customers.find(c => c.id === sub.customerId);
                         const pkg = packages.find(p => p.id === sub.packageId);
                         return (
                           <tr key={sub.id} className="hover:bg-zinc-50">
                             <td className="p-4 font-medium">{cust?.academyName || 'Unknown'}</td>
                             <td className="p-4 text-zinc-500">{pkg?.name || 'Unknown'}</td>
                             <td className="p-4 capitalize">{sub.billingCycle}</td>
                             <td className="p-4 font-bold">\${sub.price}</td>
                             <td className="p-4 text-xs font-mono">{sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : 'N/A'}</td>
                             <td className="p-4">
                               <span className={\`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase \${sub.status === 'active' ? 'bg-emerald-100 text-emerald-700' : sub.status === 'trial' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}\`}>
                                 {sub.status}
                               </span>
                             </td>
                             <td className="p-4 flex items-center gap-2">
                               <button onClick={() => { setEditingSubscription(sub); setIsSubscriptionModalOpen(true); }} className="p-2 border rounded-lg hover:bg-zinc-100 text-zinc-600">
                                 <Edit2 size={16} />
                               </button>
                               {sub.status === 'active' && (
                                <button onClick={async () => await updateDoc(doc(db, 'bamSubscriptions', sub.id), { status: 'paused', updatedAt: serverTimestamp() })} className="p-2 border rounded-lg hover:bg-orange-100 text-orange-600" title="Pause">
                                  <PauseCircle size={16} />
                                </button>
                               )}
                               {(sub.status === 'paused' || sub.status === 'trial') && (
                                <button onClick={async () => await updateDoc(doc(db, 'bamSubscriptions', sub.id), { status: 'active', updatedAt: serverTimestamp() })} className="p-2 border rounded-lg hover:bg-emerald-100 text-emerald-600" title="Activate">
                                  <PlayCircle size={16} />
                                </button>
                               )}
                               {sub.isDeleted ? (
                                <button onClick={() => handleRestoreGeneric('bamSubscriptions', sub.id)} className="p-2 border border-green-200 rounded-lg hover:bg-green-100 text-green-600" title="Restore">
                                  <Archive size={16} />
                                </button>
                              ) : (
                                <button onClick={async () => await updateDoc(doc(db, 'bamSubscriptions', sub.id), { isDeleted: true, deletedAt: serverTimestamp(), deletedBy: userData?.uid || 'unknown' })} className="p-2 border border-red-200 rounded-lg hover:bg-red-100 text-red-600" title="Soft Delete">
                                  <Trash2 size={16} />
                                </button>
                              )}
                             </td>
                           </tr>
                         );
                       })
                     )}
                   </tbody>
                 </table>
               </div>
             )}

             {activeTab === 'packages' && (
               <div className="grid md:grid-cols-2 gap-4">`;

content = content.replace(target1, replace1);
content = content.replace(target2, replace2);

content = content.replace("const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);", "const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);\n  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);\n  const [editingSubscription, setEditingSubscription] = useState<any>(null);");

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
