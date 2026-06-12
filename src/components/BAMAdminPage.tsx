import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, Package, ShieldCheck, LifeBuoy, Palette, Settings, Users, LogOut, ArrowLeft, Plus, Edit2, Search, PauseCircle, PlayCircle, Archive, X, Save, Bell, FileText, BarChart3, TrendingUp, AlertTriangle, Trash2, Zap, ToggleLeft, Shield, Mail, Link as LinkIcon, CheckCircle2, UserPlus, Box, Activity, Rocket, ChevronsRight, ChevronsLeft, ChevronDown, Upload, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';
import { BAMLogo, BAM_SHORT_NAME, BAM_VERSION } from './BAMLogo';
import { useFirebase } from '../contexts/FirebaseContext';
import { useNavigate } from 'react-router-dom';
import { collection, query, limit, onSnapshot, doc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db, storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

import { setDoc, updateDoc, addDoc, deleteDoc } from '../utils/audit';

export default function BAMAdminPage() {
  const { logout, userData } = useFirebase();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'invitations' | 'subscriptions' | 'packages' | 'licenses' | 'support' | 'branding' | 'versioning' | 'leads' | 'invoices' | 'announcements' | 'audit_logs' | 'automation' | 'permissions' | 'feature_flags'>('dashboard');
  const [showDeleted, setShowDeleted] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAdminDarkMode, setIsAdminDarkMode] = useState(() => {
    return localStorage.getItem('bam_admin_theme') === 'dark';
  });

  useEffect(() => {
    localStorage.setItem('bam_admin_theme', isAdminDarkMode ? 'dark' : 'light');
  }, [isAdminDarkMode]);
  const [isAdminSectionCollapsed, setIsAdminSectionCollapsed] = useState(true);
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const groups = [
    {
       id: 'group1',
       label: 'General',
       items: [
         { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
         { id: 'branding', label: 'BAM Settings', icon: <Palette className="w-4 h-4" /> },
       ]
    },
    {
      id: 'group2',
      label: 'Sales',
      items: [
        { id: 'customers', label: 'Customers', icon: <Building2 className="w-4 h-4" /> },
        { id: 'invitations', label: 'Invitations', icon: <Mail className="w-4 h-4" /> },
        { id: 'leads', label: 'Sales Leads', icon: <Users className="w-4 h-4" /> },
        { id: 'subscriptions', label: 'Subscriptions', icon: <FileText className="w-4 h-4" /> },
        { id: 'packages', label: 'Packages', icon: <Package className="w-4 h-4" /> },
      ]
    },
    {
      id: 'group3',
      label: 'System',
      items: [
        { id: 'licenses', label: 'Licenses', icon: <ShieldCheck className="w-4 h-4" /> },
        { id: 'invoices', label: 'Invoices', icon: <FileText className="w-4 h-4" /> },
        { id: 'announcements', label: 'Announcements', icon: <Bell className="w-4 h-4" /> },
        { id: 'support', label: 'Tech Support', icon: <LifeBuoy className="w-4 h-4" /> },
        { id: 'versioning', label: 'Versioning', icon: <Settings className="w-4 h-4" /> },
        { id: 'automation', label: 'Automation Rules', icon: <Zap className="w-4 h-4" /> },
        { id: 'feature_flags', label: 'Feature Flags', icon: <ToggleLeft className="w-4 h-4" /> },
        { id: 'permissions', label: 'Role Permissions', icon: <Shield className="w-4 h-4" /> },
        { id: 'audit_logs', label: 'Audit Logs', icon: <AlertTriangle className="w-4 h-4" /> },
      ]
    }
  ];

  const [customers, setCustomers] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [licenses, setLicenses] = useState<any[]>([]);
  const [supportLogs, setSupportLogs] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [automationRules, setAutomationRules] = useState<any[]>([]);
  const [featureFlags, setFeatureFlags] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);

  // Modal States
  const [isVersionModalOpen, setIsVersionModalOpen] = useState(false);
  const [editingVersion, setEditingVersion] = useState<any>(null);

  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);

  const [isFeatureFlagModalOpen, setIsFeatureFlagModalOpen] = useState(false);
  const [editingFeatureFlag, setEditingFeatureFlag] = useState<any>(null);

  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [editingPermission, setEditingPermission] = useState<any>(null);

  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<any>(null);

  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [selectedSupportCustomer, setSelectedSupportCustomer] = useState<any>(null);

  const [bamSettings, setBamSettings] = useState<any>({});

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<any>(null);
  
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<any>(null);

  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<any>(null);
  const [editingPackage, setEditingPackage] = useState<any>(null);

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);

  const [isInvitationModalOpen, setIsInvitationModalOpen] = useState(false);
  const [editingInvitation, setEditingInvitation] = useState<any>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => {
    if (userData?.role !== 'bam_super_admin' && userData?.role !== 'bam_support') return;

          const unsub0 = onSnapshot(collection(db, 'bamCustomers'), (snap) => setCustomers(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamCustomers snap error: ", e));
      const unsub1 = onSnapshot(collection(db, 'bamPackages'), (snap) => setPackages(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamPackages snap error: ", e));
      const unsub2 = onSnapshot(collection(db, 'bamLicenses'), (snap) => setLicenses(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamLicenses snap error: ", e));
      const unsub3 = onSnapshot(collection(db, 'bamSupportAccessLogs'), (snap) => setSupportLogs(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamSupportAccessLogs snap error: ", e));
      const unsub4 = onSnapshot(collection(db, 'bamLeads'), (snap) => setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamLeads snap error: ", e));
      const unsub5 = onSnapshot(collection(db, 'bamInvitations'), (snap) => setInvitations(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamInvitations snap error: ", e));
      const unsub6 = onSnapshot(collection(db, 'bamInvoices'), (snap) => setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamInvoices snap error: ", e));
      const unsub7 = onSnapshot(collection(db, 'bamSubscriptions'), (snap) => setSubscriptions(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamSubscriptions snap error: ", e));
      const unsub8 = onSnapshot(collection(db, 'bamAnnouncements'), (snap) => setAnnouncements(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamAnnouncements snap error: ", e));
      const unsub9 = onSnapshot(collection(db, 'bamVersions'), (snap) => setVersions(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamVersions snap error: ", e));
      const unsub10 = onSnapshot(query(collection(db, 'bamAuditLogs'), limit(100)), (snap) => setAuditLogs(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamAuditLogs snap error: ", e));
      const unsub11 = onSnapshot(collection(db, 'bamAutomationRules'), (snap) => setAutomationRules(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamAutomationRules snap error: ", e));
      const unsub12 = onSnapshot(collection(db, 'bamFeatureFlags'), (snap) => setFeatureFlags(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamFeatureFlags snap error: ", e));
      const unsub13 = onSnapshot(collection(db, 'bamPermissions'), (snap) => setPermissions(snap.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => console.error("bamPermissions snap error: ", e));
      const unsub14 = onSnapshot(doc(db, 'bamSettings', 'global'), (doc) => { if (doc.exists()) setBamSettings(doc.data()); }, (e) => console.error("bamSettings snap error: ", e))
    return () => {
      unsub0();
      unsub1();
      unsub2();
      unsub3();
      unsub4();
      unsub5();
      unsub6();
      unsub7();
      unsub8();
      unsub9();
      unsub10();
      unsub11();
      unsub12();
      unsub13();
      unsub14();
    };
  }, [userData]);

  const visibleCustomers = customers.filter(c => showDeleted || !c.isDeleted);
  const visiblePackages = packages.filter(p => showDeleted || !p.isDeleted);
  const visibleInvoices = invoices.filter(i => showDeleted || !i.isDeleted);
  const visibleAnnouncements = announcements.filter(a => showDeleted || !a.isDeleted);
  const visibleVersions = versions.filter(v => showDeleted || !v.isDeleted);
  const visibleLeads = leads.filter(l => showDeleted || !l.isDeleted);
  const visibleSubscriptions = subscriptions.filter(s => showDeleted || !s.isDeleted);
  const visibleInvitations = invitations.filter(i => showDeleted || !i.isDeleted);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Building2 className="w-4 h-4" /> },
    { id: 'invitations', label: 'Invitations', icon: <Mail className="w-4 h-4" /> },
    { id: 'leads', label: 'Sales Leads', icon: <Users className="w-4 h-4" /> },
    { id: 'subscriptions', label: 'Subscriptions', icon: <FileText className="w-4 h-4" /> },
    { id: 'packages', label: 'Packages', icon: <Package className="w-4 h-4" /> },
    { id: 'licenses', label: 'Licenses', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'invoices', label: 'Invoices', icon: <FileText className="w-4 h-4" /> },
    { id: 'announcements', label: 'Announcements', icon: <Bell className="w-4 h-4" /> },
    { id: 'support', label: 'Tech Support', icon: <LifeBuoy className="w-4 h-4" /> },
    { id: 'versioning', label: 'Versioning', icon: <Settings className="w-4 h-4" /> },
    { id: 'automation', label: 'Automation Rules', icon: <Zap className="w-4 h-4" /> },
    { id: 'feature_flags', label: 'Feature Flags', icon: <ToggleLeft className="w-4 h-4" /> },
    { id: 'permissions', label: 'Role Permissions', icon: <Shield className="w-4 h-4" /> },
    { id: 'audit_logs', label: 'Audit Logs', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'branding', label: 'BAM Settings', icon: <Palette className="w-4 h-4" /> },
  ];

  const logAudit = async (action: string, targetType: string, targetId: string, details?: string) => {
    try {
      await addDoc(collection(db, 'bamAuditLogs'), {
        action,
        targetType,
        targetId,
        details: details || '',
        adminId: userData?.uid || 'unknown',
        adminEmail: userData?.email || 'unknown',
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error("Failed to write audit log:", error);
    }
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const pkg = {
      name: form.pkgName.value,
      description: form.description.value,
      price: Number(form.price.value),
      billingCycle: form.billingCycle.value,
      maxPlayers: Number(form.maxPlayers.value),
      maxCoaches: Number(form.maxCoaches.value),
      maxBranches: Number(form.maxBranches.value),
      enabledFeatures: Array.from(form.querySelectorAll('input[name="features"]:checked')).map((cb: any) => cb.value),
      updatedAt: serverTimestamp()
    };

    if (editingPackage?.id) {
      await updateDoc(doc(db, 'bamPackages', editingPackage.id), pkg);
      await logAudit('PACKAGE_EDITED', 'package', editingPackage.id, `Edited package: ${pkg.name}`);
    } else {
      const pRef = await addDoc(collection(db, 'bamPackages'), { ...pkg, createdAt: serverTimestamp() });
      await logAudit('PACKAGE_CREATED', 'package', pRef.id, `Created package: ${pkg.name}`);
    }
    setIsPackageModalOpen(false);
  };

  const handleDeletePackage = async (pkgId: string) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      await updateDoc(doc(db, 'bamPackages', pkgId), { isDeleted: true, deletedAt: serverTimestamp(), deletedBy: userData?.uid || 'unknown' });
      await logAudit('PACKAGE_DELETED', 'package', pkgId, 'Deleted package');
    }
  };

  const handleDeleteCustomer = async (custId: string) => {
    if (window.confirm('Are you sure you want to delete this customer? This will hide them from all standard views but keep their data safe.')) {
      await updateDoc(doc(db, 'bamCustomers', custId), { isDeleted: true, deletedAt: serverTimestamp(), deletedBy: userData?.uid || 'unknown' });
      await logAudit('CUSTOMER_DELETED', 'customer', custId, 'Deleted customer');
    }
  };

  const handleRestoreCustomer = async (custId: string) => {
    await updateDoc(doc(db, 'bamCustomers', custId), { isDeleted: false, deletedAt: null });
    await logAudit('CUSTOMER_RESTORED', 'customer', custId, 'Restored customer');
  };

  const handleRestoreGeneric = async (collectionName: string, id: string) => {
     await updateDoc(doc(db, collectionName, id), { isDeleted: false, deletedAt: null });
     await logAudit('ITEM_RESTORED', collectionName, id, 'Restored item');
  };

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const inv = {
      number: form.invoiceNumber.value,
      academyName: form.academyName.value,
      amount: Number(form.amount.value),
      dueDate: form.dueDate.value,
      status: form.status.value,
      updatedAt: serverTimestamp()
    };

    if (editingInvoice?.id) {
      await updateDoc(doc(db, 'bamInvoices', editingInvoice.id), inv);
      await logAudit('INVOICE_EDITED', 'invoice', editingInvoice.id, `Edited invoice ${inv.number}`);
    } else {
      const iRef = await addDoc(collection(db, 'bamInvoices'), { ...inv, createdAt: serverTimestamp() });
      await logAudit('INVOICE_CREATED', 'invoice', iRef.id, `Created invoice ${inv.number}`);
    }
    setIsInvoiceModalOpen(false);
  };

  const handleDeleteInvoice = async (invId: string) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      await updateDoc(doc(db, 'bamInvoices', invId), { isDeleted: true, deletedAt: serverTimestamp(), deletedBy: userData?.uid || 'unknown' });
      await logAudit('INVOICE_DELETED', 'invoice', invId, 'Deleted invoice');
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const ann = {
      title: form.annTitle.value,
      content: form.content.value,
      target: (form.elements.namedItem('target') as HTMLSelectElement).value,
      status: form.status.value,
      updatedAt: serverTimestamp()
    };

    if (editingAnnouncement?.id) {
      await updateDoc(doc(db, 'bamAnnouncements', editingAnnouncement.id), ann);
      await logAudit('ANNOUNCEMENT_EDITED', 'announcement', editingAnnouncement.id, `Edited announcement: ${ann.title}`);
    } else {
      const aRef = await addDoc(collection(db, 'bamAnnouncements'), { ...ann, createdAt: serverTimestamp() });
      await logAudit('ANNOUNCEMENT_CREATED', 'announcement', aRef.id, `Created announcement: ${ann.title}`);
    }
    setIsAnnouncementModalOpen(false);
  };

  const handleSaveAutomationRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const rule = {
      ruleId: form.ruleIdentifier.value,
      trigger: form.trigger.value,
      action: (form.elements.namedItem('action') as HTMLSelectElement).value,
      condition: form.condition.value,
      message: form.message.value,
      priority: Number(form.priority.value),
      active: (form.elements.namedItem('active') as HTMLInputElement).checked,
      updatedAt: serverTimestamp()
    };

    if (editingRule?.id) {
      await updateDoc(doc(db, 'bamAutomationRules', editingRule.id), rule);
      await logAudit('RULE_EDITED', 'automation_rule', editingRule.id, `Edited automation rule: ${rule.ruleId}`);
    } else {
      const rRef = await addDoc(collection(db, 'bamAutomationRules'), { ...rule, createdAt: serverTimestamp() });
      await logAudit('RULE_CREATED', 'automation_rule', rRef.id, `Created automation rule: ${rule.ruleId}`);
    }
    setIsRuleModalOpen(false);
  };

  const handleDeleteRule = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this automation rule?')) {
      await deleteDoc(doc(db, 'bamAutomationRules', id));
      await logAudit('RULE_DELETED', 'automation_rule', id, 'Deleted automation rule');
    }
  };

  const handleSaveFeatureFlag = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    
    // Parse package overrides
    const pkgOverridesArray = form.packageOverrides.value.split(',').map((s: string) => s.trim()).filter((s: string) => s);
    const packageOverrides: Record<string, boolean> = {};
    pkgOverridesArray.forEach((pkg: string) => {
      const [id, val] = pkg.split('=');
      if (id && val) packageOverrides[id.trim()] = val.trim().toLowerCase() === 'true';
    });

    // Parse academy overrides
    const academyOverridesArray = form.academyOverrides.value.split(',').map((s: string) => s.trim()).filter((s: string) => s);
    const academyOverrides: Record<string, boolean> = {};
    academyOverridesArray.forEach((acad: string) => {
      const [id, val] = acad.split('=');
      if (id && val) academyOverrides[id.trim()] = val.trim().toLowerCase() === 'true';
    });

    const flag = {
      featureKey: form.featureKey.value,
      name: form.flagName.value,
      description: form.description.value,
      globalEnabled: (form.elements.namedItem('globalEnabled') as HTMLInputElement).checked,
      packageOverrides,
      academyOverrides,
      updatedAt: serverTimestamp()
    };

    if (editingFeatureFlag?.id) {
      await updateDoc(doc(db, 'bamFeatureFlags', editingFeatureFlag.id), flag);
      await logAudit('FLAG_EDITED', 'feature_flag', editingFeatureFlag.id, `Edited feature flag: ${flag.featureKey}`);
    } else {
      const fRef = await addDoc(collection(db, 'bamFeatureFlags'), { ...flag, createdAt: serverTimestamp() });
      await logAudit('FLAG_CREATED', 'feature_flag', fRef.id, `Created feature flag: ${flag.featureKey}`);
    }
    setIsFeatureFlagModalOpen(false);
  };

  const handleDeleteFeatureFlag = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this feature flag?')) {
      await deleteDoc(doc(db, 'bamFeatureFlags', id));
      await logAudit('FLAG_DELETED', 'feature_flag', id, 'Deleted feature flag');
    }
  };

  const handleSavePermission = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    
    // Collect permissions per module
    const modules = ['players', 'sessions', 'finances', 'reports', 'settings'];
    const perms: any = {};
    modules.forEach(mod => {
      perms[mod] = {
        view: (form.elements.namedItem(`${mod}_view`) as HTMLInputElement)?.checked || false,
        create: (form.elements.namedItem(`${mod}_create`) as HTMLInputElement)?.checked || false,
        edit: (form.elements.namedItem(`${mod}_edit`) as HTMLInputElement)?.checked || false,
        delete: (form.elements.namedItem(`${mod}_delete`) as HTMLInputElement)?.checked || false,
      };
    });

    const p = {
      roleId: form.roleId.value,
      name: form.roleName.value,
      academyId: form.academyId.value || null,
      permissions: perms,
      updatedAt: serverTimestamp()
    };

    if (editingPermission?.id) {
      await updateDoc(doc(db, 'bamPermissions', editingPermission.id), p);
      await logAudit('ROLE_EDITED', 'permission', editingPermission.id, `Edited role: ${p.roleId}`);
    } else {
      const pRef = await addDoc(collection(db, 'bamPermissions'), { ...p, createdAt: serverTimestamp() });
      await logAudit('ROLE_CREATED', 'permission', pRef.id, `Created role: ${p.roleId}`);
    }
    setIsPermissionModalOpen(false);
  };

  const handleDeletePermission = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this role permission?')) {
      await deleteDoc(doc(db, 'bamPermissions', id));
      await logAudit('ROLE_DELETED', 'permission', id, 'Deleted role permission');
    }
  };

  const handleDeleteAnnouncement = async (annId: string) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      await updateDoc(doc(db, 'bamAnnouncements', annId), { isDeleted: true, deletedAt: serverTimestamp(), deletedBy: userData?.uid || 'unknown' });
      await logAudit('ANNOUNCEMENT_DELETED', 'announcement', annId, 'Deleted announcement');
    }
  };

  const handleSaveVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const ver = {
      versionNumber: form.versionNumber.value,
      releaseNotes: form.releaseNotes.value,
      forceUpdate: form.forceUpdate.checked,
      status: form.status.value,
      updatedAt: serverTimestamp()
    };

    if (editingVersion?.id) {
      await updateDoc(doc(db, 'bamVersions', editingVersion.id), ver);
      await logAudit('VERSION_EDITED', 'version', editingVersion.id, `Edited version: ${ver.versionNumber}`);
    } else {
      const vRef = await addDoc(collection(db, 'bamVersions'), { ...ver, createdAt: serverTimestamp() });
      await logAudit('VERSION_DRAFTED', 'version', vRef.id, `Drafted version: ${ver.versionNumber}`);
    }
    setIsVersionModalOpen(false);
  };

  const handleDeleteVersion = async (verId: string) => {
    if (window.confirm('Are you sure you want to delete this version?')) {
      await updateDoc(doc(db, 'bamVersions', verId), { isDeleted: true, deletedAt: serverTimestamp(), deletedBy: userData?.uid || 'unknown' });
      await logAudit('VERSION_DELETED', 'version', verId, 'Deleted version');
    }
  };

  const handleSaveInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const token = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('');
    
    // Calculate expiration (default 7 days)
    const expiresDays = parseInt(form.expiresDays.value) || 7;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresDays);

    const inv = {
      email: form.email.value.trim().toLowerCase(),
      firstName: form.firstName.value,
      lastName: form.lastName.value,
      packageId: form.packageId.value,
      status: 'pending',
      token,
      expiresAt: expiresAt.toISOString(),
      updatedAt: serverTimestamp()
    };

    if (editingInvitation) {
      // Don't update token or status if editing, unless explicitly allowed
      await updateDoc(doc(db, 'bamInvitations', editingInvitation.id), {
        email: form.email.value.trim().toLowerCase(),
        firstName: form.firstName.value,
        lastName: form.lastName.value,
        packageId: form.packageId.value,
        expiresAt: expiresAt.toISOString(),
        updatedAt: serverTimestamp()
      });
      await logAudit('INVITATION_UPDATED', 'invitation', editingInvitation.id, `Updated invitation for ${inv.email}`);
    } else {
      await addDoc(collection(db, 'bamInvitations'), { ...inv, createdAt: serverTimestamp(), isDeleted: false });
      await logAudit('INVITATION_CREATED', 'invitation', 'new', `Created invitation for ${inv.email}`);
    }
    setIsInvitationModalOpen(false);
  };

  const handleDeleteInvitation = async (invId: string) => {
    if (window.confirm('Delete this invitation?')) {
      await updateDoc(doc(db, 'bamInvitations', invId), { isDeleted: true, deletedAt: serverTimestamp(), deletedBy: userData?.uid || 'unknown' });
      await logAudit('INVITATION_DELETED', 'invitation', invId, 'Deleted invitation');
    }
  };

  const copyInvitationUrl = (token: string) => {
    const url = `${window.location.origin}/setup/${token}`;
    navigator.clipboard.writeText(url);
    toast.success('Invitation link copied to clipboard!');
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const l = {
      academyName: form.academyName.value,
      contactPerson: form.contactPerson.value,
      email: form.email.value,
      phone: form.phone.value,
      country: form.country.value,
      city: form.city.value,
      source: form.source.value,
      status: form.leadStatus.value,
      notes: form.notes.value,
      nextFollowUpDate: form.nextFollowUpDate.value,
      updatedAt: serverTimestamp()
    };
    if (editingLead?.id) {
      await updateDoc(doc(db, 'bamLeads', editingLead.id), l);
      await logAudit('LEAD_EDITED', 'lead', editingLead.id, `Edited lead ${l.academyName}`);
    } else {
      const ref = await addDoc(collection(db, 'bamLeads'), { ...l, createdAt: serverTimestamp() });
      await logAudit('LEAD_CREATED', 'lead', ref.id, `Created lead ${l.academyName}`);
    }
    setIsLeadModalOpen(false);
  };

  const handleConvertLead = async (lead: any) => {
    if (!window.confirm(`Convert ${lead.academyName} to a Customer?`)) return;
    try {
      const custRef = await addDoc(collection(db, 'bamCustomers'), {
        academyName: lead.academyName,
        ownerName: lead.contactPerson,
        ownerEmail: lead.email,
        phone: lead.phone,
        country: lead.country,
        city: lead.city,
        status: 'active',
        setupComplete: false,
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(db, 'bamLeads', lead.id), { status: 'converted', convertedCustomerId: custRef.id });
      await logAudit('LEAD_CONVERTED', 'lead', lead.id, `Converted lead ${lead.academyName} to customer ${custRef.id}`);
      setIsLeadModalOpen(false);
    } catch (e) {
      console.error(e);
      alert('Error converting lead');
    }
  };

  const handleEnableSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const reason = form.reason.value;
    const mode = form.mode.value;
    const hours = Number(form.hours.value);
    const expiresAt = new Date(Date.now() + hours * 3600 * 1000).toISOString();

    if (!selectedSupportCustomer?.id) return;

    await updateDoc(doc(db, 'bamCustomers', selectedSupportCustomer.id), {
      supportAccessEnabled: true,
      supportAccessExpiresAt: expiresAt,
      supportAccessReason: reason,
      supportAccessMode: mode,
      lastSupportAccessedBy: userData?.email,
      lastSupportAccessedAt: serverTimestamp()
    });

    await addDoc(collection(db, 'bamSupportAccessLogs'), {
      action: 'Enabled Support Mode',
      adminEmail: userData?.email,
      customerId: selectedSupportCustomer.id,
      customerName: selectedSupportCustomer.academyName,
      reason,
      mode,
      timestamp: serverTimestamp(),
      supportAccessExpiresAt: expiresAt
    });
    
    await logAudit('SUPPORT_ACCESS_ENABLED', 'support', userData?.uid || 'unknown', `Enabled for ${selectedSupportCustomer.academyName}. Reason: ${reason}`);
    setIsSupportModalOpen(false);
    localStorage.setItem('bam_support_customer_id', selectedSupportCustomer.id);
    if (window.confirm(`Support mode enabled for ${selectedSupportCustomer.academyName}. Enter dashboard?`)) {
      window.location.href = '/app';
    }
  };

  const handleDisableSupport = async (customer: any) => {
    if (!window.confirm(`Disable support access for ${customer.academyName}?`)) return;
    await updateDoc(doc(db, 'bamCustomers', customer.id), {
      supportAccessEnabled: false,
      supportAccessExpiresAt: null,
      supportAccessReason: null,
      supportAccessMode: null
    });
    
    await addDoc(collection(db, 'bamSupportAccessLogs'), {
      action: 'Disabled Support Mode',
      adminEmail: userData?.email,
      customerId: customer.id,
      customerName: customer.academyName,
      timestamp: serverTimestamp()
    });
    
    await logAudit('SUPPORT_ACCESS_DISABLED', 'support', userData?.uid || 'unknown', `Disabled for ${customer.academyName}`);
    localStorage.removeItem('bam_support_customer_id');
  };

  const handleUpload = async (file: File, type: 'light' | 'dark' | 'favicon', form?: HTMLFormElement) => {
    setUploading(type);
    try {
      // Resize the image before reading to base64 to avoid Firebase Storage & Firestore limits
      const reader = new FileReader();
      reader.onload = async (e) => {
        const url = e.target?.result as string;
        
        // Create an image element to get the native dimensions
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const maxDim = type === 'favicon' ? 128 : 500; // max dimension
          
          let width = img.width;
          let height = img.height;

          // calculate new dimensions
          if (width > height) {
            if (width > maxDim) {
              height = Math.round(height * (maxDim / width));
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round(width * (maxDim / height));
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            toast.error('Failed to get canvas context');
            setUploading(null);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const resizedUrl = canvas.toDataURL(file.type || 'image/png', 0.8);

          const updateField = type === 'light' ? 'logoUrl' : type === 'dark' ? 'darkLogoUrl' : 'faviconUrl';
          
          if (form) {
            const inputName = updateField;
            const input = form.elements.namedItem(inputName) as HTMLInputElement;
            if (input) {
              input.value = resizedUrl;
            }
          }

          try {
            await setDoc(doc(db, 'bamSettings', 'global'), {
              [updateField]: resizedUrl,
              updatedAt: serverTimestamp()
            }, { merge: true });
            toast.success(`${type === 'light' ? 'Light Logo' : type === 'dark' ? 'Dark Logo' : 'Favicon'} updated!`);
          } catch (err) {
            console.error(err);
            toast.error(`Failed to save ${type} settings`);
          } finally {
            setUploading(null);
          }
        };
        img.src = url;
      };
      reader.onerror = () => {
        toast.error(`Failed to read file for ${type}`);
        setUploading(null);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.error(e);
      toast.error(`Failed to upload ${type}`);
      setUploading(null);
    }
  };

  const handleSaveBamSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Saving BAM settings...');
    const form = e.target as HTMLFormElement;
    const settings = {
      productName: form.productName.value,
      fullName: form.fullName.value,
      version: form.version.value,
      logoUrl: form.logoUrl.value,
      darkLogoUrl: form.darkLogoUrl.value,
      faviconUrl: form.faviconUrl.value,
      primaryColor: form.primaryColor.value,
      accentColor: form.accentColor.value,
      supportEmail: form.supportEmail.value,
      supportPhone: form.supportPhone.value,
      website: form.website.value,
      releaseChannel: form.releaseChannel.value,
      updatedAt: serverTimestamp()
    };
    console.log('Settings object:', settings);
    await setDoc(doc(db, 'bamSettings', 'global'), settings, { merge: true });
    await logAudit('BAM_SETTINGS_UPDATED', 'settings', 'global', `BAM settings updated`);
    alert('Settings saved successfully');
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    
    let pkgId = form.packageId.value;
    let enabledFeatures = [];
    const pkg = packages.find(p => p.id === pkgId);
    if (pkg) {
      enabledFeatures = pkg.enabledFeatures || [];
    }

    const cust = {
      academyName: form.academyName.value,
      ownerName: form.ownerName.value,
      ownerEmail: form.ownerEmail.value,
      phone: form.phone.value,
      country: form.country.value,
      city: form.city.value,
      status: form.status.value,
      packageId: pkgId,
      setupComplete: form.setupComplete.checked,
      isDemo: form.isDemo?.checked || false,
      demoExpirationDate: form.demoExpirationDate?.value || null,
      updatedAt: serverTimestamp()
    };

    if (editingCustomer?.id) {
      await updateDoc(doc(db, 'bamCustomers', editingCustomer.id), cust);
      await logAudit('CUSTOMER_EDITED', 'customer', editingCustomer.id, `Edited customer: ${cust.academyName}`);
      if (editingCustomer.status !== cust.status) {
         await logAudit('CUSTOMER_STATUS_CHANGED', 'customer', editingCustomer.id, `Changed status from ${editingCustomer.status} to ${cust.status}`);
      }
    } else {
      const custRef = await addDoc(collection(db, 'bamCustomers'), { ...cust, paymentStatus: 'unpaid', createdAt: serverTimestamp() });
      await logAudit('CUSTOMER_CREATED', 'customer', custRef.id, `Created customer: ${cust.academyName}`);
      if (form.generateLicense.checked && pkgId) {
         await handleIssueLicense(custRef.id, pkgId, cust.status);
      }
    }
    setIsCustomerModalOpen(false);
  };

  const handleIssueLicense = async (custId: string, pkgId?: string, statusOverride?: string) => {
    if (!pkgId && visiblePackages.length === 0) return alert("Create a package first");
    const constCust = customers.find(c => c.id === custId);
    const selectedPkg = packages.find(p => p.id === (pkgId || constCust?.packageId)) || packages[0];
    
    const licenseNumber = `BAM-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const now = new Date();
    const endDate = new Date();
    if (statusOverride === 'trial') {
      endDate.setDate(endDate.getDate() + 14);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    const license = {
      licenseNumber,
      academyId: custId,
      packageId: selectedPkg.id,
      enabledFeatures: selectedPkg.enabledFeatures || [],
      status: statusOverride || 'active',
      startDate: now.toISOString(),
      endDate: endDate.toISOString(),
      canOverrideEndDate: true,
      versionAccess: 'all',
      updatedAt: serverTimestamp()
    };
    
    if (statusOverride === 'trial') {
       (license as any).trialStartDate = license.startDate;
       (license as any).trialEndDate = license.endDate;
    }
    
    let licRefId = constCust?.licenseId;
    if (licRefId) {
       await updateDoc(doc(db, 'bamLicenses', licRefId), license);
       await logAudit('LICENSE_EDITED', 'license', licRefId, `Updated license for ${custId}`);
    } else {
       const licRef = await addDoc(collection(db, 'bamLicenses'), { ...license, createdAt: serverTimestamp() });
       licRefId = licRef.id;
       await logAudit('LICENSE_ISSUED', 'license', licRefId, `Issued license for ${custId}`);
    }

    await updateDoc(doc(db, 'bamCustomers', custId), { 
      licenseId: licRefId, 
      packageId: selectedPkg.id,
      status: statusOverride || 'active',
      updatedAt: serverTimestamp()
    });
  };

  const revokeLicense = async (custId: string, licenseId: string) => {
    await updateDoc(doc(db, 'bamLicenses', licenseId), { status: 'revoked' });
    await updateDoc(doc(db, 'bamCustomers', custId), { status: 'suspended', updatedAt: serverTimestamp() });
    await logAudit('LICENSE_REVOKED', 'license', licenseId, `Revoked license for customer ${custId}`);
  };

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-300 ${isAdminDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      <aside className={`transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} flex flex-col shrink-0 border-r`}>
        <div className={`h-16 flex items-center px-6 border-b justify-between ${isAdminDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
          <div className="flex items-center gap-3">
            <BAMLogo className="w-8 h-8" />
            {!isSidebarCollapsed && <span className={`font-bold tracking-tight ${isAdminDarkMode ? 'text-white' : 'text-zinc-900'}`}>{BAM_SHORT_NAME} Admin</span>}
          </div>
          <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="text-zinc-500 hover:text-indigo-600 transition-colors">
            {isSidebarCollapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-4 custom-scrollbar">
          {groups.map(group => (
             <div key={group.id}>
                {!isSidebarCollapsed && (
                  <button onClick={() => setOpenGroups(openGroups.includes(group.id) ? openGroups.filter(g => g !== group.id) : [...openGroups, group.id])} className={`w-full flex items-center justify-between text-[10px] font-black uppercase tracking-widest px-3 mb-2 ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    {group.label}
                    <ChevronDown size={12} className={`transition-transform ${openGroups.includes(group.id) ? 'rotate-180' : ''}`} />
                  </button>
                )}
                {(openGroups.includes(group.id) || isSidebarCollapsed) && group.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all group ${
                      activeTab === item.id 
                        ? isAdminDarkMode ? 'bg-indigo-600/20 text-indigo-400' : 'bg-indigo-50 text-indigo-600 shadow-sm' 
                        : isAdminDarkMode ? 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100' : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg transition-colors ${activeTab === item.id ? (isAdminDarkMode ? 'bg-indigo-500/20' : 'bg-white shadow-xs') : ''}`}>
                      {React.cloneElement(item.icon as React.ReactElement<any>, { size: 16 })}
                    </div>
                    {!isSidebarCollapsed && <span>{item.label}</span>}
                  </button>
                ))}
                {isSidebarCollapsed && group.items.map(item => (
                    <button 
                      key={item.id} 
                      title={item.label} 
                      onClick={() => setActiveTab(item.id as any)} 
                      className={`w-full flex items-center justify-center p-3 rounded-xl transition-all ${
                        activeTab === item.id 
                          ? isAdminDarkMode ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-600/10 text-blue-400' 
                          : isAdminDarkMode ? 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100' : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200'
                      }`}
                    >
                        {item.icon}
                    </button>
                ))}
             </div>
          ))}
        </div>
        <div className={`p-4 border-t ${isAdminDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
           {!isSidebarCollapsed && (
             <button onClick={() => setIsAdminSectionCollapsed(!isAdminSectionCollapsed)} className="flex items-center justify-between w-full text-zinc-500 mb-2 group">
                <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-indigo-500 transition-colors">Admin Account</span>
                <ChevronDown size={12} className={`transition-transform ${isAdminSectionCollapsed ? 'rotate-180' : ''}`} />
             </button>
           )}
           {!isAdminSectionCollapsed && !isSidebarCollapsed && (
             <>
               <div className="mb-4 px-3 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-100 dark:border-zinc-800 shadow-xs">
                 <p className="text-[9px] font-black text-zinc-400 dark:text-zinc-600 uppercase tracking-widest mb-1">Authenticated</p>
                 <p className={`text-sm font-black truncate ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>{userData?.name || 'SaaS Admin'}</p>
                 <p className="text-[10px] text-zinc-500 truncate">{userData?.email}</p>
               </div>
               <div className="space-y-1">
                 <button onClick={() => navigate('/app')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-black transition-all ${isAdminDarkMode ? 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100' : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'}`}>
                   <Rocket size={16} /> Go to App
                 </button>
                 <button onClick={() => navigate('/')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-black transition-all ${isAdminDarkMode ? 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100' : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'}`}>
                   <ArrowLeft size={16} /> Exit to Entry
                 </button>
                 <button onClick={() => logout()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-black text-red-500 hover:bg-red-500/10 transition-all active:scale-95">
                   <LogOut size={16} /> Sign Out
                 </button>
               </div>
             </>
           )}
           {isSidebarCollapsed && (
             <div className="space-y-1">
               <button onClick={() => logout()} className="w-full flex items-center justify-center p-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all active:scale-95">
                 <LogOut size={18} />
               </button>
             </div>
           )}
           {!isSidebarCollapsed && (
             <div className="mt-4 text-center text-[9px] text-zinc-600 font-black uppercase tracking-widest">
                {BAM_VERSION}
             </div>
           )}
         </div>
      </aside>
      
      <main className={`flex-1 overflow-y-auto flex flex-col transition-colors duration-300 ${isAdminDarkMode ? 'bg-zinc-950' : 'bg-white'}`}>
        <header className={`h-16 border-b flex items-center justify-between px-8 shrink-0 transition-colors ${isAdminDarkMode ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200'}`}>
          <h1 className={`text-lg font-black tracking-tight capitalize ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>{activeTab.replace('_', ' ')}</h1>
          <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-medium text-zinc-600 mr-4 cursor-pointer">
                <input type="checkbox" checked={showDeleted} onChange={e => setShowDeleted(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500" />
                Show Deleted
              </label>
              {activeTab === 'subscriptions' && (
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
                      toast.success(`Generated ${generated} invoices!`);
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
              )}
              {activeTab === 'packages' && (
                <button onClick={() => { setEditingPackage(null); setIsPackageModalOpen(true); }} className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                  <Plus size={16} /> Create Package
                </button>
              )}
              {activeTab === 'customers' && (
                <button onClick={() => { setEditingCustomer(null); setIsCustomerModalOpen(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                  <Plus size={16} /> Add Customer
                </button>
              )}
          </div>
        </header>
        <div className="p-8 flex-1">
          <div className="max-w-6xl mx-auto">
              {activeTab === 'dashboard' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  {/* Top Stats Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { 
                        label: 'Active Customers', 
                        value: customers.filter(c => c.status === 'active').length, 
                        trend: `+${customers.filter(c => c.status === 'active' && c.createdAt?.toMillis?.() > Date.now() - 30 * 24 * 3600 * 1000).length}`,
                        icon: Building2, 
                        color: 'bg-emerald-500',
                        bg: 'bg-emerald-50',
                        text: 'text-emerald-600'
                      },
                      { 
                        label: 'Trials Active', 
                        value: customers.filter(c => c.status === 'trial').length, 
                        trend: `${licenses.filter(l => l.status === 'trial' && new Date(l.endDate).getTime() - Date.now() < 7 * 24 * 3600 * 1000).length} expiring soon`,
                        icon: Zap, 
                        color: 'bg-blue-500',
                        bg: 'bg-blue-50',
                        text: 'text-blue-600'
                      },
                      { 
                        label: 'Total MRR', 
                        value: `$${customers.filter(c => c.status === 'active').reduce((acc, c) => {
                          const pkg = packages.find(p => p.id === c.packageId);
                          return acc + (pkg?.price || 0) / (pkg?.billingCycle === 'yearly' ? 12 : 1);
                        }, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
                        trend: 'Monthly Recurring Revenue',
                        icon: TrendingUp, 
                        color: 'bg-indigo-500',
                        bg: 'bg-indigo-50',
                        text: 'text-indigo-600'
                      },
                      { 
                        label: 'Lead Pipeline', 
                        value: leads.filter(l => l.status !== 'converted' && l.status !== 'lost').length, 
                        trend: `${leads.filter(l => l.status === 'converted').length} converted this year`,
                        icon: Users, 
                        color: 'bg-purple-500',
                        bg: 'bg-purple-50',
                        text: 'text-purple-600'
                      }
                    ].map((stat, i) => (
                      <motion.div 
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`border-2 rounded-[32px] p-6 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-50'}`}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h3 className={`font-bold uppercase text-[10px] tracking-[0.2em] ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{stat.label}</h3>
                          <div className={`w-10 h-10 rounded-2xl ${stat.bg} ${stat.text} flex items-center justify-center ${isAdminDarkMode ? 'opacity-80' : ''}`}>
                            <stat.icon size={20} />
                          </div>
                        </div>
                        <div className={`text-4xl font-black tracking-tight ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>{stat.value}</div>
                        <div className={`text-xs font-bold ${stat.text} mt-3 flex items-center gap-1.5`}>
                          {stat.trend}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Quick Actions Tray */}
                  <div className="flex flex-wrap gap-4">
                    {[
                      { label: 'Issue New License', icon: ShieldCheck, tab: 'licenses' },
                      { label: 'Generate Invite', icon: Mail, tab: 'invitations' },
                      { label: 'Add Lead', icon: UserPlus, tab: 'leads' },
                      { label: 'System Config', icon: Settings, tab: 'v2_config' }
                    ].map((action) => (
                      <button 
                        key={action.label}
                        onClick={() => setActiveTab(action.tab as any)}
                        className={`px-6 py-3 border rounded-2xl flex items-center gap-3 transition-all active:scale-95 group shadow-sm ${
                          isAdminDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800' : 'bg-white border-zinc-100 hover:shadow-lg'
                        }`}
                      >
                        <div className={`p-2 rounded-xl transition-colors ${isAdminDarkMode ? 'bg-zinc-800 text-zinc-500 group-hover:text-indigo-400' : 'bg-zinc-50 text-zinc-400 group-hover:text-indigo-600'}`}>
                          <action.icon size={18} />
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest font-sans ${isAdminDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>{action.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Main Charts & Health Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Primary Chart */}
                    <div className={`lg:col-span-2 border-2 rounded-[40px] shadow-sm p-8 transition-colors ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-50'}`}>
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className={`font-black text-xl tracking-tight ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Package Adoption</h3>
                          <p className={`text-xs font-medium ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>Customer distribution across tiers</p>
                        </div>
                        <div className="flex gap-2">
                          <button className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors ${isAdminDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>Last 6 Months</button>
                        </div>
                      </div>
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={packages.map(p => ({
                            name: p.name,
                            customers: customers.filter(c => c.packageId === p.id).length
                          }))}>
                            <defs>
                              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.3}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isAdminDarkMode ? '#1e293b' : '#f1f5f9'} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: isAdminDarkMode ? '#64748b' : '#64748b' }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: isAdminDarkMode ? '#64748b' : '#64748b' }} />
                            <RechartsTooltip 
                              cursor={{ fill: isAdminDarkMode ? '#1e293b' : '#f8fafc' }} 
                              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', backgroundColor: isAdminDarkMode ? '#0f172a' : '#ffffff', color: isAdminDarkMode ? '#f1f5f9' : '#000000' }} 
                            />
                            <Bar dataKey="customers" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Quick System Health */}
                    <div className="bg-zinc-900 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden flex flex-col">
                      <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 scale-150"><Zap size={120} /></div>
                      <div className="relative z-10 flex-1">
                        <h3 className="font-black text-xl tracking-tight mb-1">System Health</h3>
                        <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-8">Cloud Service Status</p>
                        
                        <div className="space-y-6">
                          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400"><CheckCircle2 size={16} /></div>
                              <span className="text-sm font-bold">API Gateway</span>
                            </div>
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Operational</span>
                          </div>
                          
                          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400"><Box size={16} /></div>
                              <span className="text-sm font-bold">Database</span>
                            </div>
                            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Normal</span>
                          </div>

                          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400"><AlertTriangle size={16} /></div>
                              <span className="text-sm font-bold">Logs (24h)</span>
                            </div>
                            <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">12 Warnings</span>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={() => setActiveTab('audit_logs')}
                        className="mt-8 w-full py-4 bg-white text-zinc-900 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] hover:bg-zinc-100 transition-colors"
                      >
                        View System Audit
                      </button>
                    </div>
                  </div>

                  {/* Activity and Subscriptions */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className={`border-2 rounded-[40px] shadow-sm overflow-hidden flex flex-col transition-colors ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-50'}`}>
                      <div className={`p-8 border-b flex justify-between items-center ${isAdminDarkMode ? 'bg-zinc-800/50' : 'bg-zinc-50/50'}`}>
                         <div>
                            <h3 className={`font-black text-lg tracking-tight leading-none mb-1 ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Recent Activity</h3>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">BAM Admin Operations</p>
                         </div>
                         <button onClick={() => setActiveTab('audit_logs')} className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:underline">View All</button>
                      </div>
                      <div className={`divide-y flex-1 ${isAdminDarkMode ? 'divide-zinc-800' : 'divide-zinc-50'}`}>
                        {auditLogs.slice(0, 5).map(log => (
                          <div key={log.id} className={`p-6 flex items-start gap-4 transition-colors ${isAdminDarkMode ? 'hover:bg-zinc-800/50' : 'hover:bg-zinc-50/30'}`}>
                            <div className={`p-2.5 rounded-xl mt-1 ${isAdminDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>
                              <Activity size={14} />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-1">
                                <p className={`text-sm font-black ${isAdminDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>{log.action?.replace(/_/g, ' ')}</p>
                                <span className="text-[10px] font-bold text-zinc-500">{log.timestamp ? new Date(log.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}</span>
                              </div>
                              <p className={`text-xs font-medium ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>{log.details}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <div className={`w-4 h-4 rounded-full border-2 ${isAdminDarkMode ? 'bg-zinc-700 border-zinc-600' : 'bg-zinc-200 border-white'}`} />
                                <span className="text-[10px] font-bold text-zinc-500">{log.adminEmail}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className={`border-2 rounded-[40px] shadow-sm overflow-hidden flex flex-col font-sans transition-colors ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-50'}`}>
                      <div className={`p-8 border-b flex justify-between items-center ${isAdminDarkMode ? 'bg-zinc-800/50' : 'bg-zinc-50/50'}`}>
                         <div>
                            <h3 className={`font-black text-lg tracking-tight leading-none mb-1 ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Revenue Stream</h3>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Recent Subscriptions</p>
                         </div>
                         <button onClick={() => setActiveTab('subscriptions')} className="text-[10px] font-black text-emerald-400 uppercase tracking-widest hover:underline">Manage All</button>
                      </div>
                      <div className={`divide-y flex-1 ${isAdminDarkMode ? 'divide-zinc-800' : 'divide-zinc-50'}`}>
                        {subscriptions.filter(s => s.status === 'active').slice(0, 5).map(s => (
                          <div key={s.id} className={`p-6 flex items-center justify-between transition-colors ${isAdminDarkMode ? 'hover:bg-zinc-800/50' : 'hover:bg-zinc-50/30'}`}>
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center font-black text-xs uppercase tracking-tighter ${isAdminDarkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-400' : 'bg-zinc-50 border-zinc-100 text-zinc-300'}`}>
                                {s.customerId.slice(-4)}
                              </div>
                              <div>
                                <p className={`font-black text-sm ${isAdminDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>Subscription #{s.id.slice(-6)}</p>
                                <p className="text-xs text-zinc-500">Renews: {new Date(s.currentPeriodEnd).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`font-black text-sm px-3 py-1 rounded-full leading-none inline-block mb-1 ${isAdminDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>${s.price}</p>
                              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">{s.billingCycle}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  </div>
              )}

              {activeTab === 'invitations' && (
               <div className={`border rounded-xl shadow-sm overflow-hidden transition-colors ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                 <div className={`p-4 border-b flex justify-between items-center ${isAdminDarkMode ? 'bg-zinc-800/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                   <div>
                     <h2 className={`font-bold ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Onboarding Invitations</h2>
                     <p className="text-xs text-zinc-500">Generate secure setup links for new clients.</p>
                   </div>
                   <button onClick={() => { setEditingInvitation(null); setIsInvitationModalOpen(true); }} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 font-medium text-sm transition-colors">
                     <Plus size={16} /> Generate Invite
                   </button>
                 </div>
                 <table className="w-full text-left text-sm">
                   <thead className={`border-b font-bold ${isAdminDarkMode ? 'bg-zinc-800/30 text-zinc-500 border-zinc-800' : 'bg-zinc-50 text-zinc-500 border-zinc-200'}`}>
                     <tr>
                       <th className="p-4">Name</th>
                       <th className="p-4">Package</th>
                       <th className="p-4">Status</th>
                       <th className="p-4">Expires</th>
                       <th className="p-4">Actions</th>
                     </tr>
                   </thead>
                   <tbody className={`divide-y ${isAdminDarkMode ? 'divide-zinc-800' : 'divide-zinc-100'}`}>
                     {visibleInvitations.map(inv => (
                       <tr key={inv.id} className={`transition-colors ${isAdminDarkMode ? 'hover:bg-zinc-800/30' : 'hover:bg-zinc-50'}`}>
                         <td className="p-4">
                           <div className={`font-bold ${isAdminDarkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>{inv.firstName} {inv.lastName}</div>
                           <div className="text-xs text-zinc-500">{inv.email}</div>
                         </td>
                         <td className={`p-4 ${isAdminDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>{packages.find(p => p.id === inv.packageId)?.name || 'Unknown'}</td>
                         <td className="p-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
                              ${inv.status === 'pending' 
                                ? isAdminDarkMode ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700' 
                                : inv.status === 'accepted' 
                                  ? isAdminDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-700' 
                                  : isAdminDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-700'
                              }
                            `}>
                              {inv.status === 'accepted' && <CheckCircle2 size={12} />}
                              {inv.status}
                            </span>
                         </td>
                         <td className="p-4 text-xs text-zinc-500">
                           {new Date(inv.expiresAt) > new Date() ? 
                             new Date(inv.expiresAt).toLocaleDateString() : 
                             <span className="text-red-500 font-medium">Expired</span>
                           }
                         </td>
                         <td className="p-4">
                           <div className="flex items-center gap-2">
                             {inv.status === 'pending' && (
                               <button onClick={() => copyInvitationUrl(inv.token)} className={`p-1.5 rounded-md shadow-sm transition-colors border ${isAdminDarkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-blue-400' : 'bg-white border-zinc-200 text-zinc-400 hover:text-blue-600'}`} title="Copy Setup Link">
                                 <LinkIcon size={14} />
                               </button>
                             )}
                             <button onClick={() => { setEditingInvitation(inv); setIsInvitationModalOpen(true); }} className={`p-1.5 rounded-md shadow-sm transition-colors border ${isAdminDarkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-blue-400' : 'bg-white border-zinc-200 text-zinc-400 hover:text-blue-600'}`}>
                               <Edit2 size={14} />
                             </button>
                             <button onClick={() => handleDeleteInvitation(inv.id)} className={`p-1.5 rounded-md shadow-sm transition-colors border ${isAdminDarkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-red-400' : 'bg-white border-zinc-200 text-zinc-400 hover:text-red-600'}`}>
                               <Trash2 size={14} />
                             </button>
                           </div>
                         </td>
                       </tr>
                     ))}
                     {visibleInvitations.length === 0 && (
                       <tr>
                         <td colSpan={5} className="p-8 text-center text-zinc-500">No invitations found.</td>
                       </tr>
                     )}
                   </tbody>
                 </table>
               </div>
             )}

             {activeTab === 'customers' && (
               <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                 <table className="w-full text-left text-sm">
                   <thead className="bg-zinc-50 border-b">
                     <tr>
                       <th className="p-4 font-bold text-zinc-500">Academy</th>
                       <th className="p-4 font-bold text-zinc-500">Owner</th>
                       <th className="p-4 font-bold text-zinc-500">Status</th>
                        <th className="p-4 font-bold text-zinc-500">Usage</th>
                        <th className="p-4 font-bold text-zinc-500">License</th>
                       <th className="p-4 font-bold text-zinc-500">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y">
                     {visibleCustomers.map(c => (
                       <tr key={c.id} className="hover:bg-zinc-50">
                         <td className="p-4 font-medium">{c.academyName}</td>
                         <td className="p-4 text-zinc-500">{c.ownerEmail}</td>
                         <td className="p-4">
                           <div className="flex flex-col items-start gap-1">
                             <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${c.status === 'active' ? 'bg-emerald-100 text-emerald-700' : c.status === 'trial' ? 'bg-blue-100 text-blue-700' : c.status === 'expired' ? 'bg-orange-100 text-orange-700' : c.status === 'suspended' ? 'bg-red-100 text-red-700' : 'bg-zinc-100 text-zinc-700'}`}>
                               {c.status}
                             </span>
                             {c.isDemo && (
                               <span className="inline-flex px-1.5 py-0.5 rounded border border-blue-200 bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-wider">
                                 Demo
                               </span>
                             )}
                           </div>
                         </td>
                         <td className="p-4">
                            <div className="flex flex-col gap-1">
                              <span className="text-[10px] text-zinc-400 font-bold uppercase">P: {c.playerCount || 0}</span>
                              <span className="text-[10px] text-zinc-400 font-bold uppercase">C: {c.coachCount || 0}</span>
                              <span className="text-[10px] text-zinc-400 font-bold uppercase">B: {c.branchCount || 0}</span>
                            </div>
                          </td>
                          <td className="p-4 text-xs font-mono text-zinc-500">
                            {c.licenseId ? 'Issued' : 'None'}
                          </td>
                         <td className="p-4 flex items-center gap-2">
                           <button onClick={() => { setEditingCustomer(c); setIsCustomerModalOpen(true); }} className="p-2 border rounded-lg hover:bg-zinc-100 text-zinc-600">
                             <Edit2 size={16} />
                           </button>
                           <button onClick={async () => {
                             const newStatus = c.status === 'active' ? 'suspended' : 'active';
                             await updateDoc(doc(db, 'bamCustomers', c.id), { status: newStatus });
                             await logAudit('CUSTOMER_STATUS_CHANGED', 'customer', c.id, `Changed status from ${c.status} to ${newStatus}`);
                           }} className="p-2 border rounded-lg hover:bg-zinc-100 text-zinc-600">
                             {c.status === 'active' ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
                           </button>
                           {!c.licenseId && (
                             <button onClick={() => handleIssueLicense(c.id)} className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-100">
                               Issue License
                             </button>
                           )}
                           {c.licenseId && c.status === 'trial' && (
                             <button onClick={() => handleIssueLicense(c.id)} className="px-3 py-1.5 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-lg hover:bg-emerald-100">
                               Upgrade to Active
                             </button>
                           )}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             )}

             {activeTab === 'subscriptions' && (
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
                             <td className="p-4 font-bold">${sub.price}</td>
                             <td className="p-4 text-xs font-mono">{sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : 'N/A'}</td>
                             <td className="p-4">
                               <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${sub.status === 'active' ? 'bg-emerald-100 text-emerald-700' : sub.status === 'trial' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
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
               <div className="grid md:grid-cols-2 gap-4">
                 {visiblePackages.map(p => (
                   <div key={p.id} className="border p-6 rounded-2xl shadow-sm relative group hover:border-blue-200 transition-colors">
                     <button onClick={() => { setEditingPackage(p); setIsPackageModalOpen(true); }} className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                       <Edit2 size={16} />
                     </button>
                     <h3 className="font-bold text-lg mb-1">{p.name}</h3>
                     <p className="text-sm text-zinc-500 mb-4">{p.description}</p>
                     <div className="text-2xl font-black mb-4">${p.price}<span className="text-sm text-zinc-400 font-medium">/{p.billingCycle}</span></div>
                     <div className="space-y-2 text-sm text-zinc-600">
                       <p>Max Players: <strong className="text-zinc-900">{p.maxPlayers}</strong></p>
                       <p>Max Coaches: <strong className="text-zinc-900">{p.maxCoaches}</strong></p>
                       <p>Features: <strong className="text-zinc-900">{p.enabledFeatures?.join(', ')}</strong></p>
                     </div>
                   </div>
                 ))}
               </div>
             )}

             {activeTab === 'leads' && (
               <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                 <div className="p-4 border-b bg-zinc-50 flex justify-between items-center">
                   <h2 className="font-bold">Sales Leads</h2>
                   <button onClick={() => { setEditingLead(null); setIsLeadModalOpen(true); }} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2">
                     <Plus size={16} /> Add Lead
                   </button>
                 </div>
                 <table className="w-full text-left">
                   <thead className="bg-zinc-50 border-b">
                     <tr>
                       <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Date</th>
                       <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Academy</th>
                       <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Contact</th>
                       <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Status</th>
                       <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y">
                     {visibleLeads.length === 0 ? (
                        <tr><td colSpan={5} className="p-8 text-center text-zinc-500">No leads found. Add a lead to get started.</td></tr>
                     ) : (
                     visibleLeads.sort((a,b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0)).map(l => (
                       <tr key={l.id} className="hover:bg-zinc-50">
                         <td className="p-4 text-sm whitespace-nowrap text-zinc-500">
                           {l.createdAt ? new Date(l.createdAt.toDate()).toLocaleDateString() : 'N/A'}
                         </td>
                         <td className="p-4">
                           <div className="font-bold">{l.academyName}</div>
                         </td>
                         <td className="p-4">
                           <div className="text-sm font-bold">{l.contactPerson}</div>
                           <div className="text-xs text-zinc-500 hover:underline"><a href={`mailto:${l.email}`}>{l.email}</a></div>
                           <div className="text-xs text-zinc-500">{l.phone}</div>
                         </td>
                         <td className="p-4 flex items-center gap-2">
                            <select 
                              value={l.status || 'new'} 
                              onChange={async (e) => {
                                const newStatus = e.target.value;
                                await updateDoc(doc(db, 'bamLeads', l.id), { status: newStatus });
                                await logAudit('LEAD_STATUS_CHANGED', 'lead', l.id, `Status changed to ${newStatus}`);
                              }}
                              className={`text-xs font-bold border-none rounded-lg px-3 py-1.5 focus:outline-none focus:ring-0 appearance-none cursor-pointer ${
                                l.status === 'new' ? 'bg-blue-100 text-blue-700' :
                                l.status === 'contacted' ? 'bg-yellow-100 text-yellow-700' :
                                l.status === 'converted' ? 'bg-emerald-100 text-emerald-700' :
                                'bg-zinc-100 text-zinc-700'
                              }`}
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="demo_booked">Demo Booked</option>
                              <option value="trial_started">Trial Started</option>
                              <option value="converted">Converted</option>
                              <option value="lost">Lost</option>
                            </select>
                         </td>
                         <td className="p-4">
                           <button onClick={() => { setEditingLead(l); setIsLeadModalOpen(true); }} className="p-2 border rounded hover:bg-zinc-100">
                             <Edit2 size={16} />
                           </button>
                         </td>
                       </tr>
                     )))}
                   </tbody>
                 </table>
               </div>
             )}

             {activeTab === 'licenses' && (
               <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                 <table className="w-full text-left text-sm">
                   <thead className="bg-zinc-50 border-b">
                     <tr>
                       <th className="p-4 font-bold text-zinc-500">License #</th>
                       <th className="p-4 font-bold text-zinc-500">Academy ID</th>
                       <th className="p-4 font-bold text-zinc-500">End Date</th>
                       <th className="p-4 font-bold text-zinc-500">Status</th>
                       <th className="p-4 font-bold text-zinc-500">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y">
                     {licenses.map(l => (
                       <tr key={l.id} className="hover:bg-zinc-50">
                         <td className="p-4 font-mono text-xs">{l.licenseNumber}</td>
                         <td className="p-4 text-xs text-zinc-500">
                           <div>{l.academyId}</div>
                           <div className="font-mono mt-1 opacity-50">Limits: {packages.find(p => p.id === l.packageId) ? `${packages.find(p => p.id === l.packageId)?.maxPlayers}P/${packages.find(p => p.id === l.packageId)?.maxCoaches}C/${packages.find(p => p.id === l.packageId)?.maxBranches}B` : '-'}</div>
                         </td>
                         <td className="p-4">{new Date(l.endDate).toLocaleDateString()}</td>
                         <td className="p-4">
                           <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${l.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                             {l.status}
                           </span>
                         </td>
                         <td className="p-4">
                           <button onClick={async () => {
                             const newStatus = l.status === 'active' ? 'suspended' : 'active';
                             await updateDoc(doc(db, 'bamLicenses', l.id), { status: newStatus });
                             await logAudit('LICENSE_EDITED', 'license', l.id, `Changed license status to ${newStatus}`);
                           }} className="text-xs font-bold text-blue-600 hover:underline">
                             Toggle Status
                           </button>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             )}

             {activeTab === 'support' && (
               <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                 <div className="p-4 border-b bg-zinc-50 flex justify-between items-center">
                   <h2 className="font-bold">Support Access Logs</h2>
                   <button onClick={() => setIsSupportModalOpen(true)} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2">
                     <ShieldCheck size={16} /> Enable Support Access
                   </button>
                 </div>
                 
                 {customers.filter(c => c.supportAccessEnabled).length > 0 && (
                   <div className="p-4 bg-blue-50 border-b border-blue-100">
                     <h3 className="font-bold text-blue-800 text-sm mb-3">Active Support Sessions</h3>
                     <div className="space-y-2">
                       {customers.filter(c => c.supportAccessEnabled).map(c => (
                         <div key={c.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-blue-200">
                           <div>
                             <p className="font-bold text-sm text-blue-900">{c.academyName}</p>
                             <p className="text-xs text-blue-700">Expires: {new Date(c.supportAccessExpiresAt).toLocaleString()} ({c.supportAccessMode})</p>
                           </div>
                           <button onClick={() => handleDisableSupport(c)} className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg text-xs font-bold">
                             Disable Access
                           </button>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}

                 <table className="w-full text-left text-sm">
                   <thead className="bg-zinc-50 border-b">
                     <tr>
                       <th className="p-4 font-bold text-zinc-500">Date</th>
                       <th className="p-4 font-bold text-zinc-500">Admin</th>
                       <th className="p-4 font-bold text-zinc-500">Action</th>
                       <th className="p-4 font-bold text-zinc-500">Academy</th>
                       <th className="p-4 font-bold text-zinc-500">Reason</th>
                       <th className="p-4 font-bold text-zinc-500">Expires</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y">
                     {supportLogs.length === 0 ? (
                       <tr><td colSpan={6} className="p-8 text-center text-zinc-500">No support logs found.</td></tr>
                     ) : (
                     supportLogs.sort((a,b) => (b.timestamp?.toMillis() || 0) - (a.timestamp?.toMillis() || 0)).map(l => (
                       <tr key={l.id} className="hover:bg-zinc-50">
                         <td className="p-4 whitespace-nowrap text-xs text-zinc-500">{l.timestamp?.toDate()?.toLocaleString()}</td>
                         <td className="p-4 font-medium">{l.adminEmail}</td>
                         <td className="p-4">
                           <span className="px-2 py-1 bg-zinc-100 rounded-md text-[10px] font-bold uppercase">{l.action}</span>
                         </td>
                         <td className="p-4 font-bold">{l.customerName || 'Unknown'}</td>
                         <td className="p-4 text-zinc-600">{l.reason || '-'}</td>
                         <td className="p-4 text-[10px] text-zinc-400">{l.supportAccessExpiresAt ? new Date(l.supportAccessExpiresAt).toLocaleString() : 'N/A'}</td>
                       </tr>
                     )))}
                   </tbody>
                 </table>
               </div>
             )}

             {activeTab === 'audit_logs' && (
               <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                 <div className="p-4 border-b bg-zinc-50 flex justify-between items-center">
                   <h2 className="font-bold">System Audit Logs</h2>
                 </div>
                 <table className="w-full text-left text-sm">
                   <thead className="bg-zinc-50 border-b">
                     <tr>
                       <th className="p-4 font-bold text-zinc-500">Date</th>
                       <th className="p-4 font-bold text-zinc-500">Admin</th>
                       <th className="p-4 font-bold text-zinc-500">Action</th>
                       <th className="p-4 font-bold text-zinc-500">Target Type</th>
                       <th className="p-4 font-bold text-zinc-500">Details</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y">
                     {auditLogs.sort((a,b) => (b.timestamp?.toMillis?.() || 0) - (a.timestamp?.toMillis?.() || 0)).map(l => (
                       <tr key={l.id} className="hover:bg-zinc-50">
                         <td className="p-4 whitespace-nowrap text-xs text-zinc-500">{l.timestamp?.toDate()?.toLocaleString()}</td>
                         <td className="p-4 font-medium">{l.adminEmail || l.adminId}</td>
                         <td className="p-4">
                           <span className="px-2 py-1 bg-zinc-100 rounded-md text-[10px] font-bold uppercase">{l.action}</span>
                         </td>
                         <td className="p-4 text-xs font-bold uppercase text-zinc-400">{l.targetType}</td>
                         <td className="p-4 text-zinc-600 max-w-xs truncate">{l.details}</td>
                       </tr>
                     ))}
                     {auditLogs.length === 0 && (
                       <tr><td colSpan={5} className="p-8 text-center text-zinc-500">No audit logs found.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
             )}

              {activeTab === 'versioning' && (
                <div className="space-y-6">
                  <div className="bg-white border rounded-xl shadow-sm overflow-hidden p-6 text-center">
                    <Settings className="w-12 h-12 mx-auto mb-4 text-zinc-300" />
                    <h2 className="text-xl font-bold text-zinc-700 mb-2">BAM Version Engine</h2>
                    <p className="text-sm text-zinc-500 mb-6">Manage global application versions, force updates, and publish release notes.</p>
                    <div className="flex items-center justify-center gap-4">
                      <button onClick={() => { setEditingVersion(null); setIsVersionModalOpen(true); }} className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2">
                        <Plus size={16} /> Draft New Release
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b bg-zinc-50 font-bold">Release History</div>
                    <table className="w-full text-left text-sm">
                      <thead className="bg-zinc-50 border-b">
                        <tr>
                          <th className="p-4 font-bold text-zinc-500">Version</th>
                          <th className="p-4 font-bold text-zinc-500">Force Update</th>
                          <th className="p-4 font-bold text-zinc-500">Status</th>
                          <th className="p-4 font-bold text-zinc-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {visibleVersions.map(v => (
                          <tr key={v.id} className="hover:bg-zinc-50">
                            <td className="p-4 font-mono font-medium">{v.versionNumber}</td>
                            <td className="p-4">{v.forceUpdate ? 'Yes' : 'No'}</td>
                            <td className="p-4">
                              <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${v.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                                {v.status}
                              </span>
                            </td>
                            <td className="p-4 flex gap-2">
                              <button onClick={() => { setEditingVersion(v); setIsVersionModalOpen(true); }} className="p-2 border rounded hover:bg-zinc-100">
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleDeleteVersion(v.id)} className="p-2 border rounded hover:bg-red-50 text-red-500">
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'automation' && (
                <div className="space-y-6">
                  <div className="bg-white border rounded-xl shadow-sm overflow-hidden p-6 text-center">
                    <Zap className="w-12 h-12 mx-auto mb-4 text-orange-500" />
                    <h2 className="text-xl font-bold text-zinc-700 mb-2">Automation Rules Engine</h2>
                    <p className="text-sm text-zinc-500 mb-6">Create global rules that trigger actions based on conditions across all academies.</p>
                    <div className="flex items-center justify-center gap-4">
                      <button onClick={() => { setEditingRule(null); setIsRuleModalOpen(true); }} className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2">
                        <Plus size={16} /> Create Global Rule
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b bg-zinc-50 font-bold">Active Automation Rules</div>
                    <table className="w-full text-left text-sm">
                      <thead className="bg-zinc-50 border-b">
                        <tr>
                          <th className="p-4 font-bold text-zinc-500">Identifier</th>
                          <th className="p-4 font-bold text-zinc-500">Trigger</th>
                          <th className="p-4 font-bold text-zinc-500">Action</th>
                          <th className="p-4 font-bold text-zinc-500">Status</th>
                          <th className="p-4 font-bold text-zinc-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {automationRules.map(rule => (
                          <tr key={rule.id} className="hover:bg-zinc-50">
                            <td className="p-4">
                              <div className="font-medium text-zinc-900">{rule.ruleId}</div>
                              {rule.message && <div className="text-[10px] text-zinc-500 truncate max-w-xs">{rule.message}</div>}
                            </td>
                            <td className="p-4 font-mono text-xs uppercase text-zinc-500">{rule.trigger}</td>
                            <td className="p-4">
                              <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                                rule.action === 'lock_app' ? 'bg-red-100 text-red-700' : 
                                rule.action === 'show_banner' ? 'bg-orange-100 text-orange-700' : 
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {rule.action.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-4">
                               <span className={`inline-flex items-center gap-1.5 ${rule.active ? 'text-emerald-600' : 'text-zinc-400'}`}>
                                 <div className={`w-1.5 h-1.5 rounded-full ${rule.active ? 'bg-emerald-600 animate-pulse' : 'bg-zinc-300'}`} />
                                 {rule.active ? 'Active' : 'Inactive'}
                               </span>
                            </td>
                            <td className="p-4 flex gap-2">
                              <button onClick={() => { setEditingRule(rule); setIsRuleModalOpen(true); }} className="p-2 border rounded hover:bg-zinc-100">
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleDeleteRule(rule.id)} className="p-2 border rounded hover:bg-red-50 text-red-500">
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'permissions' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-6 rounded-xl border shadow-sm">
                    <div>
                      <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Role Permissions</h2>
                      <p className="text-zinc-500 text-sm">Define global and academy-specific role permissions</p>
                    </div>
                    <button onClick={() => { setEditingPermission(null); setIsPermissionModalOpen(true); }} className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-bold flex items-center gap-2 hover:opacity-90">
                      <Plus size={16} /> Add Role
                    </button>
                  </div>
                  <div className="bg-white border rounded-xl overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-zinc-50 text-zinc-500 font-medium">
                        <tr>
                          <th className="p-4">Role Key</th>
                          <th className="p-4">Name</th>
                          <th className="p-4">Academy Override</th>
                          <th className="p-4">Type</th>
                          <th className="p-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {permissions.map((p: any) => (
                          <tr key={p.id} className="hover:bg-zinc-50 transition-colors">
                            <td className="p-4 font-mono font-bold text-zinc-800">{p.roleId}</td>
                            <td className="p-4">{p.name}</td>
                            <td className="p-4 font-mono text-zinc-600">{p.academyId || <span className="text-zinc-400 italic">None</span>}</td>
                            <td className="p-4">
                              {p.academyId ? <span className="bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded inline-block text-xs uppercase tracking-wider">Custom</span> : <span className="bg-purple-100 text-purple-700 font-bold px-2 py-1 rounded inline-block text-xs uppercase tracking-wider">Global</span>}
                            </td>
                            <td className="p-4 flex gap-2">
                              <button onClick={() => { setEditingPermission(p); setIsPermissionModalOpen(true); }} className="p-2 border rounded hover:bg-zinc-100"><Edit2 size={16}/></button>
                              <button onClick={() => handleDeletePermission(p.id)} className="p-2 border rounded hover:bg-red-50 text-red-500"><Trash2 size={16}/></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

             {activeTab === 'branding' && (
               <div className="bg-white border rounded-xl shadow-sm overflow-hidden p-6 max-w-2xl mx-auto">
                 <div className="flex items-center gap-3 mb-6">
                   <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center"><Palette size={24}/></div>
                   <div>
                     <h2 className="text-xl font-bold">BAM Global Settings</h2>
                     <p className="text-sm text-zinc-500">Manage the product identity for the BAM platform. Do not add tenant settings here.</p>
                   </div>
                 </div>
                 <form onSubmit={handleSaveBamSettings} className="space-y-6">
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Product Name Short</label>
                       <input name="productName" defaultValue={bamSettings?.productName || 'BAM'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Product Name Full</label>
                       <input name="fullName" defaultValue={bamSettings?.fullName || 'Basketball Academy Management'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Version Number</label>
                       <input name="version" defaultValue={bamSettings?.version || '1.0.0'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Release Channel</label>
                       <select name="releaseChannel" defaultValue={bamSettings?.releaseChannel || 'stable'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                         <option value="stable">Stable</option>
                         <option value="beta">Beta</option>
                       </select>
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Light Logo</label>
                       <div className="flex flex-col gap-2">
                          {bamSettings?.logoUrl && (
                            <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-lg p-2 flex items-center justify-center">
                              <img src={bamSettings.logoUrl} alt="Light Logo" className="max-h-full max-w-full object-contain" />
                            </div>
                          )}
                          <input type="hidden" name="logoUrl" defaultValue={bamSettings?.logoUrl || ''} />
                          <label className={`cursor-pointer px-4 py-3 border border-dashed rounded-xl hover:bg-zinc-50 flex items-center justify-center gap-2 ${uploading === 'light' ? 'opacity-50' : ''}`}>
                            {uploading === 'light' ? <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" /> : <Upload size={16} className="text-zinc-500" />}
                            <span className="text-sm font-medium text-zinc-600">Upload Light Logo</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'light', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Dark Logo</label>
                       <div className="flex flex-col gap-2">
                          {bamSettings?.darkLogoUrl && (
                            <div className="h-16 bg-zinc-900 rounded-lg p-2 flex items-center justify-center">
                              <img src={bamSettings.darkLogoUrl} alt="Dark Logo" className="max-h-full max-w-full object-contain" />
                            </div>
                          )}
                          <input type="hidden" name="darkLogoUrl" defaultValue={bamSettings?.darkLogoUrl || ''} />
                          <label className={`cursor-pointer px-4 py-3 border border-dashed rounded-xl hover:bg-zinc-50 flex items-center justify-center gap-2 ${uploading === 'dark' ? 'opacity-50' : ''}`}>
                            {uploading === 'dark' ? <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" /> : <Upload size={16} className="text-zinc-500" />}
                            <span className="text-sm font-medium text-zinc-600">Upload Dark Logo</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'dark', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Favicon</label>
                       <div className="flex flex-col gap-2">
                          {bamSettings?.faviconUrl && (
                            <div className="h-10 w-10 bg-zinc-100 rounded-lg p-1 flex items-center justify-center mx-auto">
                              <img src={bamSettings.faviconUrl} alt="Favicon" className="max-h-full max-w-full object-contain" />
                            </div>
                          )}
                          <input type="hidden" name="faviconUrl" defaultValue={bamSettings?.faviconUrl || ''} />
                          <label className={`cursor-pointer px-4 py-3 border border-dashed rounded-xl hover:bg-zinc-50 flex items-center justify-center gap-2 ${uploading === 'favicon' ? 'opacity-50' : ''}`}>
                            {uploading === 'favicon' ? <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" /> : <Upload size={16} className="text-zinc-500" />}
                            <span className="text-sm font-medium text-zinc-600">Upload Favicon</span>
                            <input type="file" accept="image/x-icon,image/png,image/svg+xml" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'favicon', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>
                     <div className="col-span-2 grid grid-cols-2 gap-4">
                       <div>
                         <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Primary Color</label>
                         <input type="color" name="primaryColor" defaultValue={bamSettings?.primaryColor || '#2563eb'} className="h-10 w-full p-1 border rounded-lg cursor-pointer" />
                       </div>
                       <div>
                         <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Accent Color</label>
                         <input type="color" name="accentColor" defaultValue={bamSettings?.accentColor || '#3b82f6'} className="h-10 w-full p-1 border rounded-lg cursor-pointer" />
                       </div>
                     </div>
                     <div className="col-span-2 pt-4 border-t">
                       <h3 className="font-bold text-sm mb-3">Support Contacts</h3>
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Support Email</label>
                       <input type="email" name="supportEmail" defaultValue={bamSettings?.supportEmail || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="support@example.com" />
                     </div>
                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Support Phone</label>
                       <input type="tel" name="supportPhone" defaultValue={bamSettings?.supportPhone || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="+1..." />
                     </div>
                     <div className="col-span-2">
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Website</label>
                       <input type="url" name="website" defaultValue={bamSettings?.website || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="https://..." />
                     </div>
                   </div>
                   <div className="pt-4 flex justify-end">
                     <button type="submit" className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700">
                       <Save size={16} /> Save BAM Settings
                     </button>
                   </div>
                 </form>
               </div>
             )}

             {activeTab === 'invoices' && (
                <div className="bg-white border rounded-xl shadow-sm overflow-hidden p-6">
                  <div className="text-center mb-6">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-zinc-300" />
                    <h2 className="text-xl font-bold text-zinc-700 mb-2">Invoice Management System</h2>
                    <p className="text-sm text-zinc-500 mb-6">Create invoices, record manual payments, and monitor recurring billing statuses.</p>
                    <div className="flex items-center justify-center gap-4">
                      <button onClick={() => { setEditingInvoice(null); setIsInvoiceModalOpen(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2">
                        <Plus size={16} /> Draft Invoice
                      </button>
                      <button className="px-4 py-2 bg-zinc-100 text-zinc-600 rounded-lg text-sm font-bold">
                        View Overdue
                      </button>
                    </div>
                  </div>
                  
                  <table className="w-full text-left text-sm mt-4">
                    <thead className="bg-zinc-50 border-y">
                      <tr>
                        <th className="p-4 font-bold text-zinc-500">Invoice #</th>
                        <th className="p-4 font-bold text-zinc-500">Target Academy</th>
                        <th className="p-4 font-bold text-zinc-500">Date Due</th>
                        <th className="p-4 font-bold text-zinc-500">Amount</th>
                        <th className="p-4 font-bold text-zinc-500">Status</th>
                        <th className="p-4 font-bold text-zinc-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {visibleInvoices.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-zinc-500">No invoices generated yet.</td>
                        </tr>
                      ) : (
                        visibleInvoices.map(inv => (
                          <tr key={inv.id} className="hover:bg-zinc-50">
                            <td className="p-4 font-mono text-xs">{inv.number}</td>
                            <td className="p-4 font-medium">{inv.academyName}</td>
                            <td className="p-4 text-zinc-500">{new Date(inv.dueDate).toLocaleDateString()}</td>
                            <td className="p-4 font-bold">${inv.amount}</td>
                            <td className="p-4">
                              <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : inv.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                                {inv.status}
                              </span>
                            </td>
                            <td className="p-4 flex items-center gap-2">
                              <button onClick={() => { setEditingInvoice(inv); setIsInvoiceModalOpen(true); }} className="p-2 border rounded-lg hover:bg-zinc-100 text-zinc-600">
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleDeleteInvoice(inv.id)} className="p-2 border rounded-lg hover:bg-red-50 text-red-600">
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'feature_flags' && (
                <div className="space-y-6">
                  <div className={`border rounded-[32px] overflow-hidden p-8 text-center shadow-sm transition-all ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'}`}>
                    <div className={`w-16 h-16 mx-auto mb-6 rounded-3xl flex items-center justify-center ${isAdminDarkMode ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-50 text-purple-600'}`}>
                      <ToggleLeft size={32} />
                    </div>
                    <h2 className={`text-2xl font-black tracking-tight mb-2 ${isAdminDarkMode ? 'text-white' : 'text-zinc-900'}`}>Feature Flag Center</h2>
                    <p className={`text-sm mb-8 max-w-md mx-auto ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>Manage global features, package-level overrides, and specific academy rollouts with precision.</p>
                    <div className="flex items-center justify-center gap-4">
                      <button onClick={() => { setEditingFeatureFlag(null); setIsFeatureFlagModalOpen(true); }} className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl text-sm font-black flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-purple-500/20">
                        <Plus size={18} /> Create Feature Flag
                      </button>
                    </div>
                  </div>

                  <div className={`border rounded-[32px] shadow-sm overflow-hidden transition-all ${isAdminDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'}`}>
                    <div className={`p-6 border-b font-black uppercase text-xs tracking-widest ${isAdminDarkMode ? 'bg-zinc-950/50 border-zinc-800 text-zinc-400' : 'bg-zinc-50 border-zinc-100 text-zinc-500'}`}>System Feature Flags</div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className={`border-b transition-colors ${isAdminDarkMode ? 'bg-zinc-950/30 border-zinc-800' : 'bg-zinc-50/50 border-zinc-100'}`}>
                            <th className={`p-4 font-black uppercase tracking-widest text-[10px] ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Feature</th>
                            <th className={`p-4 font-black uppercase tracking-widest text-[10px] ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Global Status</th>
                            <th className={`p-4 font-black uppercase tracking-widest text-[10px] ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Rules</th>
                            <th className={`p-4 font-black uppercase tracking-widest text-[10px] ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Actions</th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${isAdminDarkMode ? 'divide-zinc-800' : 'divide-zinc-100'}`}>
                          {featureFlags.map(flag => (
                            <tr key={flag.id} className={`transition-colors ${isAdminDarkMode ? 'hover:bg-zinc-800/30' : 'hover:bg-zinc-50/50'}`}>
                              <td className="p-4">
                                <div className={`font-black tracking-tight ${isAdminDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>{flag.name}</div>
                                <div className="text-[9px] font-black text-purple-500 uppercase tracking-widest mt-1 bg-purple-500/10 px-2 py-0.5 rounded-full inline-block">{flag.featureKey}</div>
                                {flag.description && <div className={`text-[10px] mt-1 line-clamp-1 ${isAdminDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>{flag.description}</div>}
                              </td>
                              <td className="p-4">
                                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase transition-all ${
                                  flag.globalEnabled 
                                    ? (isAdminDarkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600')
                                    : (isAdminDarkMode ? 'bg-zinc-800 text-zinc-500' : 'bg-zinc-100 text-zinc-400')
                                }`}>
                                  <div className={`w-1.5 h-1.5 rounded-full ${flag.globalEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'}`} />
                                  {flag.globalEnabled ? 'Active' : 'Halted'}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="flex flex-col gap-1.5">
                                  {flag.packageOverrides && Object.keys(flag.packageOverrides).length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                      <div className={`w-1 h-1 rounded-full ${isAdminDarkMode ? 'bg-indigo-400' : 'bg-indigo-500'}`} />
                                      <span className={`text-[10px] font-bold ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
                                        <span className="font-black uppercase text-[8px] mr-1">Tiers:</span>
                                        {Object.keys(flag.packageOverrides).length}
                                      </span>
                                    </div>
                                  )}
                                  {flag.academyOverrides && Object.keys(flag.academyOverrides).length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                      <div className={`w-1 h-1 rounded-full ${isAdminDarkMode ? 'bg-amber-400' : 'bg-amber-500'}`} />
                                      <span className={`text-[10px] font-bold ${isAdminDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
                                        <span className="font-black uppercase text-[8px] mr-1">Direct:</span>
                                        {Object.keys(flag.academyOverrides).length}
                                      </span>
                                    </div>
                                  )}
                                  {!flag.packageOverrides && !flag.academyOverrides && <span className="text-[10px] text-zinc-400 italic">No overrides</span>}
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex gap-1">
                                  <button onClick={() => { setEditingFeatureFlag(flag); setIsFeatureFlagModalOpen(true); }} className={`p-2 rounded-xl transition-all ${isAdminDarkMode ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white' : 'bg-zinc-50 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'}`}>
                                    <Edit2 size={14} />
                                  </button>
                                  <button onClick={() => handleDeleteFeatureFlag(flag.id)} className={`p-2 rounded-xl transition-all ${isAdminDarkMode ? 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-500 hover:bg-red-100'}`}>
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {featureFlags.length === 0 && (
                            <tr><td colSpan={4} className="p-12 text-center text-zinc-500 font-bold uppercase tracking-widest text-[10px]">No feature flags defined.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

             {activeTab === 'announcements' && (
                <div className="bg-white border rounded-xl shadow-sm overflow-hidden p-6">
                  <div className="text-center mb-6">
                    <Bell className="w-12 h-12 mx-auto mb-4 text-zinc-300" />
                    <h2 className="text-xl font-bold text-zinc-700 mb-2">SaaS Notifications Center</h2>
                    <p className="text-sm text-zinc-500 mb-6">Create announcements and target all / selected customers.</p>
                    <div className="flex items-center justify-center gap-4">
                      <button onClick={() => { setEditingAnnouncement(null); setIsAnnouncementModalOpen(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2">
                        <Plus size={16} /> Broadcast Announcement
                      </button>
                    </div>
                  </div>
                  
                  <table className="w-full text-left text-sm mt-4">
                    <thead className="bg-zinc-50 border-y">
                      <tr>
                        <th className="p-4 font-bold text-zinc-500">Date</th>
                        <th className="p-4 font-bold text-zinc-500">Title</th>
                        <th className="p-4 font-bold text-zinc-500">Target</th>
                        <th className="p-4 font-bold text-zinc-500">Status</th>
                        <th className="p-4 font-bold text-zinc-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {visibleAnnouncements.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-zinc-500">No announcements generated yet.</td>
                        </tr>
                      ) : (
                        visibleAnnouncements.map(ann => (
                          <tr key={ann.id} className="hover:bg-zinc-50">
                            <td className="p-4 text-zinc-500">{ann.createdAt?.toDate().toLocaleDateString() || 'N/A'}</td>
                            <td className="p-4 font-medium">{ann.title}</td>
                            <td className="p-4 text-xs font-mono text-zinc-500">{ann.target || 'ALL'}</td>
                            <td className="p-4">
                              <span className={`inline-flex px-2 py-1 rounded-full text-[10px] font-bold uppercase ${ann.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-700'}`}>
                                {ann.status || 'draft'}
                              </span>
                            </td>
                            <td className="p-4 flex items-center gap-2">
                              <button onClick={() => { setEditingAnnouncement(ann); setIsAnnouncementModalOpen(true); }} className="p-2 border rounded-lg hover:bg-zinc-100 text-zinc-600">
                                <Edit2 size={16} />
                              </button>
                              <button onClick={() => handleDeleteAnnouncement(ann.id)} className="p-2 border rounded-lg hover:bg-red-50 text-red-600">
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
          </div>
        </div>
      </main>

      <AnimatePresence>
        {isSupportModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">Enable Support Access</h2>
                <button onClick={() => setIsSupportModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleEnableSupport} className="p-6 overflow-y-auto space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Target Academy</label>
                  <select onChange={(e) => setSelectedSupportCustomer(customers.find(c => c.id === e.target.value))} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                     <option value="" disabled selected>Select Academy</option>
                     {customers.map(c => <option key={c.id} value={c.id}>{c.academyName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Reason</label>
                  <input name="reason" required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="E.g., investigating issue #1234" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Mode</label>
                  <select name="mode" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="view_only">View Only (Read-only access)</option>
                    <option value="assist">Assist (Write access)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Duration (Hours)</label>
                  <input type="number" name="hours" min="1" max="72" defaultValue="2" required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsSupportModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold">Enable Access</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
        {isLeadModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingLead ? 'Edit Lead' : 'Add Lead'}</h2>
                <div className="flex items-center gap-2">
                  {editingLead && editingLead.status !== 'converted' && (
                    <button onClick={() => handleConvertLead(editingLead)} className="px-3 py-1 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-lg text-xs font-bold">
                      Convert to Customer
                    </button>
                  )}
                  <button onClick={() => setIsLeadModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
                </div>
              </div>
              <form onSubmit={handleSaveLead} className="p-6 overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Academy Name</label>
                    <input name="academyName" defaultValue={editingLead?.academyName || ''} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Contact Person</label>
                    <input name="contactPerson" defaultValue={editingLead?.contactPerson || ''} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Email</label>
                    <input type="email" name="email" defaultValue={editingLead?.email || ''} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Phone</label>
                    <input name="phone" defaultValue={editingLead?.phone || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Country</label>
                    <input name="country" defaultValue={editingLead?.country || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">City</label>
                    <input name="city" defaultValue={editingLead?.city || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Source</label>
                    <input name="source" defaultValue={editingLead?.source || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="e.g. Website, LinkedIn" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Status</label>
                    <select name="leadStatus" defaultValue={editingLead?.status || 'new'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="demo_booked">Demo Booked</option>
                      <option value="trial_started">Trial Started</option>
                      <option value="converted">Converted</option>
                      <option value="lost">Lost</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Notes</label>
                  <textarea name="notes" defaultValue={editingLead?.notes || ''} rows={4} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"></textarea>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Next Follow-Up Date</label>
                  <input type="date" name="nextFollowUpDate" defaultValue={editingLead?.nextFollowUpDate || ''} className="w-half p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsLeadModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold">Save Lead</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
        {isInvoiceModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingInvoice ? 'Edit Invoice' : 'Draft Invoice'}</h2>
                <button onClick={() => setIsInvoiceModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveInvoice} className="p-6 overflow-y-auto space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Invoice Number</label>
                  <input name="invoiceNumber" defaultValue={editingInvoice?.number || `INV-${Math.random().toString(36).substr(2, 6).toUpperCase()}`} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Target Academy</label>
                  <select name="academyName" defaultValue={editingInvoice?.academyName || ''} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                     <option value="" disabled>Select Academy</option>
                     {customers.map(c => <option key={c.id} value={c.academyName}>{c.academyName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Amount ($)</label>
                  <input type="number" step="0.01" name="amount" defaultValue={editingInvoice?.amount || 0} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Due Date</label>
                  <input type="date" name="dueDate" defaultValue={editingInvoice?.dueDate || new Date().toISOString().split('T')[0]} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Status</label>
                  <select name="status" defaultValue={editingInvoice?.status || 'unpaid'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsInvoiceModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> {editingInvoice ? 'Update' : 'Draft'} Invoice</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {isAnnouncementModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingAnnouncement ? 'Edit Announcement' : 'Broadcast Announcement'}</h2>
                <button onClick={() => setIsAnnouncementModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveAnnouncement} className="p-6 overflow-y-auto space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Title</label>
                  <input name="annTitle" defaultValue={editingAnnouncement?.title || ''} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Content</label>
                  <textarea name="content" defaultValue={editingAnnouncement?.content || ''} required rows={5} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm" placeholder="Markdown supported..." />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Target Audience</label>
                  <select name="target" defaultValue={editingAnnouncement?.target || 'ALL'} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                     <option value="ALL">All Customers</option>
                     {packages.map(p => <option key={p.id} value={`PACKAGE_${p.id}`}>Package: {p.name}</option>)}
                     {customers.map(c => <option key={c.id} value={`ACADEMY_${c.id}`}>Academy: {c.academyName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Status</label>
                  <select name="status" defaultValue={editingAnnouncement?.status || 'draft'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsAnnouncementModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> Broadcast</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {isSubscriptionModalOpen && (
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingPackage ? 'Edit Package' : 'Create Package'}</h2>
                <button onClick={() => setIsPackageModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSavePackage} className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Package Name</label>
                    <input name="pkgName" defaultValue={editingPackage?.name || ''} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Description</label>
                    <input name="description" defaultValue={editingPackage?.description || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Price</label>
                    <input type="number" step="0.01" name="price" defaultValue={editingPackage?.price || 0} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Billing Cycle</label>
                    <select name="billingCycle" defaultValue={editingPackage?.billingCycle || 'monthly'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Max Players</label>
                    <input type="number" name="maxPlayers" defaultValue={editingPackage?.maxPlayers || 0} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Max Coaches</label>
                    <input type="number" name="maxCoaches" defaultValue={editingPackage?.maxCoaches || 0} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Max Branches</label>
                    <input type="number" name="maxBranches" defaultValue={editingPackage?.maxBranches || 0} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-3">Features</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['merchandise', 'payroll', 'practicePlans', 'events', 'reports', 'whatsapp', 'coachPortal', 'technical', 'exports', 'advancedBranding'].map(feature => (
                      <label key={feature} className="flex items-center gap-2 text-sm font-medium">
                        <input type="checkbox" name="features" value={feature} defaultChecked={editingPackage?.enabledFeatures?.includes(feature)} className="rounded" />
                        {feature}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t flex justify-between">
                  {editingPackage && (
                    <button type="button" onClick={() => handleDeletePackage(editingPackage.id)} className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-bold">Delete Package</button>
                  )}
                  <div className="flex gap-2 ml-auto">
                    <button type="button" onClick={() => setIsPackageModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> Save Package</button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {isInvitationModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-500" />
                  {editingInvitation ? 'Edit Invitation' : 'Generate Setup Link'}
                </h2>
                <button onClick={() => setIsInvitationModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSaveInvitation} className="p-6 space-y-5 overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">First Name</label>
                    <input type="text" name="firstName" defaultValue={editingInvitation?.firstName} required className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Last Name</label>
                    <input type="text" name="lastName" defaultValue={editingInvitation?.lastName} required className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Email Address</label>
                  <input type="email" name="email" defaultValue={editingInvitation?.email} required className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm" />
                  <p className="text-[10px] text-zinc-500 mt-1">This will be their initial super-admin login.</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Assigned Package</label>
                    <select name="packageId" defaultValue={editingInvitation?.packageId || (packages[0]?.id)} className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm">
                      {packages.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Link Expires In (Days)</label>
                    <input type="number" name="expiresDays" defaultValue={7} min="1" max="30" required className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-zinc-100">
                  <button type="button" onClick={() => setIsInvitationModalOpen(false)} className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg font-medium text-sm transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 font-medium text-sm transition-colors">
                    <Save size={16} /> {editingInvitation ? 'Save Changes' : 'Generate Link'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {isCustomerModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingCustomer ? 'Edit Customer' : 'Add Customer'}</h2>
                <button onClick={() => setIsCustomerModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveCustomer} className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Academy Name</label>
                    <input name="academyName" defaultValue={editingCustomer?.academyName || ''} required className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Owner Name</label>
                    <input name="ownerName" defaultValue={editingCustomer?.ownerName || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Owner Email</label>
                    <input name="ownerEmail" defaultValue={editingCustomer?.ownerEmail || ''} required type="email" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Phone</label>
                    <input name="phone" defaultValue={editingCustomer?.phone || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Country</label>
                    <input name="country" defaultValue={editingCustomer?.country || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">City</label>
                    <input name="city" defaultValue={editingCustomer?.city || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Status</label>
                    <select name="status" defaultValue={editingCustomer?.status || 'trial'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="trial">Trial</option>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Package</label>
                    <select name="packageId" defaultValue={editingCustomer?.packageId || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="">No Package</option>
                      {packages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm font-bold text-blue-600">
                      <input type="checkbox" name="isDemo" defaultChecked={editingCustomer?.isDemo} className="rounded text-blue-600 focus:ring-blue-500" />
                      Demo Account Bypass
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Demo Expiry (Optional)</label>
                    <input type="date" name="demoExpirationDate" defaultValue={editingCustomer?.demoExpirationDate ? new Date(editingCustomer.demoExpirationDate).toISOString().split('T')[0] : ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm" />
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" name="setupComplete" defaultChecked={editingCustomer?.setupComplete} className="rounded" />
                    Setup Complete
                  </label>
                  {!editingCustomer && (
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <input type="checkbox" name="generateLicense" defaultChecked={true} className="rounded" />
                      Auto-generate Trial License
                    </label>
                  )}
                </div>

                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsCustomerModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> {editingCustomer ? 'Update' : 'Create'}</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
        {isFeatureFlagModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingFeatureFlag ? 'Edit Feature Flag' : 'Create Feature Flag'}</h2>
                <button onClick={() => setIsFeatureFlagModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveFeatureFlag} className="p-6 overflow-y-auto space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Feature Key</label>
                  <input name="featureKey" defaultValue={editingFeatureFlag?.featureKey || ''} required placeholder="e.g. REPORTS_V2" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Name</label>
                  <input name="flagName" defaultValue={editingFeatureFlag?.name || ''} required placeholder="e.g. Advanced Reports" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Description</label>
                  <textarea name="description" defaultValue={editingFeatureFlag?.description || ''} rows={2} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 resize-none text-sm" placeholder="What does this feature do?" />
                </div>

                <div className="flex gap-4 items-center p-4 bg-zinc-50 rounded-xl border">
                  <label className="flex items-center gap-2 text-sm font-bold">
                    <input type="checkbox" name="globalEnabled" defaultChecked={editingFeatureFlag ? editingFeatureFlag.globalEnabled : false} className="rounded text-purple-600 focus:ring-purple-500" />
                    Enabled Globally
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Package Overrides</label>
                  <input name="packageOverrides" defaultValue={editingFeatureFlag?.packageOverrides ? Object.entries(editingFeatureFlag.packageOverrides).map(([k, v]) => `${k}=${v}`).join(', ') : ''} placeholder="e.g. pkg_pro=true, pkg_basic=false" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm" />
                  <p className="text-[10px] text-zinc-500 mt-1">Format: packageId=true|false (comma separated)</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Academy Overrides</label>
                  <input name="academyOverrides" defaultValue={editingFeatureFlag?.academyOverrides ? Object.entries(editingFeatureFlag.academyOverrides).map(([k, v]) => `${k}=${v}`).join(', ') : ''} placeholder="e.g. acad_123=true, acad_456=false" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm" />
                  <p className="text-[10px] text-zinc-500 mt-1">Format: customerId=true|false (comma separated)</p>
                </div>

                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsFeatureFlagModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> Save Flag</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
        {isPermissionModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingPermission ? 'Edit Role Permission' : 'Create Role Permission'}</h2>
                <button onClick={() => setIsPermissionModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSavePermission} className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Role Key (ID)</label>
                    <input name="roleId" defaultValue={editingPermission?.roleId || ''} required placeholder="e.g. academy_admin, coach" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Role Name</label>
                    <input name="roleName" defaultValue={editingPermission?.name || ''} required placeholder="e.g. Academy Administrator" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 text-sm" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Academy Override (Optional)</label>
                    <input name="academyId" defaultValue={editingPermission?.academyId || ''} placeholder="Leave blank for global. Or enter customerId." className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm" />
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-zinc-800 border-b pb-2 mb-4">Module Permissions</h3>
                  <div className="space-y-4">
                    {['players', 'sessions', 'finances', 'reports', 'settings'].map(mod => {
                      const perms = editingPermission?.permissions?.[mod] || { view: false, create: false, edit: false, delete: false };
                      return (
                        <div key={mod} className="flex flex-col gap-2 p-3 bg-zinc-50 rounded-xl border">
                          <h4 className="font-bold capitalize text-sm">{mod}</h4>
                          <div className="flex gap-4">
                            {['view', 'create', 'edit', 'delete'].map(action => (
                              <label key={action} className="flex items-center gap-1.5 text-sm cursor-pointer">
                                <input type="checkbox" name={`${mod}_${action}`} defaultChecked={perms[action]} className="rounded text-purple-600 focus:ring-purple-500" />
                                <span className="capitalize">{action}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsPermissionModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> Save Permissions</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
        {isRuleModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingRule ? 'Edit Rule' : 'Create Automation Rule'}</h2>
                <button onClick={() => setIsRuleModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveAutomationRule} className="p-6 overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Rule ID</label>
                    <input name="ruleIdentifier" defaultValue={editingRule?.ruleId || ''} required placeholder="e.g. TRIAL_EXPIRE_REMINDER" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Trigger</label>
                    <select name="trigger" defaultValue={editingRule?.trigger || 'on_login'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="on_login">On Login</option>
                      <option value="on_action">On Action</option>
                      <option value="periodic">Periodic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Action</label>
                    <select name="action" defaultValue={editingRule?.action || 'show_banner'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="show_banner">Show Banner</option>
                      <option value="lock_app">Lock App</option>
                      <option value="log_event">Log Event</option>
                      <option value="trigger_notification">Trigger Notification</option>
                      <option value="flag_academy">Flag Academy</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Priority</label>
                    <input type="number" name="priority" defaultValue={editingRule?.priority || 0} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Condition (Internal Key)</label>
                  <input name="condition" defaultValue={editingRule?.condition || ''} placeholder="e.g. usage_over_80 or sub_ending_3" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Banner Message (Optional)</label>
                  <textarea name="message" defaultValue={editingRule?.message || ''} rows={3} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 resize-none text-sm" placeholder="Message shown to user..." />
                </div>

                <div className="flex gap-4 items-center">
                  <label className="flex items-center gap-2 text-sm font-bold">
                    <input type="checkbox" name="active" defaultChecked={editingRule ? editingRule.active : true} className="rounded" />
                    Rule is Active
                  </label>
                </div>

                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsRuleModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> Save Rule</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
        {isVersionModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 border-b flex justify-between items-center bg-zinc-50 shrink-0">
                <h2 className="text-xl font-bold">{editingVersion ? 'Edit Version' : 'Draft Version'}</h2>
                <button onClick={() => setIsVersionModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full"><X size={20} /></button>
              </div>
              <form onSubmit={handleSaveVersion} className="p-6 overflow-y-auto space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Version Number</label>
                  <input name="versionNumber" defaultValue={editingVersion?.versionNumber || ''} required placeholder="e.g. 1.2.0" className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Release Notes</label>
                  <textarea name="releaseNotes" defaultValue={editingVersion?.releaseNotes || ''} required rows={5} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 resize-none" placeholder="What's new in this version..." />
                </div>
                <div className="flex gap-4 items-center">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" name="forceUpdate" defaultChecked={editingVersion?.forceUpdate || false} className="rounded" />
                    Require users to update (Force Update)
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Status</label>
                  <select name="status" defaultValue={editingVersion?.status || 'draft'} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div className="pt-4 border-t flex justify-end gap-2">
                  <button type="button" onClick={() => setIsVersionModalOpen(false)} className="px-4 py-2 hover:bg-zinc-100 rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold flex items-center gap-2"><Save size={16} /> Save</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

