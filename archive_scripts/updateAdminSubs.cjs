const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

content = content.replace(
  "const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'packages' | 'licenses' | 'support' | 'branding' | 'versioning' | 'leads' | 'invoices' | 'announcements' | 'audit_logs'>('dashboard');",
  "const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'subscriptions' | 'packages' | 'licenses' | 'support' | 'branding' | 'versioning' | 'leads' | 'invoices' | 'announcements' | 'audit_logs'>('dashboard');"
);

content = content.replace(
  "const [invoices, setInvoices] = useState<any[]>([]);",
  "const [invoices, setInvoices] = useState<any[]>([]);\n  const [subscriptions, setSubscriptions] = useState<any[]>([]);"
);

content = content.replace(
  "onSnapshot(collection(db, 'bamInvoices'), (snap) => setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error(\"bamInvoices snap error\", e)),",
  "onSnapshot(collection(db, 'bamInvoices'), (snap) => setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error(\"bamInvoices snap error\", e)),\n      onSnapshot(collection(db, 'bamSubscriptions'), (snap) => setSubscriptions(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error(\"bamSubscriptions snap error\", e)),"
);

content = content.replace(
  "const visibleLeads = leads.filter(l => showDeleted || !l.isDeleted);",
  "const visibleLeads = leads.filter(l => showDeleted || !l.isDeleted);\n  const visibleSubscriptions = subscriptions.filter(s => showDeleted || !s.isDeleted);"
);

content = content.replace(
  "{ id: 'packages', label: 'Packages', icon: <Package className=\"w-4 h-4\" /> },",
  "{ id: 'subscriptions', label: 'Subscriptions', icon: <FileText className=\"w-4 h-4\" /> },\n    { id: 'packages', label: 'Packages', icon: <Package className=\"w-4 h-4\" /> },"
);

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
