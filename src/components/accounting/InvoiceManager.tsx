import React, { useState, useEffect, useMemo } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';
import { Plus, Edit2, Trash2, FileText, Download, Share2, Mail, X, CheckCircle2, Search } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useFirebase } from '../../contexts/FirebaseContext';

export interface Invoice {
  id?: string;
  customerId: string;
  invoiceNumber: string;
  documentType?: 'invoice' | 'receipt';
  type: 'expense' | 'payroll' | 'general' | 'member_payment' | 'merchandise';
  date: string;
  recipientName: string;
  amount: number;
  notes: string;
  status: 'draft' | 'paid' | 'sent';
  items?: { description: string; amount: number }[];
  relatedDoc?: { id: string; collection: string } | null;
}

interface InvoiceManagerProps {
  isDarkMode: boolean;
  activeButtonColor: string;
  onClose?: () => void;
  prefilledInvoice?: Partial<Invoice> | null;
  onClearPrefilled?: () => void;
  academyMetadata?: any;
}

export const InvoiceManager: React.FC<InvoiceManagerProps> = ({ isDarkMode, activeButtonColor, prefilledInvoice, onClearPrefilled, academyMetadata }) => {
  const { userData } = useFirebase();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'payroll' | 'general' | 'member_payment'>('all');
  
  // Form State
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [documentType, setDocumentType] = useState<'invoice' | 'receipt'>('invoice');
  const [type, setType] = useState<'expense' | 'payroll' | 'general' | 'member_payment' | 'merchandise'>('general');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'draft' | 'paid' | 'sent'>('paid');
  const [items, setItems] = useState<{ description: string; amount: number }[]>([{ description: '', amount: 0 }]);
  const [relatedDoc, setRelatedDoc] = useState<{ id: string; collection: string } | null>(null);

  useEffect(() => {
    if (prefilledInvoice) {
      setEditingInvoice(null);
      setDocumentType(prefilledInvoice.documentType || 'invoice');
      setInvoiceNumber(prefilledInvoice.invoiceNumber || `${prefilledInvoice.documentType === 'receipt' ? 'REC' : 'INV'}-${Date.now().toString().slice(-6)}`);
      setType(prefilledInvoice.type || 'general');
      setDate(prefilledInvoice.date || new Date().toISOString().split('T')[0]);
      setRecipientName(prefilledInvoice.recipientName || '');
      setAmount(String(prefilledInvoice.amount || ''));
      setNotes(prefilledInvoice.notes || '');
      setStatus(prefilledInvoice.status || 'paid');
      setItems(prefilledInvoice.items?.length ? prefilledInvoice.items : [{ description: '', amount: 0 }]);
      setRelatedDoc(prefilledInvoice.relatedDoc || null);
      setShowModal(true);
      if (onClearPrefilled) onClearPrefilled();
    }
  }, [prefilledInvoice, onClearPrefilled]);

  useEffect(() => {
    if (!userData?.customerId) return;
    const q = query(collection(db, 'academyInvoices'), where('customerId', '==', userData.customerId));
    const unsub = onSnapshot(q, (snap) => {
      setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice)));
    });
    return () => unsub();
  }, [userData?.customerId]);

  const handleOpenModal = (inv?: Invoice) => {
    if (inv) {
      setEditingInvoice(inv);
      setDocumentType(inv.documentType || 'invoice');
      setInvoiceNumber(inv.invoiceNumber);
      setType(inv.type);
      setDate(inv.date);
      setRecipientName(inv.recipientName);
      setAmount(String(inv.amount));
      setNotes(inv.notes || '');
      setStatus(inv.status);
      setItems(inv.items?.length ? inv.items : [{ description: '', amount: 0 }]);
      setRelatedDoc(inv.relatedDoc || null);
    } else {
      setEditingInvoice(null);
      setDocumentType('invoice');
      setInvoiceNumber(`INV-${Date.now().toString().slice(-6)}`);
      setType('general');
      setDate(new Date().toISOString().split('T')[0]);
      setRecipientName('');
      setAmount('');
      setNotes('');
      setStatus('paid');
      setItems([{ description: '', amount: 0 }]);
      setRelatedDoc(null);
    }
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData?.customerId) return;
    
    const parsedAmount = parseFloat(amount) || items.reduce((sum, item) => sum + Number(item.amount), 0);
    const data = {
      customerId: userData.customerId,
      invoiceNumber,
      documentType,
      type,
      date,
      recipientName,
      amount: parsedAmount,
      notes,
      status,
      items: items.filter(i => i.description.trim()),
      relatedDoc
    };

    try {
      if (editingInvoice?.id) {
        await updateDoc(doc(db, 'academyInvoices', editingInvoice.id), data);
        toast.success("Invoice updated");
      } else {
        const newDocRef = await addDoc(collection(db, 'academyInvoices'), { ...data, createdAt: serverTimestamp() });
        if (relatedDoc) {
           await updateDoc(doc(db, relatedDoc.collection, relatedDoc.id), { invoiceId: newDocRef.id });
        }
        toast.success("Invoice created");
      }
      setShowModal(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save invoice");
    }
  };

  const handleDelete = async (id: string, inv: Invoice, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Delete this invoice?")) {
      try {
        await deleteDoc(doc(db, 'academyInvoices', id));
        if (inv.relatedDoc) {
           await updateDoc(doc(db, inv.relatedDoc.collection, inv.relatedDoc.id), { invoiceId: null });
        }
        toast.success("Invoice deleted");
      } catch (err) {
        toast.error("Failed to delete");
      }
    }
  };

  const generatePDF = async (inv: Invoice) => {
    const el = document.getElementById(`invoice-preview-${inv.id}`);
    if (el) {
      const toastId = toast.loading("Generating PDF...");
      try {
        const canvas = await html2canvas(el, { scale: 2 });
        const imgData = canvas.toDataURL('image/jpeg', 1.0);
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const fullHeight = (canvas.height * pdfWidth) / canvas.width;
        
        let heightLeft = fullHeight;
        let position = 0;

        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, fullHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - fullHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, fullHeight);
          heightLeft -= pageHeight;
        }

        pdf.save(`${inv.invoiceNumber}_${inv.recipientName}.pdf`);
        toast.dismiss(toastId);
        toast.success("PDF Downloaded");
      } catch (e) {
        toast.dismiss(toastId);
        toast.error("Failed to generate PDF");
      }
    }
  };

  const shareWhatsApp = (inv: Invoice) => {
    const docName = inv.documentType === 'receipt' ? 'Receipt' : 'Invoice';
    const text = `${docName} ${inv.invoiceNumber}\nDate: ${inv.date}\nAmount: $${inv.amount}\nTo: ${inv.recipientName}\nStatus: ${inv.status.toUpperCase()}\n\nPlease check your email for the detailed PDF. Thank you!`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareEmail = (inv: Invoice) => {
    const docName = inv.documentType === 'receipt' ? 'Receipt' : 'Invoice';
    const subject = `${docName} ${inv.invoiceNumber} from Academy`;
    const body = `Hello ${inv.recipientName},\n\nPlease find attached details for ${docName} ${inv.invoiceNumber}.\nAmount: $${inv.amount}\nDate: ${inv.date}\n\nThank you!`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const [filterDocumentType, setFilterDocumentType] = useState<'all' | 'invoice' | 'receipt'>('all');

  const filteredInvoices = useMemo(() => invoices.filter(i => {
    const matchesSearch = i.invoiceNumber.toLowerCase().includes(search.toLowerCase()) || 
                          i.recipientName.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || i.type === filterType;
    const matchesDoc = filterDocumentType === 'all' || (i.documentType || 'invoice') === filterDocumentType;
    return matchesSearch && matchesType && matchesDoc;
  }), [invoices, search, filterType, filterDocumentType]);

  const renderInvoiceContent = (invData: Partial<Invoice>, docId: string, additionalClasses: string = '') => {
    const meta = academyMetadata || {};
    return (
      <div id={docId} className={`bg-white text-black p-10 ${additionalClasses}`}>
         <div className="flex justify-between items-start border-b pb-6 mb-6 gap-8 text-black">
           <div>
             {meta.logoUrl && <img src={meta.logoUrl} alt="Logo" className="h-16 mb-4 object-contain" />}
             <h1 className="text-4xl font-black text-black uppercase tracking-tight">{invData.documentType === 'receipt' ? 'RECEIPT' : 'INVOICE'}</h1>
             <p className="text-zinc-500 mt-2 text-lg">#{invData.invoiceNumber}</p>
           </div>
           <div className="text-right">
             <h2 className="font-bold text-2xl">{meta.academyName || 'Academy Name'}</h2>
             <p className="text-zinc-500">{meta.address || 'Address not set'}</p>
             <p className="text-zinc-500">{meta.contactEmail || 'contact@example.com'}</p>
             <p className="text-zinc-500">{meta.contactPhone || ''}</p>
             
             <div className="mt-8">
                <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold mb-1">Bill To</p>
                <h2 className="font-bold text-xl">{invData.recipientName || 'Client Name'}</h2>
                <p className="text-zinc-500 text-lg">Date: {invData.date}</p>
             </div>
           </div>
         </div>
         <div className="text-black mb-8 p-4 bg-zinc-50 rounded-lg">
            <p className="font-bold uppercase tracking-widest text-zinc-500 text-sm mb-2">Description</p>
            <p className="text-xl">{invData.notes || `${invData.type?.toUpperCase() || ''} PAYMENT`}</p>
         </div>
         {invData.items && invData.items.length > 0 && invData.items[0].description && (
           <table className="w-full text-left mb-8 text-black border-collapse">
             <thead>
               <tr className="border-b bg-zinc-50">
                 <th className="py-4 px-2 font-bold uppercase text-zinc-500 text-sm">Item</th>
                 <th className="py-4 px-2 font-bold uppercase text-zinc-500 text-sm text-right">Amount</th>
               </tr>
             </thead>
             <tbody>
               {invData.items.map((item: any, i: number) => (
                 <tr key={i} className="border-b">
                   <td className="py-4 px-2 text-lg">{item.description}</td>
                   <td className="py-4 px-2 text-right text-lg">${Number(item.amount).toFixed(2)}</td>
                 </tr>
               ))}
             </tbody>
           </table>
         )}
         <div className="flex justify-end text-black">
           <div className="w-64 text-right">
             <p className="text-zinc-500 uppercase tracking-widest font-bold mb-2">Total Amount</p>
             <p className="text-5xl font-light">${Number(invData.amount || 0).toFixed(2)}</p>
             <p className="text-emerald-500 font-bold uppercase mt-4 text-xl tracking-widest">{invData.status || 'draft'}</p>
           </div>
         </div>
         
         <div className="mt-12 pt-8 border-t text-center text-zinc-400 text-sm">
           <p>{meta.invoiceFooter || meta.footerText || 'Thank you for your business!'}</p>
         </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold">Invoices & Receipts</h2>
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-medium">Manage financial documents</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input 
              type="text" 
              placeholder="Search..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-xl text-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
            />
          </div>
          <select 
            value={filterDocumentType} 
            onChange={e => setFilterDocumentType(e.target.value as any)}
            className={`px-4 py-2 rounded-xl text-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
          >
            <option value="all">All Docs</option>
            <option value="invoice">Invoices</option>
            <option value="receipt">Receipts</option>
          </select>
          <select 
            value={filterType} 
            onChange={e => setFilterType(e.target.value as any)}
            className={`px-4 py-2 rounded-xl text-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses</option>
            <option value="payroll">Payroll</option>
            <option value="general">General</option>
            <option value="member_payment">Member Payment</option>
            <option value="merchandise">Merchandise</option>
          </select>
          <button 
            onClick={() => handleOpenModal()} 
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all shadow-md"
            style={{ backgroundColor: activeButtonColor }}
          >
            <Plus size={16} /> Create
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInvoices.map(inv => (
          <div key={inv.id} className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-950/50 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm relative group transition-all hover:shadow-md`}>
             <div className="flex justify-between items-start mb-4">
                <div>
                   <h3 className="font-bold text-lg">{inv.invoiceNumber}</h3>
                   <div className="flex gap-2 items-center mt-1">
                     <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold ${inv.documentType === 'receipt' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                       {inv.documentType || 'invoice'}
                     </span>
                     <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-600' : inv.status === 'sent' ? 'bg-blue-100 text-blue-600' : 'bg-zinc-100 text-zinc-600'}`}>
                       {inv.status}
                     </span>
                   </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenModal(inv)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-blue-500 transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={(e) => handleDelete(inv.id!, inv, e)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
             </div>
             
             <div className="space-y-1 mb-6">
               <p className="text-sm"><span className="text-zinc-500">To:</span> {inv.recipientName}</p>
               <p className="text-sm"><span className="text-zinc-500">Date:</span> {inv.date}</p>
               <p className="text-sm"><span className="text-zinc-500">Type:</span> <span className="capitalize">{inv.type}</span></p>
               <p className="text-xl font-light mt-2">${Number(inv.amount).toFixed(2)}</p>
             </div>

             <div className="flex flex-wrap gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-800/50">
               <button onClick={() => generatePDF(inv)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg transition-colors">
                 <Download size={12} /> PDF
               </button>
               <button onClick={() => shareWhatsApp(inv)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] rounded-lg transition-colors">
                 <Share2 size={12} /> WhatsApp
               </button>
               <button onClick={() => shareEmail(inv)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-100 hover:bg-blue-200 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg transition-colors">
                 <Mail size={12} /> Email
               </button>
             </div>

             {/* Hidden Invoice Preview for PDF Generation */}
             <div className="absolute -left-[9999px] top-0">
               {renderInvoiceContent(inv, `invoice-preview-${inv.id}`, 'w-[800px]')}
             </div>
          </div>
        ))}
        {filteredInvoices.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed rounded-3xl border-zinc-200 dark:border-zinc-800">
            <FileText size={48} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-4" />
            <h3 className="text-xl font-bold text-zinc-400">No Invoices Found</h3>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} border w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]`}>
            <div className={`p-6 border-b flex justify-between items-center ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
              <h2 className="text-xl font-bold tracking-tight">{editingInvoice ? 'Edit Invoice' : 'Create Invoice'}</h2>
              <button type="button" onClick={() => setShowModal(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex flex-1 overflow-hidden">
              <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6 md:border-r border-zinc-200 dark:border-zinc-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Document Type</label>
                  <select value={documentType} onChange={e => setDocumentType(e.target.value as any)} className={`w-full p-3 text-sm rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                    <option value="invoice">Invoice</option>
                    <option value="receipt">Receipt</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Document Number</label>
                  <input type="text" required value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} className={`w-full p-3 text-sm rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Date</label>
                  <input type="date" required value={date} onChange={e => setDate(e.target.value)} className={`w-full p-3 text-sm rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Category</label>
                  <select value={type} onChange={e => setType(e.target.value as any)} className={`w-full p-3 text-sm rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                    <option value="general">General</option>
                    <option value="expense">Expense</option>
                    <option value="payroll">Payroll</option>
                    <option value="member_payment">Member Payment</option>
                    <option value="merchandise">Merchandise</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Status</label>
                  <select value={status} onChange={e => setStatus(e.target.value as any)} className={`w-full p-3 text-sm rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Recipient Name (Coach/Supplier)</label>
                <input type="text" required value={recipientName} onChange={e => setRecipientName(e.target.value)} className={`w-full p-3 text-sm rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} placeholder="e.g. John Doe, Adidas Inc" />
              </div>

              <div>
                 <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 block">Line Items (Optional)</label>
                    <button type="button" onClick={() => setItems([...items, { description: '', amount: 0 }])} className="text-xs text-blue-500 font-bold flex items-center gap-1 hover:underline">
                      <Plus size={14}/> Add Item
                    </button>
                 </div>
                 <div className="space-y-3">
                   {items.map((item, idx) => (
                     <div key={idx} className="flex gap-2 items-center">
                        <input type="text" value={item.description} onChange={e => { const newI = [...items]; newI[idx].description = e.target.value; setItems(newI); }} className={`flex-1 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} placeholder="Description" />
                        <input type="number" step="0.01" value={item.amount || ''} onChange={e => { const newI = [...items]; newI[idx].amount = Number(e.target.value); setItems(newI); }} className={`w-24 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} placeholder="Amount" />
                        <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-zinc-400 hover:text-red-500 p-2"><Trash2 size={16}/></button>
                     </div>
                   ))}
                 </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Total Amount (if no line items)</label>
                <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} className={`w-full p-3 text-sm rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} placeholder="e.g. 1500.00" />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 block">Notes / Description</label>
                <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} className={`w-full p-3 text-sm rounded-xl border resize-none ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} placeholder="Additional details..." />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800">
                <button type="button" onClick={() => setShowModal(false)} className={`px-5 py-2.5 rounded-xl font-bold transition-all ${isDarkMode ? 'bg-zinc-800 text-white hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-white font-bold transition-all" style={{ backgroundColor: activeButtonColor }}>Save {documentType === 'receipt' ? 'Receipt' : 'Invoice'}</button>
              </div>
            </form>

            <div className="hidden lg:block w-[500px] bg-zinc-100 dark:bg-zinc-900/50 p-6 overflow-y-auto relative">
              <div className="sticky top-0 mb-4 font-bold text-zinc-500 uppercase tracking-widest text-xs">Live Preview</div>
              <div className="origin-top scale-[0.55] transition-transform flex justify-center">
                 {renderInvoiceContent({
                    invoiceNumber, 
                    documentType, 
                    type, 
                    date, 
                    recipientName, 
                    amount: parseFloat(amount) || items.reduce((sum, item) => sum + Number(item.amount), 0), 
                    notes, 
                    status, 
                    items 
                 }, 'live-preview', 'w-[800px] shadow-2xl rounded-xl overflow-hidden')}
              </div>
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};
