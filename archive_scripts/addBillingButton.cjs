const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

const target1 = `{activeTab === 'subscriptions' && (
                <button onClick={() => { setEditingSubscription(null); setIsSubscriptionModalOpen(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                  <Plus size={16} /> New Subscription
                </button>
              )}`;

const replace1 = `{activeTab === 'subscriptions' && (
                <div className="flex gap-2">
                  <button onClick={async () => {
                    let generated = 0;
                    for (const sub of visibleSubscriptions) {
                      if (sub.status !== 'active') continue;
                      
                      const cust = customers.find(c => c.id === sub.customerId);
                      if (!cust) continue;
                      
                      const today = new Date();
                      const nextBilling = sub.nextBillingDate ? new Date(sub.nextBillingDate) : null;
                      
                      if (nextBilling && today >= nextBilling) {
                        try {
                          await addDoc(collection(db, 'bamInvoices'), {
                            number: 'INV-' + Date.now().toString().slice(-6),
                            academyName: cust.academyName,
                            subscriptionId: sub.id,
                            amount: sub.price,
                            dueDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                            status: 'issued',
                            url: '',
                            createdAt: serverTimestamp(),
                            isDeleted: false
                          });
                          
                          let newNext = new Date(nextBilling);
                          if (sub.billingCycle === 'yearly') {
                            newNext.setFullYear(newNext.getFullYear() + 1);
                          } else {
                            newNext.setMonth(newNext.getMonth() + 1);
                          }
                          
                          await updateDoc(doc(db, 'bamSubscriptions', sub.id), {
                            nextBillingDate: newNext.toISOString().split('T')[0],
                            updatedAt: serverTimestamp()
                          });
                          generated++;
                        } catch (e) {
                          console.error('Failed to generate invoice for sub: ', sub.id, e);
                        }
                      }
                    }
                    if (generated > 0) {
                      toast.success(\`Generated \${generated} invoices!\`);
                    } else {
                      toast.info('No subscriptions are due for billing today.');
                    }
                  }} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                    <PlayCircle size={16} /> Run Billing
                  </button>
                  <button onClick={() => { setEditingSubscription(null); setIsSubscriptionModalOpen(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                    <Plus size={16} /> New Subscription
                  </button>
                </div>
              )}`;

content = content.replace(target1, replace1);

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
