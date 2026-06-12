const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

const targetStr = `  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const inv = {
      number: form.invoiceNumber.value,
      academyName: form.academyName.value,
      amount: parseFloat(form.amount.value),
      dueDate: form.dueDate.value,
      status: form.status.value,
      url: form.url.value
    };
    if (editingInvoice) {
      await updateDoc(doc(db, 'bamInvoices', editingInvoice.id), inv);
      await logAudit('INVOICE_UPDATED', 'invoice', editingInvoice.id, 'Updated invoice');
    } else {
      const invRef = await addDoc(collection(db, 'bamInvoices'), { ...inv, createdAt: serverTimestamp(), isDeleted: false });
      await logAudit('INVOICE_CREATED', 'invoice', invRef.id, 'Created invoice');
    }
    setIsInvoiceModalOpen(false);
  };`;

const replaceStr = `  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const inv = {
      number: form.invoiceNumber.value,
      academyName: form.academyName.value,
      subscriptionId: form.subscriptionId.value || null,
      amount: parseFloat(form.amount.value),
      dueDate: form.dueDate.value,
      status: form.status.value,
      url: form.url.value
    };
    if (editingInvoice) {
      await updateDoc(doc(db, 'bamInvoices', editingInvoice.id), inv);
      await logAudit('INVOICE_UPDATED', 'invoice', editingInvoice.id, 'Updated invoice');
    } else {
      const invRef = await addDoc(collection(db, 'bamInvoices'), { ...inv, createdAt: serverTimestamp(), isDeleted: false });
      await logAudit('INVOICE_CREATED', 'invoice', invRef.id, 'Created invoice');
    }
    setIsInvoiceModalOpen(false);
  };`;

content = content.replace(targetStr, replaceStr);

const targetForm = `                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1">Invoice Number</label>
                    <input name="invoiceNumber" defaultValue={editingInvoice?.number || ''} required className="w-full p-3 bg-zinc-50 border rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1">Academy Name</label>
                    <input name="academyName" defaultValue={editingInvoice?.academyName || ''} required className="w-full p-3 bg-zinc-50 border rounded-xl" />
                  </div>`;

const replaceForm = `                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-1">Invoice Number</label>
                    <input name="invoiceNumber" defaultValue={editingInvoice?.number || ''} required className="w-full p-3 bg-zinc-50 border rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">Academy Name</label>
                      <input name="academyName" defaultValue={editingInvoice?.academyName || ''} required className="w-full p-3 bg-zinc-50 border rounded-xl" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-zinc-700 mb-1">Subscription (Optional)</label>
                      <select name="subscriptionId" defaultValue={editingInvoice?.subscriptionId || ''} className="w-full p-3 bg-zinc-50 border rounded-xl">
                        <option value="">None / Manual</option>
                        {subscriptions.map(s => {
                           const c = customers.find(x => x.id === s.customerId);
                           return <option key={s.id} value={s.id}>{c?.academyName || 'Unknown'} - {s.billingCycle}</option>;
                        })}
                      </select>
                    </div>
                  </div>`;

content = content.replace(targetForm, replaceForm);

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
