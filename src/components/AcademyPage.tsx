import React, { useState, useEffect, useRef, lazy, Suspense, useDeferredValue } from 'react';
import { collection, onSnapshot, query, doc, getDoc, getDocs, where, limit, runTransaction, increment, serverTimestamp, writeBatch, documentId, orderBy } from 'firebase/firestore';
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, firebaseConfig, storage } from '../firebase';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { useFirebase } from '../contexts/FirebaseContext';
import { useAcademyData } from '../contexts/AcademyDataContext';
import { ArrowLeft, Users, UserPlus, Calendar, DollarSign, ShoppingBag, BarChart3, Plus, Trash2, Edit2, Check, X, UserCog, Sun, Moon, LogOut, BookOpenText, PartyPopper, FolderOpen, FileText, Video, Presentation, Clock, MapPin, User, ShieldCheck, CheckCircle, Search, Trophy, Activity, Phone, Package, AlertCircle, Shield, TrendingUp, XCircle, Minus, ChevronRight, ShieldAlert, Box, ClipboardList, Truck, AlertTriangle, Zap, Settings2, PlusCircle, LayoutGrid, Table as TableIcon, List, MessageSquare, Share2, ExternalLink, Send, Lock, Rocket, Mail, ArrowRight, Download, FileSpreadsheet , Bell, ToggleLeft, Save, Loader2, RefreshCw, Building2, Eye } from "lucide-react";
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { AcademySidebar } from './academy/AcademySidebar';
import { SetupWizard } from './SetupWizard';
import { WhatsAppGroup } from '../types';
import { BAMLogo, BAM_SHORT_NAME } from './BAMLogo';

const uploadFile = async (file: File, path: string) => {
  if (!file) return '';
  try {
    const fileRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(fileRef, file);
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        uploadTask.cancel();
        reject(new Error('Firebase Storage timeout'));
      }, 120000);
      
      uploadTask.on('state_changed', 
        null, 
        (error) => {
          clearTimeout(timer);
          reject(error);
        },
        () => {
          clearTimeout(timer);
          resolve();
        }
      );
    });
    return await getDownloadURL(fileRef);
  } catch (error) {
    console.error("Storage upload failed.", error);
    toast.error(`File ${file.name} failed to upload.`);
    throw error;
  }
};

const AcademyCalendar = lazy(() => import('./AcademyCalendar').then(m => ({ default: m.AcademyCalendar })));
const DashboardTab = lazy(() => import('./tabs/DashboardTab').then(m => ({ default: m.DashboardTab })));
const InvoiceManager = lazy(() => import('./accounting/InvoiceManager').then(m => ({ default: m.InvoiceManager })));
const ReportsPage = lazy(() => import('./ReportsPage').then(m => ({ default: m.ReportsPage })));
const SettingsPage = lazy(() => import('./SettingsPage').then(m => ({ default: m.SettingsPage })));
const UserManagement = lazy(() => import('./UserManagement').then(m => ({ default: m.UserManagement })));
const CoachPayroll = lazy(() => import('./CoachPayroll').then(m => ({ default: m.CoachPayroll })));
const PracticePlansReview = lazy(() => import('./technical/PracticePlansReview').then(m => ({ default: m.PracticePlansReview })));
const TechDirectorPortal = lazy(() => import('./TechDirectorPortal'));
const CoachPortal = lazy(() => import('./CoachPortal').then(m => ({ default: m.CoachPortal })));
const ClientPortal = lazy(() => import('./ClientPortal'));
const SharedFolder = lazy(() => import('./technical/SharedFolder'));
const PracticalFile = lazy(() => import('./technical/PracticalFile'));
const OnlineMeeting = lazy(() => import('./technical/OnlineMeeting'));
const SeminarSetup = lazy(() => import('./technical/SeminarSetup'));
const AgeCategories = lazy(() => import('./technical/AgeCategories'));
import { AcademyModals } from './academy/AcademyModals';
const TechnicalTab = React.lazy(() => import('../components/technical/TechnicalTab').then(m => ({ default: m.TechnicalTab })));
const AccountingTab = React.lazy(() => import('../features/accounting/AccountingTab').then(m => ({ default: m.AccountingTab })));
const MerchandiseTab = React.lazy(() => import('../features/merchandise/MerchandiseTab').then(m => ({ default: m.MerchandiseTab })));
const EventsTab = React.lazy(() => import('../features/events/EventsTab').then(m => ({ default: m.EventsTab })));
const FeatureFlagsTab = React.lazy(() => import('../components/academy/FeatureFlagsTab').then(m => ({ default: m.FeatureFlagsTab })));
const StaffTab = React.lazy(() => import('../features/staff/StaffTab').then(m => ({ default: m.StaffTab })));
const BranchesTab = React.lazy(() => import('../features/branches/BranchesTab').then(m => ({ default: m.BranchesTab })));
const CoachesTab = React.lazy(() => import('../features/coaches/CoachesTab').then(m => ({ default: m.CoachesTab })));
const TeamsTab = React.lazy(() => import('../features/teams/TeamsTab').then(m => ({ default: m.TeamsTab })));
const ClassesTab = React.lazy(() => import('../features/classes/ClassesTab').then(m => ({ default: m.ClassesTab })));
const PlayersTab = lazy(() => import('../features/players/PlayersTab').then(m => ({ default: m.PlayersTab })));

import { addDoc, updateDoc, deleteDoc, setDoc } from '../utils/audit';

// Types
import {
  Coach, Team, Player, ClassSession, Attendance, Payment, Supplier, Merchandise,
  MerchOrder, AppNotification, AutomationRule, BAMInvoice, BranchCourt, Branch,
  Staff, AcademyEvent, AcademyGame, AcademyMeeting, AcademySeminar, AcademyExpense,
  OperationType, FirestoreErrorInfo
} from '../types/academy';

const processExportData = (data: any[]) => {
  return data.map(item => {
    const flat: any = {};
    Object.keys(item).forEach(k => {
      const val = item[k];
      if (val === null || val === undefined) {
        flat[k] = '';
      } else if (typeof val === 'object') {
        if (val.toMillis) {
          flat[k] = new Date(val.toMillis()).toISOString();
        } else if (Array.isArray(val)) {
          flat[k] = val.map(v => typeof v === 'object' ? '[Object]' : String(v)).join(', ');
        } else {
          try {
            flat[k] = JSON.stringify(val);
          } catch(e) {
            flat[k] = '[Complex Object]';
          }
        }
      } else {
        flat[k] = String(val);
      }
    });
    return flat;
  });
};

const generateCSV = (data: any[], fileName: string) => {
  if (!data || !data.length) return;
  const flatData = processExportData(data);
  const keys = Array.from(new Set(flatData.flatMap(Object.keys)));
  const csvContent = [
    keys.join(','),
    ...flatData.map(row => keys.map(k => `"${String(row[k] || '').replace(/"/g, '""')}"`).join(','))
  ].join('\
');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', fileName + '.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const generateXLS = async (data: any[], fileName: string) => {
  if (!data || !data.length) return;
  const XLSX = await import('xlsx');
  const flatData = processExportData(data);
  const worksheet = XLSX.utils.json_to_sheet(flatData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  XLSX.writeFile(workbook, fileName + '.xlsx');
};

const generatePDF = async (data: any[], title: string, fileName: string) => {
  if (!data || !data.length) return;
  const jsPDF = (await import('jspdf')).default;
  const autoTable = (await import('jspdf-autotable')).default;
  const doc = new jsPDF();
  const flatData = processExportData(data);

  // Limit columns to max 8 for PDF readability
  const allKeys = Array.from(new Set(flatData.flatMap(Object.keys)));
  const keys = allKeys.slice(0, 8);
  const tableData = flatData.map(row => keys.map(k => row[k]));
  
  doc.text(title, 14, 15);
  autoTable(doc, {
    head: [keys],
    body: tableData,
    startY: 20,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [249, 115, 22] } // orange-500
  });
  doc.save(fileName + '.pdf');
};

export default function AcademyPage() {
  const { currentUser, login, logout, userData, isAuthReady } = useFirebase();

  const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
    console.error('Firestore Error:', error, operationType, path);
    toast.error(`Error loading data (${path}). Please check permissions.`);
  };
  
  const [clientLicense, setClientLicense] = useState<any>(null);
  const [clientCustomer, setClientCustomer] = useState<any>(null);
  const [clientPackage, setClientPackage] = useState<any>(null);
  const [licenseChecking, setLicenseChecking] = useState(true);

  // We consider an academy locked if the status requires a lock or trial has expired
  const isAcademyLocked = () => {
    // If BAM support mode is active, prevent lockouts for support personnel
    if (userData?.role === 'bam_super_admin' || userData?.role === 'bam_support') return false;

    if (clientCustomer?.status === 'suspended' || clientCustomer?.status === 'archived') return true;

    if (clientCustomer?.isDemo) {
      if (clientCustomer.demoExpirationDate && new Date() > new Date(clientCustomer.demoExpirationDate)) return true;
      return false;
    }

    if (!clientLicense) return true;

    if (clientLicense.status === 'suspended' || clientLicense.status === 'revoked') return true;
    if (clientLicense.status === 'trial' && new Date() > new Date(clientLicense.trialEndDate)) return true;
    if (clientLicense.status === 'active' && clientLicense.endDate && new Date() > new Date(clientLicense.endDate)) return true;
    
    return false;
  };

  const lockReason = () => {
    if (clientCustomer?.status === 'archived' || clientCustomer?.status === 'suspended') return clientCustomer.status;
    
    if (clientCustomer?.isDemo) {
      if (clientCustomer.demoExpirationDate && new Date(clientCustomer.demoExpirationDate) < new Date()) return 'demo_expired';
      return 'none';
    }

    if (!clientLicense) return 'missing_license';

    if (clientLicense.status === 'suspended' || clientLicense.status === 'revoked') return clientLicense.status;
    
    if (clientLicense.status === 'trial' && new Date() > new Date(clientLicense.trialEndDate)) return 'trial_expired';
    if (clientLicense.status === 'active' && clientLicense.endDate && new Date() > new Date(clientLicense.endDate)) return 'license_expired';
    
    return clientLicense.status;
  };

  const getTrialDaysRemaining = () => {
    if (!clientLicense || clientLicense.status !== 'trial' || !clientLicense.trialEndDate) return null;
    const now = new Date();
    const end = new Date(clientLicense.trialEndDate);
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  useEffect(() => {
    let isMounted = true;
    
    // Support Mode logic: If Super Admin, check for supportCustomerId override
    const isSuperAdmin = userData?.role === 'bam_super_admin' || userData?.role === 'bam_support';
    const supportId = isSuperAdmin ? localStorage.getItem('bam_support_customer_id') : null;
    const activeCustomerId = userData?.customerId || supportId;

    if (!activeCustomerId && !isSuperAdmin) {
      setLicenseChecking(false);
      return;
    }

    const q = activeCustomerId 
      ? query(collection(db, 'bamCustomers'), where(documentId(), '==', activeCustomerId))
      : query(collection(db, 'bamCustomers'), limit(1)); // Default to first for global admin if none selected

    const unsub = onSnapshot(q, async (snap) => {
      if (!isMounted) return;
      if (snap.empty) {
        setClientCustomer(null);
        setClientLicense(null);
        setClientPackage(null);
        setLicenseChecking(false);
      } else {
        const customer = { id: snap.docs[0].id, ...snap.docs[0].data() } as any;
        setClientCustomer(customer);
        
        let fetchedLicense = null;
        if (customer.licenseId) {
          try {
            const licDoc = await getDoc(doc(db, 'bamLicenses', customer.licenseId));
            if (licDoc.exists()) fetchedLicense = licDoc.data();
          } catch (e) {
            console.error('Error fetching license', e);
          }
        }
        setClientLicense(fetchedLicense);

        let fetchedPackage = null;
        if (customer.packageId) {
          try {
            const pkgDoc = await getDoc(doc(db, 'bamPackages', customer.packageId));
            if (pkgDoc.exists()) fetchedPackage = { id: pkgDoc.id, ...pkgDoc.data() };
          } catch (e) {
            console.error('Error fetching package', e);
          }
        }
        setClientPackage(fetchedPackage);
        setLicenseChecking(false);
      }
    }, (error) => {
      console.error('Failed to load bamCustomers:', error);
      if (isMounted) setLicenseChecking(false);
    });

    

  return () => {
      isMounted = false;
      unsub();
    };
  }, []);


  const [activeTab, setActiveTab] = useState<'dashboard' | 'coaches' | 'teams' | 'players' | 'classes' | 'calendar' | 'accounting' | 'merchandise' | 'branches' | 'staff' | 'settings' | 'technical' | 'events' | 'users' | 'featureFlags' | 'coachPortal' | 'techPortal' | 'clientPortal'>('dashboard');
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const isAnyFormDirty = () => {
    const isEditing = !!editingItem;
    
    if (showAddPlayer) {
      const form = document.querySelector('form');
      if (form) {
        const formData = new FormData(form);
        if (isEditing) {
          return formData.get('firstName') !== (editingItem.firstName || '') || 
                 formData.get('lastName') !== (editingItem.lastName || '') ||
                 formData.get('primaryPhone') !== (editingItem.primaryPhone || '');
        }
        return !!(formData.get('firstName') || formData.get('lastName') || formData.get('primaryPhone'));
      }
    }

    if (showAddCoach || showAddStaff) {
      const form = document.querySelector('form');
      if (form) {
        const formData = new FormData(form);
        if (isEditing) {
          return formData.get('firstName') !== (editingItem.firstName || '') || 
                 formData.get('lastName') !== (editingItem.lastName || '');
        }
        return !!(formData.get('firstName') || formData.get('lastName') || formData.get('email'));
      }
    }

    if (showAddTeam) {
      const form = document.querySelector('form');
      if (form) {
        const formData = new FormData(form);
        if (isEditing) return formData.get('name') !== (editingItem.name || '');
        return !!formData.get('name');
      }
    }

    if (showAddBranch) {
      const form = document.querySelector('form');
      if (form) {
        const formData = new FormData(form);
        if (isEditing) return formData.get('name') !== (editingItem.name || '');
        return !!(formData.get('name') || formData.get('city'));
      }
    }

    if (showAddEvent) {
      const form = document.querySelector('form');
      if (form) {
        const formData = new FormData(form);
        if (isEditing) return formData.get('title') !== (editingItem.title || '');
        return !!formData.get('title');
      }
    }

    if (showAddPayment || showAddExpense || showAddMerch || showAddSupplier) {
      const form = document.querySelector('form');
      if (form) return true; // These forms often have immediate selections/values
    }

    return false;
  };

  const handleTabChange = (newTab: string) => {
    if (newTab === activeTab) return;

    // Check if any form-like state is currently open
    const isFormOpen = showAddPlayer || showAddCoach || showAddStaff || showAddTeam || showAddClass || showAddGame || showAddPayment || showAddExpense || showAddMerch || showAddSupplier || showAddBranch || showAddEvent;
    
    if (isFormOpen && isAnyFormDirty()) {
      if (!window.confirm("You have unsaved changes in your open form. Are you sure you want to navigate away and lose them?")) {
        return;
      }
    }

    // Reset all forms and switch
    setShowAddPlayer(false);
    setShowAddCoach(false);
    setShowAddStaff(false);
    setShowAddTeam(false);
    setShowAddClass(false);
    setShowAddGame(false);
    setShowAddPayment(false);
    setShowAddExpense(false);
    setShowAddMerch(false);
    setShowAddSupplier(false);
    setShowAddBranch(false);
    setShowAddEvent(false);
    setEditingItem(null);
    setActiveTab(newTab as any);
  };

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);
  const [academyTitle, setAcademyTitle] = useState('My Academy');
  const [academyPhoto, setAcademyPhoto] = useState<string | null>(null);
  const [buttonColorLight, setButtonColorLight] = useState(() => localStorage.getItem('buttonColorLight') || 'Orange');
  const [buttonColorDark, setButtonColorDark] = useState(() => localStorage.getItem('buttonColorDark') || 'Orange');
  const [academyBranding, setAcademyBranding] = useState<any>({});
  const [academyAppearance, setAcademyAppearance] = useState<any>({});
  const [previewAppearance, setPreviewAppearance] = useState<any>(null);
  const [previewBranding, setPreviewBranding] = useState<any>(null);

  const activeAppearance = previewAppearance || academyAppearance;
  const activeBranding = previewBranding || academyBranding;
  const [academySupport, setAcademySupport] = useState<any>({});
  const [sport, setSport] = useState<'football' | 'basketball' | 'martial_arts'>('football');
  const [isSetupComplete, setIsSetupComplete] = useState<boolean | null>(null);
  const [baseFeatures, setBaseFeatures] = useState<Record<string, boolean>>({
    merchandise: true,
    payroll: true,
    invoices: true,
    practicePlans: true,
    events: true,
    reports: true,
    exports: true,
    technical: true
  });
  
  const [featureFlags, setFeatureFlags] = useState<any[]>([]);

  const features = React.useMemo(() => {
    // 1. Base from license
    let calculated = { ...baseFeatures };
    if (clientLicense && clientLicense.enabledFeatures && Array.isArray(clientLicense.enabledFeatures)) {
      calculated = {
        ...calculated,
        merchandise: clientLicense.enabledFeatures.includes('merchandise'),
        payroll: clientLicense.enabledFeatures.includes('payroll'),
        practicePlans: clientLicense.enabledFeatures.includes('practicePlans'),
        events: clientLicense.enabledFeatures.includes('events'),
        reports: clientLicense.enabledFeatures.includes('reports'),
        whatsapp: clientLicense.enabledFeatures.includes('whatsapp'),
        coachPortal: clientLicense.enabledFeatures.includes('coachPortal'),
        technical: clientLicense.enabledFeatures.includes('technical'),
        exports: clientLicense.enabledFeatures.includes('exports'),
        advancedBranding: clientLicense.enabledFeatures.includes('advancedBranding')
      };
    }

    // 2. Override with Feature Flags
    if (featureFlags && featureFlags.length > 0) {
      featureFlags.forEach(flag => {
        let isEnabled = flag.globalEnabled;

        // Package override
        if (clientCustomer?.packageId && flag.packageOverrides && flag.packageOverrides[clientCustomer.packageId] !== undefined) {
          isEnabled = flag.packageOverrides[clientCustomer.packageId];
        }

        // Academy override
        if (clientCustomer?.id && flag.academyOverrides && flag.academyOverrides[clientCustomer.id] !== undefined) {
          isEnabled = flag.academyOverrides[clientCustomer.id];
        }
        
        // Map common feature keys to internal state
        const internalKey = Object.keys(calculated).find(k => k.toLowerCase() === flag.featureKey.toLowerCase());
        if (internalKey) {
          (calculated as any)[internalKey] = isEnabled;
        } else {
           // Also allow custom dynamic flags
          (calculated as any)[flag.featureKey] = isEnabled;
        }
      });
    }

    return calculated;
  }, [baseFeatures, clientLicense, featureFlags, clientCustomer]);

  const [roles, setRoles] = useState<any[]>([]);
  const [ageCategories, setAgeCategories] = useState<any[]>([]);

  // Data States
  const { allPlayers, allTeams, allCoaches, allClasses, attendances, allPayments, allSuppliers: suppliers, allMerchandise, merchOrders, allBranches, allStaff, events, academyGames, coachPayments, notifications, loading: isInitialLoadComplete } = useAcademyData();
  
  const [merchOrderSearch, setMerchOrderSearch] = useState('');
  const [merchOrderStatusFilter, setMerchOrderStatusFilter] = useState('all');
  const [merchOrderDeliveryFilter, setMerchOrderDeliveryFilter] = useState('all');
  const [merchOrderDateStart, setMerchOrderDateStart] = useState('');
  const [merchOrderDateEnd, setMerchOrderDateEnd] = useState('');
  const [isFormSaving, setIsFormSaving] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [academyMeetings, setAcademyMeetings] = useState<AcademyMeeting[]>([]);
  const [academySeminars, setAcademySeminars] = useState<AcademySeminar[]>([]);
  const [allWhatsAppGroups, setAllWhatsAppGroups] = useState<WhatsAppGroup[]>([]);

  // Usage and Limits Intelligence logic
  const totalPlayers = React.useMemo(() => allPlayers.filter(p => !p.isArchived).length, [allPlayers]);
  const activeCoachesCount = React.useMemo(() => allCoaches.filter(p => !p.isArchived).length, [allCoaches]);
  const activeBranchesCount = React.useMemo(() => allBranches.filter(b => !b.isArchived).length, [allBranches]);
  const activeTeamsCount = React.useMemo(() => allTeams.filter(p => !p.isArchived).length, [allTeams]);

  const usageStats = React.useMemo(() => ({
    players: {
      current: totalPlayers,
      total: clientPackage?.maxPlayers || 0,
      percent: clientPackage?.maxPlayers ? (totalPlayers / clientPackage.maxPlayers) * 100 : 0
    },
    coaches: {
      current: activeCoachesCount,
      total: clientPackage?.maxCoaches || 0,
      percent: clientPackage?.maxCoaches ? (activeCoachesCount / clientPackage.maxCoaches) * 100 : 0
    },
    branches: {
      current: activeBranchesCount,
      total: clientPackage?.maxBranches || 0,
      percent: clientPackage?.maxBranches ? (activeBranchesCount / clientPackage.maxBranches) * 100 : 0
    },
    sessions: {
      current: allClasses.length,
      limit: '∞'
    },
    merchandise: {
      current: allMerchandise.length,
      limit: '∞'
    }
  }), [totalPlayers, activeCoachesCount, activeBranchesCount, clientPackage, allClasses.length, allMerchandise.length]);

  const isLimitReached = (type: 'players' | 'coaches' | 'branches') => {
    const stat = usageStats[type];
    return stat.total > 0 && stat.current >= stat.total;
  };

  // Automation System
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([]);
  const [activeBanners, setActiveBanners] = useState<{id: string, message: string, type: 'warning' | 'info' | 'error', action?: string}[]>([]);
  const [bamInvoices, setBamInvoices] = useState<BAMInvoice[]>([]);
  const [bamPermissions, setBamPermissions] = useState<any[]>([]);

  useEffect(() => {
    if (!currentUser || !isAuthReady || !userData) return;
    const isSuperAdmin = userData?.role === 'bam_super_admin' || userData?.role === 'bam_support';
    if (!isSuperAdmin) return;
    const unsub1 = onSnapshot(collection(db, 'bamAutomationRules'), (snap) => {
      setAutomationRules(snap.docs.map(d => ({ id: d.id, ...d.data() } as AutomationRule)));
    }, (error) => {
       console.error("bamAutomationRules snap error", error);
    });
    
    const unsub2 = onSnapshot(collection(db, 'bamFeatureFlags'), (snap) => {
      setFeatureFlags(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => {
       console.error("bamFeatureFlags snap error", error);
    });

    const unsub3 = onSnapshot(collection(db, 'bamPermissions'), (snap) => {
      setBamPermissions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => {
       console.error("bamPermissions snap error", error);
    });

    return () => { unsub1(); unsub2(); unsub3(); };
  }, [currentUser, isAuthReady, userData]);

  useEffect(() => {
    if (!currentUser || !isAuthReady || !clientCustomer?.id || !userData) return;
    const isSuperAdmin = userData?.role === 'bam_super_admin' || userData?.role === 'bam_support';
    if (!isSuperAdmin) return;
    const unsub = onSnapshot(query(collection(db, 'bamInvoices'), where('customerId', '==', clientCustomer.id)), (snap) => {
      setBamInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() } as BAMInvoice)));
    }, (error) => {
       console.error("bamInvoices snap error", error);
    });
    return () => unsub();
  }, [currentUser, isAuthReady, clientCustomer?.id]);

  useEffect(() => {
    if (licenseChecking) return;
    if (!isAcademyLocked() && clientCustomer?.id && currentUser?.uid) {
      updateDoc(doc(db, 'bamCustomers', clientCustomer.id), {
        lastActiveAt: serverTimestamp(),
        playerCount: totalPlayers,
        coachCount: activeCoachesCount,
        branchCount: activeBranchesCount
      }).catch(() => {});
      updateDoc(doc(db, 'academyUsers', currentUser.email), {
        lastLoginAt: serverTimestamp()
      }).catch(() => {});
    }
  }, [licenseChecking, clientCustomer?.id, currentUser?.uid, currentUser?.email, totalPlayers, activeCoachesCount, activeBranchesCount]);

  useEffect(() => {
    if (licenseChecking) return;
    
    const runRules = () => {
      const messages: typeof activeBanners = [];
      const trialDays = getTrialDaysRemaining();
      
      if (clientCustomer?.isDemo) {
        messages.push({
          id: 'demo_mode',
          message: 'Demo Mode — Some features may be simulated',
          type: 'info',
        });
      } else {
        // Predefined Rule: Trial Ending Soon
        if (clientLicense?.status === 'trial' && trialDays !== null && trialDays <= 3 && trialDays > 0) {
          messages.push({
            id: 'trial_ending',
            message: `Your free trial is ending in ${trialDays} day${trialDays === 1 ? '' : 's'}. Upgrade now to keep access!`,
            type: 'warning',
            action: 'upgrade'
          });
        }

        // Predefined Rule: Subscription Expired
        if (isAcademyLocked() && ['expired', 'trial_expired', 'license_expired'].includes(lockReason())) {
          messages.push({
            id: 'sub_expired',
            message: 'Your subscription has expired. Please renew to restore full access.',
            type: 'error',
            action: 'renew'
          });
        }
      }

      // Predefined Rule: Usage > 80%
      if (usageStats.players.percent >= 80 || usageStats.coaches.percent >= 80 || usageStats.branches.percent >= 80) {
        const stats = [
          { key: 'Players', val: usageStats.players.percent },
          { key: 'Coaches', val: usageStats.coaches.percent },
          { key: 'Branches', val: usageStats.branches.percent }
        ].filter(s => s.val >= 80);
        
        stats.forEach(s => {
          messages.push({
            id: `usage_high_${s.key.toLowerCase()}`,
            message: `Warning: You have used ${s.val.toFixed(0)}% of your ${s.key} limit.`,
            type: 'warning',
            action: 'upgrade'
          });
        });
      }

      // Predefined Rule: Payment Overdue
      if (bamInvoices.some(inv => inv.status === 'overdue')) {
        messages.push({
          id: 'payment_overdue',
          message: 'You have overdue invoices. Please settle your balance to avoid service interruption.',
          type: 'error'
        });
      }
      
      // Inactive Academy (Internal)
      if (clientCustomer?.lastActiveAt) {
        const lastActive = clientCustomer.lastActiveAt.toDate();
        const diffDays = Math.ceil((new Date().getTime() - lastActive.getTime()) / (1000 * 3600 * 24));
        if (diffDays > 14) {
           // Rule logic
        }
      }

      setActiveBanners(prev => {
         const isSame = prev.length === messages.length && prev.every((m, i) => m.id === messages[i].id && m.message === messages[i].message);
         return isSame ? prev : messages;
      });
    };

    runRules();
  }, [licenseChecking, clientLicense, clientCustomer, bamInvoices, usageStats, automationRules]);

  useEffect(() => {
    if (!userData) return;
    const q = query(collection(db, 'academyRoles'), where('customerId', '==', userData?.customerId || 'none'));
    const unsub = onSnapshot(q, (snap) => {
      setRoles(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, (error) => {
      console.error('Firestore Error in AcademyPage roles:', error);
    });
    
    const qAge = query(collection(db, 'academyAgeCategories'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubAge = onSnapshot(qAge, (snap) => {
      setAgeCategories(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, (error) => {
      console.error('Firestore Error in AcademyPage age categories:', error);
    });

    return () => { unsub(); unsubAge(); };
  }, [userData]);

  const hasPermission = (pageId: string, action: 'view' | 'create' | 'edit' | 'delete') => {
    if (userData?.role === 'bam_super_admin' || userData?.role === 'bam_support') return true;
    if (userData?.role === 'admin') return true;

    // BAM Package Restrictions
    if (clientPackage) {
      if (!clientPackage.enabledFeatures?.includes(pageId)) return false;
    }

    const userRole = roles.find(r => r.id === userData?.role);
    if (!userRole) return false;

    // Handle nested permissions
    if (pageId.startsWith('tech_')) {
      const parentPerm = userRole.permissions['technical']?.[action];
      const childPerm = userRole.permissions[pageId]?.[action];
      return parentPerm || childPerm;
    }

    return userRole.permissions[pageId]?.[action] || false;
  };

  useEffect(() => {
    if (!userData || roles.length === 0) return;
    
    // Top-level tabs available in AcademyPage
    const AVAILABLE_TABS = ['dashboard', 'staff', 'coaches', 'teams', 'players', 'classes', 'accounting', 'merchandise', 'branches', 'settings', 'technical', 'events', 'users', 'featureFlags'];
    
    // Filter tabs based on user permissions
    const allowedTabs = AVAILABLE_TABS.filter(id => hasPermission(id, 'view'));
    
    setActiveTab((prev: any) => allowedTabs.includes(prev) ? prev : allowedTabs[0] as any);
  }, [userData, roles, bamPermissions, clientCustomer]);

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('buttonColorLight', buttonColorLight);
  }, [buttonColorLight]);

  useEffect(() => {
    localStorage.setItem('buttonColorDark', buttonColorDark);
  }, [buttonColorDark]);

  useEffect(() => {
    console.log('Current State - isDarkMode:', isDarkMode, 'buttonColorLight:', buttonColorLight, 'buttonColorDark:', buttonColorDark);
  }, [isDarkMode, buttonColorLight, buttonColorDark]);

  
  useEffect(() => {
    if (activeBranding?.favicon) {
      let link = document.getElementById('dynamic-favicon') as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.id = 'dynamic-favicon';
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = activeBranding.favicon;
    }
  }, [activeBranding?.favicon]);


  
  useEffect(() => {
    let style = document.getElementById('dynamic-theme');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dynamic-theme';
      document.head.appendChild(style);
    }
    
    const radiusMap: Record<string, string> = {
      compact: '0.5rem',
      standard: '0.75rem',
      rounded: '1rem'
    };

    const pxMap: Record<string, string> = {
      compact: '0.75rem',
      standard: '1rem',
      comfortable: '1.5rem'
    };
    
    const pyMap: Record<string, string> = {
      compact: '0.5rem',
      standard: '1rem',
      comfortable: '1.5rem'
    };

    const sportThemes: Record<string, { primary: string, accent: string }> = {
      football: { primary: '#10b981', accent: '#3b82f6' },
      basketball: { primary: '#f97316', accent: '#fbbf24' },
      martial_arts: { primary: '#991b1b', accent: '#ef4444' }
    };

    const theme = sportThemes[sport as keyof typeof sportThemes] || sportThemes.football;

    style.innerHTML = `
      :root {
        --academy-primary: ${activeAppearance?.primaryColorLight || theme.primary};
        --academy-primary-dark: ${theme.primary};
        --academy-accent: ${activeAppearance?.accentColorLight || theme.accent};
        --academy-accent-dark: ${theme.accent};
        
        --radius-card: ${radiusMap[activeAppearance?.cardRadius] || '0.75rem'};
        --density-px: ${pxMap[activeAppearance?.density] || '1rem'};
        --density-py: ${pyMap[activeAppearance?.density] || '1rem'};
        --sport-theme: ${sport};
      }
    `;
  }, [activeAppearance, sport]);


  useEffect(() => {
    let isMounted = true;
    let unsub = () => {};
    let fallbackTimer = setTimeout(() => {
      if (isMounted) {
        setIsSetupComplete(prev => prev === null ? false : prev);
      }
    }, 5000);

    const updateSettingsFromData = (data: any) => {
      if (data.academyTitle) setAcademyTitle(data.academyTitle);
      if (data.academyPhoto) setAcademyPhoto(data.academyPhoto);
      if (data.buttonColorLight) setButtonColorLight(data.buttonColorLight);
      if (data.buttonColorDark) setButtonColorDark(data.buttonColorDark);
      if (data.branding) setAcademyBranding(data.branding);
      if (data.appearance) setAcademyAppearance(data.appearance);
      if (data.support) setAcademySupport(data.support);
      if (data.sport) setSport(data.sport);
      if (data.features) {
        setBaseFeatures(prev => ({
          ...prev,
          ...data.features
        }));
      }
      if (data.isSetupComplete !== undefined) {
        setIsSetupComplete(data.isSetupComplete);
      } else if (data.academyTitle || (data.branding && data.branding.title)) {
        setIsSetupComplete(true);
      } else {
        setIsSetupComplete(false);
      }
    };

    if (currentUser && userData?.customerId) {
      console.log('Loading settings for customer:', userData.customerId);
      
      // First try the primary document for speed (owner's UID)
      unsub = onSnapshot(doc(db, 'academySettings', currentUser.uid === userData.customerId ? currentUser.uid : userData.customerId), (docSnap) => {
        if (!isMounted) return;
        if (docSnap.exists()) {
          const data = docSnap.data();
          console.log('Settings loaded via doc ID:', data);
          updateSettingsFromData(data);
        } else {
          // Fallback to query by customerId if doc ID doesn't match
          console.log('No settings found by doc ID, trying query...');
          const q = query(collection(db, 'academySettings'), where('customerId', '==', userData.customerId));
          getDocs(q).then(snap => {
            if (!isMounted) return;
            if (!snap.empty) {
              console.log('Settings loaded via query:', snap.docs[0].data());
              updateSettingsFromData(snap.docs[0].data());
            } else {
              console.log('No settings found via query either');
              // Only false if it's truly completely not configured
              setIsSetupComplete(false);
            }
          });
        }
      }, (error) => {
        if (!isMounted) return;
        console.error('Failed to load settings:', error);
        setIsSetupComplete(false);
      });
    }

    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
      unsub();
    };
  }, [currentUser, userData?.customerId]);

  const handleWizardComplete = async (data: any) => {
    if (!currentUser) return;
    setIsFormSaving(true);
    try {
      if (data.skipped) {
        await saveSettings({ isSetupComplete: true });
        setIsSetupComplete(true);
        return;
      }

      let logoUrl = data.identity.logo;
      if (logoUrl && logoUrl.startsWith('data:')) {
        try {
          const response = await fetch(logoUrl);
          const blob = await response.blob();
          const file = new File([blob], 'logo.png', { type: 'image/png' });
          logoUrl = await uploadFile(file, `academyLogos/${currentUser.uid}`);
        } catch (e) {
          console.warn("Base64 to Storage conversion failed, keeping compressed Base64 if small", e);
          // If it fails, we keep it but it might fail save if too large.
        }
      }

      const settings = {
        academyTitle: data.identity.title,
        academyPhoto: logoUrl,
        sport: data.sport,
        isSetupComplete: true,
        branding: {
          title: data.identity.title,
          shortName: data.identity.shortName,
          lightLogo: logoUrl
        },
        appearance: {
          primaryColorLight: data.branding.primaryColor,
          accentColorLight: data.branding.accentColor,
          defaultMode: data.branding.defaultMode
        },
        financial: data.financial,
        features: data.features
      };

      await saveSettings(settings);

      // Create branches
      for (const b of data.structure.branches) {
        if (b.name) {
          await addDoc(collection(db, 'academyBranches'), {
            name: b.name,
            city: b.city,
            contactPerson: b.contactPerson,
            phone: b.phone,
            courts: b.courts ? Array(parseInt(b.courts) || 1).fill(0).map((_, i) => ({ id: `c${i+1}`, name: `Court ${i+1}` })) : [],
            managerId: '',
            uid: currentUser.uid,
            customerId: userData?.customerId || 'none'
          });
        }
      }

      // Create first team
      if (data.structure.createFirstTeam && data.structure.teams[0].name) {
        await addDoc(collection(db, 'academyTeams'), {
          name: data.structure.teams[0].name,
          ageCategory: data.structure.teams[0].ageCategory,
          primaryBranchId: '', // To be filled/selected later
          branchIds: [],
          playerIds: [],
          headCoachId: '',
          assistantCoachId: '',
          managerId: '',
          uid: currentUser.uid,
          customerId: userData?.customerId || 'none'
        });
      }

      setIsSetupComplete(true);
      toast.success('Academy setup complete!');
    } catch (error: any) {
      console.error(error);
      toast.error('Failed to complete setup: ' + error.message);
    } finally {
      setIsFormSaving(false);
    }
  };

  const saveSettings = async (settings: any) => {
    if (!currentUser) return;
    const targetUid = userData?.customerId && userData.customerId !== 'none' ? userData.customerId : currentUser.uid;
    const path = `academySettings/${targetUid}`;
    try {
      console.log('Saving settings:', settings);
      await setDoc(doc(db, 'academySettings', targetUid), {
        ...settings,
        uid: currentUser.uid,
        customerId: userData?.customerId || 'none'
      }, { merge: true });
      console.log('Settings saved successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const saveMetadata = async (newMetadata: any) => {
    if (!currentUser || !userData?.customerId) return;
    try {
      const q = query(collection(db, 'academyMetadata'), where('customerId', '==', userData?.customerId || 'none'));
      const snap = await getDocs(q);
      if (snap.empty) {
        await addDoc(collection(db, 'academyMetadata'), {
          ...newMetadata,
          customerId: userData?.customerId || 'none',
          uid: currentUser.uid
        });
      } else {
        await updateDoc(doc(db, 'academyMetadata', snap.docs[0].id), newMetadata);
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
  };

  const activeButtonColor = isDarkMode ? buttonColorDark : buttonColorLight;

  const colorMap: Record<string, string> = {
    'Black': 'bg-black hover:bg-zinc-800',
    'Orange': 'bg-orange-500 hover:bg-orange-600',
    'Blue': 'bg-blue-500 hover:bg-blue-600',
    'Green': 'bg-green-500 hover:bg-green-600',
    'Red': 'bg-red-500 hover:bg-red-600',
    'Light Blue': 'bg-sky-500 hover:bg-sky-600',
    'Light Green': 'bg-emerald-500 hover:bg-emerald-600',
    'Purple': 'bg-purple-500 hover:bg-purple-600',
    'Indigo': 'bg-indigo-500 hover:bg-indigo-600',
  };

  // Data States
  const [academyMetadata, setAcademyMetadata] = useState<any>({
    eventTypes: ["Camp", "Seminar", "Tryout", "Tournament", "Meeting", "Internal Event", "Custom", "Streetball"],
    staffRoles: ["branch_manager", "technical_manager", "logistic", "technical_director", "area_manager", "management"],
    coachRoles: ["Head Coach", "Assistant Coach"],
    merchTypes: ["Uniform", "Equipment", "Accessory", "Other"],
    ageCategories: ["U8", "U10", "U12", "U14", "U16", "U18", "Senior"],
    paymentTypes: ["monthly", "walk-in"],
    gameTypes: ["Friendly", "Tournament", "League", "Cup"],
    orderStatuses: ["pending", "paid", "partially paid"],
    expenseCategories: ["facility", "equipment", "marketing", "coach_payment", "operations", "other"]
  });

  // Event form state
  const [eventFormType, setEventFormType] = useState('');
  const [selectedEventTeams, setSelectedEventTeams] = useState<string[]>([]);
  const [selectedEventBranches, setSelectedEventBranches] = useState<string[]>([]);
  const [selectedEventStaff, setSelectedEventStaff] = useState<string[]>([]);
  const [selectedEventCoaches, setSelectedEventCoaches] = useState<string[]>([]);
  const [eventCustomFields, setEventCustomFields] = useState<{label: string, type: 'text' | 'number' | 'select' | 'checkbox', options?: string[], required: boolean}[]>([]);
  const [eventAttendanceEnabled, setEventAttendanceEnabled] = useState(false);
  const [eventIsPaid, setEventIsPaid] = useState(false);

  // Modals
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showAddCoach, setShowAddCoach] = useState(false);
  const [selectedCoachForDetails, setSelectedCoachForDetails] = useState<Coach | null>(null);
  const [selectedBranchForDetails, setSelectedBranchForDetails] = useState<Branch | null>(null);
  const [coachPaymentAmount, setCoachPaymentAmount] = useState('');
  const [coachDetailsStartDate, setCoachDetailsStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay()); // start of week
    return d.toISOString().split('T')[0];
  });
  const [coachDetailsEndDate, setCoachDetailsEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + 6); // end of week
    return d.toISOString().split('T')[0];
  });
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [teamFormGender, setTeamFormGender] = useState('mixed');
  const [teamFormAgeCategory, setTeamFormAgeCategory] = useState('');
  const [gameFormType, setGameFormType] = useState('');
  const [teamFormPlayerSearch, setTeamFormPlayerSearch] = useState('');
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [showAddClass, setShowAddClass] = useState(false);
  const [activeSession, setActiveSession] = useState<any>(null);
  
  // We'll compute these later after data is loaded to avoid ReferenceError
  // Wait, derivedActiveSession is used in render... we can just compute it directly where needed or move it down.
  const [sessionView, setSessionView] = useState<'list' | 'calendar'>('list');
  const [sessionSearch, setSessionSearch] = useState('');
  const [sessionFilterBranch, setSessionFilterBranch] = useState('');
  const [sessionFilterTeam, setSessionFilterTeam] = useState('');
  const [sessionFilterDate, setSessionFilterDate] = useState('');
  const [sessionFilterCoach, setSessionFilterCoach] = useState('');
  const [sessionFilterStatus, setSessionFilterStatus] = useState('all');
  const [sessionTypes, setSessionTypes] = useState<string[]>(['training', 'game']);
  const [isRecurrent, setIsRecurrent] = useState(false);
  const [recurrenceWeeks, setRecurrenceWeeks] = useState(1);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showAddMerch, setShowAddMerch] = useState(false);
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [prefilledInvoice, setPrefilledInvoice] = useState<any>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAddAlert, setShowAddAlert] = useState(false);
  const [alertForm, setAlertForm] = useState({ title: '', message: '', type: 'info' });
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [showAddMeeting, setShowAddMeeting] = useState(false);
  const [showAddSeminar, setShowAddSeminar] = useState(false);
  const [selectedSeminarCoachIds, setSelectedSeminarCoachIds] = useState<string[]>([]);
  const [seminarCoachSearch, setSeminarCoachSearch] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDemoDeleteConfirm, setShowDemoDeleteConfirm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ collectionName: string, id: string } | null>(null);
  const [showAddSessionMenu, setShowAddSessionMenu] = useState(false);
  const [showSessionAdvancedFilters, setShowSessionAdvancedFilters] = useState(false);
  const [showAddGame, setShowAddGame] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState<ClassSession | null>(null);

  // Form states for complex forms
  const [branchSchedule, setBranchSchedule] = useState<{ day: string; startTime: string; endTime: string }[]>([]);
  const [coachPortalAccess, setCoachPortalAccess] = useState(false);
  const [coachAuthMethod, setCoachAuthMethod] = useState<'username' | 'gmail'>('username');
  const [coachPreviousAcademies, setCoachPreviousAcademies] = useState<{name: string, role?: string, years?: string}[]>([]);
  const [teamBranchIds, setTeamBranchIds] = useState<string[]>([]);
  const [teamPrimaryBranchId, setTeamPrimaryBranchId] = useState<string>('');
  const [teamPlayerSearch, setTeamPlayerSearch] = useState('');
  const [teamPlayerIds, setTeamPlayerIds] = useState<string[]>([]);
  const [teamSearch, setTeamSearch] = useState('');
  const [teamFilterBranch, setTeamFilterBranch] = useState('');
  const [teamFilterAge, setTeamFilterAge] = useState('');
  const [teamViewMode, setTeamViewMode] = useState<'grid' | 'list'>('grid');
  const [previousAcademies, setPreviousAcademies] = useState<string[]>([]);
  const [playerAgeCategory, setPlayerAgeCategory] = useState('');
  const [playerBranchId, setPlayerBranchId] = useState('');
  const [paymentType, setPaymentType] = useState('monthly');
  const [paymentPlayerSearch, setPaymentPlayerSearch] = useState('');
  const [paymentPlayerId, setPaymentPlayerId] = useState('');
  const [selectedPlayerMerch, setSelectedPlayerMerch] = useState<{ merchandiseId: string; size: string; color: string; jerseyNumber: string; date: string; }[]>([]);
  
  // Training form states
  const [trainingBranchId, setTrainingBranchId] = useState('');
  const [trainingTeamId, setTrainingTeamId] = useState('');
  const [trainingHeadCoachId, setTrainingHeadCoachId] = useState('');
  const [trainingAssistantCoachId, setTrainingAssistantCoachId] = useState('');
  const [replacingHeadCoach, setReplacingHeadCoach] = useState(false);
  const [replacingAssistantCoach, setReplacingAssistantCoach] = useState(false);

  // Technical tab states
  const [technicalView, setTechnicalView] = useState<'menu' | 'shared_folder' | 'practical_file' | 'online_meeting' | 'seminar_setup' | 'game_approval' | 'completed_games' | 'practice_plans' | 'data_export' | 'age_categories'>('menu');
  const [completedGamesSearch, setCompletedGamesSearch] = useState('');
  const [completedGamesStartDate, setCompletedGamesStartDate] = useState('');
  const [completedGamesEndDate, setCompletedGamesEndDate] = useState('');
  const [completedGamesCoachFilter, setCompletedGamesCoachFilter] = useState('all');
  const [completedGamesTeamFilter, setCompletedGamesTeamFilter] = useState('all');
  const [completedGamesOpponentFilter, setCompletedGamesOpponentFilter] = useState('all');

  // Game form states
  const [gameType, setGameType] = useState('friendly');
  const [sessionBranchId, setSessionBranchId] = useState('');
  const [sessionCourtId, setSessionCourtId] = useState('');
  const [supplierItems, setSupplierItems] = useState<string[]>([]);
  const [gameNotification, setGameNotification] = useState('');
  const [attendanceTab, setAttendanceTab] = useState<'attendance' | 'report'>('attendance');
  
  // Merch order form states
  const [orderSupplierId, setOrderSupplierId] = useState('');
  const [orderMerchType, setOrderMerchType] = useState('');
  const [orderMerchId, setOrderMerchId] = useState('');
  const [orderPrice, setOrderPrice] = useState(0);
  const [orderDiscount, setOrderDiscount] = useState(0);
  const [orderPrinting, setOrderPrinting] = useState(false);
  const [orderPrintingFees, setOrderPrintingFees] = useState<number | undefined>(0);
  const [orderPrintingDetails, setOrderPrintingDetails] = useState('');
  const [orderStatus, setOrderStatus] = useState('pending');
  const [orderAmountPaid, setOrderAmountPaid] = useState(0);
  const [orderPlayerSearch, setOrderPlayerSearch] = useState('');
  const [orderPlayerId, setOrderPlayerId] = useState('');
  const [orderItems, setOrderItems] = useState<{ merchandiseId: string; size: string; color: string; quantity: number; cost: number; isPrinting: boolean; printingCost: number; printingDetails: string; jerseyNumber?: string }[]>([{ merchandiseId: '', size: '', color: '', quantity: 1, cost: 0, isPrinting: false, printingCost: 0, printingDetails: '' }]);
  const [orderSize, setOrderSize] = useState('');
  const [orderColor, setOrderColor] = useState('');
  const [orderJerseyNumber, setOrderJerseyNumber] = useState('');
  const [merchTab, setMerchTab] = useState<'catalog' | 'orders' | 'purchases' | 'suppliers' | 'inventory'>('inventory');
  const [catalogViewMode, setCatalogViewMode] = useState<'grid' | 'list' | 'table'>('grid');
  const [financeTab, setFinanceTab] = useState<'income' | 'expenses' | 'payroll' | 'reports' | 'invoices'>('income');
  const [expenses, setExpenses] = useState<AcademyExpense[]>([]);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [expenseSearch, setExpenseSearch] = useState('');
  const [merchPurchases, setMerchPurchases] = useState<any[]>([]);
  const [showAddPurchase, setShowAddPurchase] = useState(false);
  const [purchaseItems, setPurchaseItems] = useState<{ size: string; color: string; quantity: number; cost: number }[]>([{ size: '', color: '', quantity: 1, cost: 0 }]);
  const [purchaseAmountPaid, setPurchaseAmountPaid] = useState<number>(0);
  const [purchaseSupplierId, setPurchaseSupplierId] = useState('');
  const [purchaseMerchId, setPurchaseMerchId] = useState('');
  const [merchItems, setMerchItems] = useState<{name: string, type: string, wholesalePrice: number, price: number}[]>([{name: '', type: 'kit', wholesalePrice: 0, price: 0}]);
  const [merchSupplierId, setMerchSupplierId] = useState('');
  
  // New Filter States
  const [globalSearch, setGlobalSearch] = useState('');
  const [playerSearch, setPlayerSearch] = useState('');
  const [coachSearch, setCoachSearch] = useState('');
  const [staffSearch, setStaffSearch] = useState('');
  const [merchSearch, setMerchSearch] = useState('');
  const [merchStockFilter, setMerchStockFilter] = useState('all');
  const [merchSupplierFilter, setMerchSupplierFilter] = useState('all');
  const [branchSearch, setBranchSearch] = useState('');

  const deferredGlobalSearch = useDeferredValue(globalSearch);
  const deferredPlayerSearch = useDeferredValue(playerSearch);
  const deferredCoachSearch = useDeferredValue(coachSearch);
  const deferredStaffSearch = useDeferredValue(staffSearch);
  const deferredMerchSearch = useDeferredValue(merchSearch);
  const deferredBranchSearch = useDeferredValue(branchSearch);
  const deferredTeamSearch = useDeferredValue(teamSearch);

  // Load Historical Data
  const [loadHistoricalData, setLoadHistoricalData] = useState(false);

  // Pagination states
  const [playersPage, setPlayersPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [sessionsPage, setSessionsPage] = useState(1);
  const ITEMS_PER_PAGE = 30;

  const [branchManagerSearch, setBranchManagerSearch] = useState('');
  const [branchManagerId, setBranchManagerId] = useState('');
  const [branchMapLink, setBranchMapLink] = useState('');
  const [branchGoogleMapLink, setBranchGoogleMapLink] = useState('');
  const [branchCourts, setBranchCourts] = useState<{ id?: string; name: string; address?: string; mapLink?: string; googleMapLink?: string; contactPerson?: string; phone?: string; managerId?: string; schedule?: { day: string; startTime: string; endTime: string }[] }[]>([]);
  const [showAdjustmentForm, setShowAdjustmentForm] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState<'monthly_fee' | 'walk_in_fee' | 'debit_adjustment' | 'credit_adjustment'>('monthly_fee');
  const [adjustmentAmount, setAdjustmentAmount] = useState(0);
  const [adjustmentDescription, setAdjustmentDescription] = useState('');

  const [isBillingRunning, setIsBillingRunning] = useState(false);
  const [isNotifyingOverdue, setIsNotifyingOverdue] = useState(false);
  const [billingResults, setBillingResults] = useState<{ charged: number; skipped: number; errors: string[] } | null>(null);

  const [showAddWhatsAppGroup, setShowAddWhatsAppGroup] = useState(false);
  const [broadcastTarget, setBroadcastTarget] = useState<{title: string, details: string, link?: string, branchIds?: string[], teamIds?: string[]} | null>(null);
  const [broadcastShowAll, setBroadcastShowAll] = useState(false);
  const [selectedBroadcastGroups, setSelectedBroadcastGroups] = useState<string[]>([]);
  const [autoSendWhatsApp, setAutoSendWhatsApp] = useState(false);

  // Scroll state for header
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    if (editingItem) {
      if (editingItem.previousAcademies) setPreviousAcademies(editingItem.previousAcademies);
      if (editingItem.schedule) setBranchSchedule(editingItem.schedule);
      if (editingItem.branchIds) setTeamBranchIds(editingItem.branchIds);
      if (editingItem.linkedBranches) setTeamBranchIds(editingItem.linkedBranches);
      if (editingItem.primaryBranchId) setTeamPrimaryBranchId(editingItem.primaryBranchId);
      if (editingItem.playerIds) setTeamPlayerIds(editingItem.playerIds);
      if (editingItem.linkedTeams) setTeamPlayerIds(editingItem.linkedTeams);
      if (editingItem.ageCategory) setPlayerAgeCategory(editingItem.ageCategory);
      if (editingItem.type) setPaymentType(editingItem.type);
      if (editingItem.gameType) setGameType(editingItem.gameType);
      if (editingItem.role) setSelectedRole(editingItem.role);
      if (editingItem.managerId) setBranchManagerId(editingItem.managerId);
      if (editingItem.mapLink) setBranchMapLink(editingItem.mapLink);
      if (editingItem.supplierId) setMerchSupplierId(editingItem.supplierId);
      if (editingItem.price !== undefined && editingItem.wholesalePrice !== undefined) {
        setMerchItems([{
          name: editingItem.name || '',
          type: editingItem.type || 'kit',
          price: editingItem.price || 0,
          wholesalePrice: editingItem.wholesalePrice || 0
        }]);
      } else if (editingItem.items) {
        setMerchItems(editingItem.items);
      }
      if (editingItem.branchId) {
        setTrainingBranchId(editingItem.branchId);
      }
      if (editingItem.teamId) {
        setTrainingTeamId(editingItem.teamId);
      }
      if (editingItem.headCoachId) setTrainingHeadCoachId(editingItem.headCoachId);
      if (editingItem.assistantCoachId) setTrainingAssistantCoachId(editingItem.assistantCoachId);
      if (editingItem.type && editingItem.type !== 'monthly' && editingItem.type !== 'walk-in') {
        setEventFormType(editingItem.type);
      }
      if (editingItem.supplierId) setOrderSupplierId(editingItem.supplierId);
      if (editingItem.merchId) setOrderMerchType(editingItem.merchId);
      if (editingItem.price !== undefined) setOrderPrice(editingItem.price);
      if (editingItem.discount !== undefined) setOrderDiscount(editingItem.discount);
      if (editingItem.printing !== undefined) setOrderPrinting(editingItem.printing);
      if (editingItem.printingFees !== undefined) setOrderPrintingFees(editingItem.printingFees);
      if (editingItem.printingDetails !== undefined) setOrderPrintingDetails(editingItem.printingDetails);
      if (editingItem.status !== undefined) setOrderStatus(editingItem.status);
      if (editingItem.amountPaid !== undefined) setOrderAmountPaid(editingItem.amountPaid);
      if (editingItem.teamIds) setSelectedEventTeams(editingItem.teamIds);
      if (editingItem.staffIds) setSelectedEventStaff(editingItem.staffIds);
      if (editingItem.coachIds) setSelectedEventCoaches(editingItem.coachIds);
      setSelectedPlayerMerch([]);
    } else {
      setPreviousAcademies([]);
      setBranchSchedule([]);
      setTeamBranchIds([]);
      setTeamPrimaryBranchId('');
      setTeamPlayerIds([]);
      setPlayerAgeCategory('');
      setPaymentType('monthly');
      setGameType('friendly');
      setSelectedRole('');
      setBranchManagerId('');
      setBranchMapLink('');
      setMerchSupplierId('');
      setMerchItems([{ name: '', type: 'kit', wholesalePrice: 0, price: 0 }]);
      setSelectedRole('');
      setTrainingBranchId('');
      setTrainingTeamId('');
      setTrainingHeadCoachId('');
      setTrainingAssistantCoachId('');
      setEventFormType('');
      setOrderSupplierId('');
      setOrderMerchType('');
      setOrderPrice(0);
      setOrderDiscount(0);
      setOrderPrinting(false);
      setOrderPrintingFees(0);
      setOrderPrintingDetails('');
      setOrderStatus('pending');
      setOrderAmountPaid(0);
      setSelectedEventTeams([]);
      setSelectedEventStaff([]);
      setSelectedEventCoaches([]);
      setSelectedPlayerMerch([]);
    }
  }, [editingItem]);

  useEffect(() => {
    if (eventFormType === 'Camp' && !editingItem && eventCustomFields.length === 0) {
      setEventCustomFields([
        { label: 'T-Shirt Size', type: 'select', options: ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'], required: true },
        { label: 'Medical Notes / Allergies', type: 'text', required: false },
        { label: 'Emergency Contact Number', type: 'text', required: true },
        { label: 'Parent/Guardian Approval', type: 'checkbox', required: true }
      ]);
      setEventIsPaid(true);
      setEventAttendanceEnabled(true);
    }
  }, [eventFormType, editingItem]);

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    const currentScrollY = e.currentTarget.scrollTop;
    setLastScrollY(currentScrollY);
  };

  const userRoleScope = React.useMemo(() => {
    if (!userData) return 'global';
    if (userData.role === 'admin' || userData.role === 'technical_director') return 'global';
    if (userData.role === 'branch_manager') return 'branch';
    if (userData.role === 'coach') return 'team';
    
    const customRole = roles.find(r => r.id === userData.role);
    return customRole?.scope || 'global';
  }, [userData, roles]);

  // Filter data based on user role scope
  const branches = React.useMemo(() => {
    let list = allBranches.filter(b => b.isArchived !== true);
    if (userRoleScope === 'branch') list = list.filter(b => b.id === userData?.branchId);
    if (deferredBranchSearch) {
      const s = deferredBranchSearch.toLowerCase();
      list = list.filter(b => b.name.toLowerCase().includes(s) || b.city.toLowerCase().includes(s) || b.address.toLowerCase().includes(s));
    }
    return list;
  }, [allBranches, userRoleScope, userData, deferredBranchSearch]);

  const teams = React.useMemo(() => {
    let list = allTeams.filter(t => t.isArchived !== true);
    if (userRoleScope === 'branch') list = list.filter(t => t.branchIds?.includes(userData?.branchId || '') || t.primaryBranchId === userData?.branchId);
    if (userRoleScope === 'team') list = list.filter(t => userData?.teamIds?.includes(t.id));
    if (deferredTeamSearch) {
      const s = deferredTeamSearch.toLowerCase();
      list = list.filter(t => t.name.toLowerCase().includes(s));
    }
    return list;
  }, [allTeams, userRoleScope, userData, deferredTeamSearch]);

  const players = React.useMemo(() => {
    let list = allPlayers.filter(p => p.isArchived !== true);
    if (userRoleScope === 'branch') list = list.filter(p => p.branchId === userData?.branchId);
    if (userRoleScope === 'team') list = list.filter(p => userData?.teamIds?.includes(p.teamId));
    if (deferredPlayerSearch) {
      const s = deferredPlayerSearch.toLowerCase();
      list = list.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(s) || p.primaryPhone?.includes(s));
    }
    return list;
  }, [allPlayers, userRoleScope, userData, deferredPlayerSearch]);

  const coaches = React.useMemo(() => {
    let list = allCoaches.filter(c => c.isArchived !== true);
    if (deferredCoachSearch) {
      const s = deferredCoachSearch.toLowerCase();
      list = list.filter(c => `${c.firstName} ${c.lastName}`.toLowerCase().includes(s) || c.email?.toLowerCase().includes(s));
    }
    return list;
  }, [allCoaches, deferredCoachSearch]);

  const activeBranches = React.useMemo(() => allBranches.filter(b => b.isArchived !== true), [allBranches]);
  const activeTeams = React.useMemo(() => allTeams.filter(t => t.isArchived !== true), [allTeams]);
  const activePlayers = React.useMemo(() => allPlayers.filter(p => p.isArchived !== true), [allPlayers]);
  const activeCoaches = React.useMemo(() => allCoaches.filter(c => c.isArchived !== true), [allCoaches]);
  const activeStaff = React.useMemo(() => allStaff.filter(s => s.isArchived !== true), [allStaff]);
  const activeSuppliers = React.useMemo(() => suppliers.filter(s => s.isArchived !== true), [suppliers]);

  const filteredMerchOrders = React.useMemo(() => {
    return merchOrders.filter(o => {
      const player = allPlayers.find(p => p.id === o.playerId);
      
      const searchStr = merchOrderSearch.toLowerCase();
      
      // Support for both single item (legacy) and multiple items
      const orderItemsList = o.items || [{
        merchandiseId: o.merchandiseId,
        size: o.size,
        color: o.color,
        quantity: o.quantity,
        name: allMerchandise.find(m => m.id === o.merchandiseId)?.name || 'Deleted Item'
      }];

      const nameMatch = !merchOrderSearch || 
        (player ? `${player.firstName} ${player.lastName}`.toLowerCase().includes(searchStr) : false) ||
        orderItemsList.some((item: any) => {
          const merchItem = allMerchandise.find(m => m.id === item.merchandiseId);
          return (merchItem ? merchItem.name.toLowerCase().includes(searchStr) : false) ||
                 (item.size?.toLowerCase().includes(searchStr)) ||
                 (item.color?.toLowerCase().includes(searchStr));
        });
        
      let statusMatch = merchOrderStatusFilter === 'all';
      if (merchOrderStatusFilter !== 'all') statusMatch = o.status === merchOrderStatusFilter;
      
      const deliveryMatch = merchOrderDeliveryFilter === 'all' 
        || (merchOrderDeliveryFilter === 'delivered' && o.delivered) 
        || (merchOrderDeliveryFilter === 'not_delivered' && !o.delivered);
      
      let dateMatch = true;
      if (o.date) {
        const orderDate = new Date(o.date);
        if (merchOrderDateStart && orderDate < new Date(merchOrderDateStart)) dateMatch = false;
        if (merchOrderDateEnd && orderDate > new Date(merchOrderDateEnd)) dateMatch = false;
      }
      
      return nameMatch && statusMatch && deliveryMatch && dateMatch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [merchOrders, allPlayers, allMerchandise, merchOrderSearch, merchOrderStatusFilter, merchOrderDeliveryFilter, merchOrderDateStart, merchOrderDateEnd]);

  const sortedOpponents = React.useMemo(() => {
    return Array.from(new Set(academyGames.filter(g => g.status === 'completed').map(g => g.opponentTeam))).sort();
  }, [academyGames]);

  const staff = React.useMemo(() => {
    let list = allStaff.filter(s => s.isArchived !== true);
    if (deferredStaffSearch) {
      const s = deferredStaffSearch.toLowerCase();
      list = list.filter(st => `${st.firstName} ${st.lastName}`.toLowerCase().includes(s) || st.role?.toLowerCase().includes(s));
    }
    return list;
  }, [allStaff, deferredStaffSearch]);

  const merchandise = React.useMemo(() => {
    let list = allMerchandise;
    if (deferredMerchSearch) {
      const s = deferredMerchSearch.toLowerCase();
      list = list.filter(m => m.name.toLowerCase().includes(s) || m.type.toLowerCase().includes(s));
    }
    if (merchSupplierFilter !== 'all') {
      list = list.filter(m => m.supplierId === merchSupplierFilter);
    }
    if (merchStockFilter !== 'all') {
      list = list.filter(item => {
        let hasLow = false;
        let hasOut = false;
        let hasOk = false;
        
        if (item.inventory) {
          Object.values(item.inventory).forEach((colors: any) => {
            Object.values(colors).forEach((qty: any) => {
              if (qty === 0) hasOut = true;
              else if (qty < 5) hasLow = true;
              else hasOk = true;
            });
          });
        }
        
        if (merchStockFilter === 'low') return hasLow;
        if (merchStockFilter === 'out') return hasOut;
        if (merchStockFilter === 'ok') return hasOk;
        return true;
      });
    }
    return list;
  }, [allMerchandise, merchSearch, merchStockFilter, merchSupplierFilter]);

  const combinedSessions = React.useMemo(() => {
    const all = [
      ...allClasses.map(c => {
        const team = allTeams.find(t => t.id === c.teamId);
        return {
          ...c,
          type: 'training',
          title: `Tr. - ${team?.name || 'Unknown'}`
        };
      }),
      ...academyGames.map(g => {
        const team = allTeams.find(t => t.id === g.teamId);
        return {
          ...g,
          type: 'game',
          startTime: g.time,
          endTime: g.time,
          title: `Game (${g.status}) - ${team?.name || 'Unknown'} vs ${g.opponentTeam}`,
          branchId: team?.primaryBranchId || '',
          coachIds: [team?.headCoachId, team?.assistantCoachId].filter(Boolean) as string[],
          coachAttendance: g.coachAttendance || []
        };
      })
    ];

    const processed = all.map(cls => {
      const now = new Date();
      const _date = (cls as any).date;
      const _startTime = (cls as any).startTime || '00:00';
      const _endTime = (cls as any).endTime || _startTime;
      
      const startTime = new Date(`${_date}T${_startTime}`);
      const endTime = new Date(`${_date}T${_endTime}`);
      const isPast = now > endTime;
      const isDuring = now >= startTime && now <= endTime;
      const hasAttendance = attendances.some(a => a.classId === cls.id);
      
      let status: 'live' | 'upcoming' | 'completed' | 'pending_attendance' = 'upcoming';
      if (isDuring) status = 'live';
      else if (isPast) {
        if (!hasAttendance && (cls.type === 'training' || cls.type === 'game' || cls.type === 'seminar')) status = 'pending_attendance';
        else status = 'completed';
      } else status = 'upcoming';

      return { ...cls, calculatedStatus: status };
    });

    return processed.filter(cls => {
      if (!sessionTypes.includes(cls.type || '')) return false;
      if (sessionFilterStatus !== 'all' && cls.calculatedStatus !== sessionFilterStatus) return false;
      if (sessionFilterDate && (cls as any).date !== sessionFilterDate) return false;
      if (sessionFilterCoach && !(cls as any).coachIds?.includes(sessionFilterCoach)) return false;
      
      if (cls.type === 'training' || cls.type === 'game') {
        const team = allTeams.find(t => t.id === (cls as any).teamId);
        const branchId = cls.type === 'training' ? (cls as any).branchId : team?.primaryBranchId;
        if (sessionFilterTeam && (cls as any).teamId !== sessionFilterTeam) return false;
        if (sessionFilterBranch && branchId !== sessionFilterBranch) return false;
      }
      
      if (sessionSearch) {
        const search = sessionSearch.toLowerCase();
        const team = allTeams.find(t => t.id === (cls as any).teamId);
        if (cls.type === 'training' || cls.type === 'game') {
          if (!team?.name?.toLowerCase().includes(search) &&
              !(cls.type === 'game' && (cls as any).opponentTeam?.toLowerCase().includes(search))) return false;
        } else {
          if (!(cls as any).title?.toLowerCase().includes(search)) return false;
        }
      }
      return true;
    }).sort((a, b) => {
      const getPriority = (status: string) => {
        if (status === 'live') return 0;
        if (status === 'upcoming') return 1;
        return 2; // completed or pending_attendance
      };
      
      const dateA = new Date(`${(a as any).date}T${(a as any).startTime || '00:00'}`).getTime();
      const dateB = new Date(`${(b as any).date}T${(b as any).startTime || '00:00'}`).getTime();
      const prioA = getPriority(a.calculatedStatus);
      const prioB = getPriority(b.calculatedStatus);
      
      if (prioA !== prioB) return prioA - prioB;
      return prioA === 2 ? dateB - dateA : dateA - dateB;
    });
  }, [allClasses, academyGames, academySeminars, academyMeetings, events, sessionFilterTeam, sessionFilterBranch, sessionFilterDate, sessionSearch, sessionFilterCoach, sessionFilterStatus, sessionTypes, attendances, allTeams]);

  const sessionKPIs = React.useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return {
      today: combinedSessions.filter(s => s.date === todayStr).length,
      live: combinedSessions.filter(s => s.calculatedStatus === 'live').length,
      pending: combinedSessions.filter(s => s.calculatedStatus === 'pending_attendance').length
    };
  }, [combinedSessions]);

  const classes = React.useMemo(() => {
    let list = allClasses;
    if (userRoleScope === 'branch') {
      const branchTeamIds = teams.map(t => t.id);
      list = list.filter(c => branchTeamIds.includes(c.teamId));
    }
    if (userRoleScope === 'team') {
      list = list.filter(c => userData?.teamIds?.includes(c.teamId));
    }
    if (sessionSearch) {
      const s = sessionSearch.toLowerCase();
      list = list.filter(c => {
        const team = allTeams.find(t => t.id === c.teamId);
        return team?.name.toLowerCase().includes(s) || (c.type === 'game' && (c as any).opponentTeam?.toLowerCase().includes(s));
      });
    }
    return list;
  }, [allClasses, teams, allTeams, userRoleScope, userData, sessionSearch]);

  const derivedActiveSession = activeSession ? [...classes, ...academyGames, ...academySeminars, ...academyMeetings].find(s => s.id === activeSession.id) || activeSession : null;
  const effectiveActiveSession = derivedActiveSession ? { ...derivedActiveSession, type: activeSession.type, coachIds: derivedActiveSession.coachIds || activeSession.coachIds } : null;

  const payments = React.useMemo(() => {
    let list = allPayments;
    if (userRoleScope === 'branch') {
      const branchPlayerIds = players.map(p => p.id);
      list = list.filter(p => branchPlayerIds.includes(p.playerId));
    }
    if (userRoleScope === 'team') {
      const teamPlayerIds = players.map(p => p.id);
      list = list.filter(p => teamPlayerIds.includes(p.playerId));
    }
    return list;
  }, [allPayments, players, userRoleScope]);

  useEffect(() => {
    if (!currentUser || !userData) return;
    
    // CORE SUBSCRIPTIONS
    const unsubMetadata = onSnapshot(query(collection(db, 'academyMetadata'), where('customerId', '==', userData?.customerId || 'none')), (snap) => {
      if (!snap.empty) {
        setAcademyMetadata(snap.docs[0].data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academyMetadata'));

    return () => { 
      unsubMetadata();
    };
  }, [currentUser, userData]);

  // ALL SUBSCRIPTIONS (Kept alive in background to prevent excessive reads on tab switch)
  useEffect(() => {
    if (!currentUser || !userData) return;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    // Purchases (not in context)
    const qPurchases = query(collection(db, 'academyMerchandisePurchases'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubPurchases = onSnapshot(qPurchases, (snap) => setMerchPurchases(snap.docs.map(d => ({ ...d.data(), id: d.id }))), (error) => handleFirestoreError(error, OperationType.GET, 'academyMerchandisePurchases'));

    // Meetings
    const clausesMeetings = [where('customerId', '==', userData?.customerId || 'none')];
    if (!loadHistoricalData) clausesMeetings.push(where('date', '>=', thirtyDaysAgoStr));
    const qMeetings = query(collection(db, 'academyMeetings'), ...clausesMeetings);
    const unsubMeetings = onSnapshot(qMeetings, (snap) => setAcademyMeetings(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyMeeting))), (error) => handleFirestoreError(error, OperationType.GET, 'academyMeetings'));

    // Seminars
    const clausesSeminars = [where('customerId', '==', userData?.customerId || 'none')];
    if (!loadHistoricalData) clausesSeminars.push(where('date', '>=', thirtyDaysAgoStr));
    const qSeminars = query(collection(db, 'academySeminars'), ...clausesSeminars);
    const unsubSeminars = onSnapshot(qSeminars, (snap) => setAcademySeminars(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademySeminar))), (error) => handleFirestoreError(error, OperationType.GET, 'academySeminars'));

    // Expenses
    const qExpenses = query(collection(db, 'academyExpenses'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubExpenses = onSnapshot(qExpenses, (snap) => setExpenses(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyExpense))), (error) => handleFirestoreError(error, OperationType.GET, 'academyExpenses'));

    // WhatsApp
    const qWhatsApp = query(collection(db, 'academyWhatsAppGroups'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubWhatsApp = onSnapshot(qWhatsApp, (snap) => setAllWhatsAppGroups(snap.docs.map(d => ({ ...d.data(), id: d.id } as WhatsAppGroup))), (error) => handleFirestoreError(error, OperationType.GET, 'academyWhatsAppGroups'));

    return () => {
      unsubPurchases();
      unsubMeetings();
      unsubSeminars();
      unsubExpenses();
      unsubWhatsApp();
    };
  }, [currentUser, userData, loadHistoricalData]);

  const hasAutoLoaded = useRef(false);
  useEffect(() => {
    // Auto-load removed as per user request
  }, [currentUser, isInitialLoadComplete, players.length]);

  useEffect(() => {
    if (editingItem && showAddCoach) {
      setCoachPortalAccess(editingItem.portalAccess || false);
      setCoachAuthMethod(editingItem.isGmailAuth ? 'gmail' : 'username');
    } else if (!showAddCoach) {
      setCoachPortalAccess(false);
      setCoachAuthMethod('username');
    }
  }, [editingItem, showAddCoach]);

  const handleAddCoach = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    if (!currentUser || isFormSaving) return;

    if (!editingItem && isLimitReached('coaches')) {
      toast.error(`Coach limit reached (${usageStats.coaches.total}). Please upgrade your plan.`);
      return;
    }

    setIsFormSaving(true);
    const formData = new FormData(e.currentTarget);
    const cvFile = formData.get('cvFile') as File | null;
    const idFiles = formData.getAll('idFiles') as File[];
    const portalGmail = (formData.get('portalGmail') as string) || '';
    const portalUsername = (formData.get('portalUsername') as string) || '';
    const portalPassword = (formData.get('portalPassword') as string) || '';
    
    try {
      const email = (formData.get('email') as string) || '';
      const firstName = (formData.get('firstName') as string) || '';
      const lastName = (formData.get('lastName') as string) || '';
      const role = (formData.get('role') as string) || 'Head Coach';

      const previousAcademies = coachPreviousAcademies.filter(a => a.name.trim() !== '');
      let cvUrl = editingItem?.cvUrl || '';
      let idUrl = editingItem?.idUrl || '';

      if (cvFile && cvFile.name) {
        try {
          cvUrl = await uploadFile(cvFile, 'coaches/cvs');
        } catch (e: any) {
          console.error("Upload failed", e);
          toast.error("Could not upload CV file. Make sure Firebase Storage is enabled in your Firebase Console: " + (e.message || ''));
          setIsFormSaving(false);
          return;
        }
      }

      if (idFiles && idFiles.length > 0 && idFiles[0].name) {
        try {
          const idUrls = await Promise.all(idFiles.map(file => uploadFile(file, 'coaches/ids')));
          idUrl = idUrls.join(',');
        } catch (e: any) {
          console.error("Upload failed", e);
          toast.error("Could not upload ID files. Make sure Firebase Storage is enabled in your Firebase Console: " + (e.message || ''));
          setIsFormSaving(false);
          return;
        }
      }
      const trimmedEmail = email ? email.trim() : '';
      
      let coachAuthEmail = '';
      if (coachPortalAccess) {
        if (coachAuthMethod === 'gmail') {
          coachAuthEmail = portalGmail || trimmedEmail;
        } else {
          // Hardcoded username: internal email format for Firebase Auth
          coachAuthEmail = portalUsername.includes('@') ? portalUsername : `${portalUsername.replace(/\\s+/g, '_')}@academy.local`;
        }
      }

      if (!editingItem && coachPortalAccess && coachAuthMethod === 'username') {
        if (!portalPassword || portalPassword.length < 6) {
          toast.error('Password must be at least 6 characters long');
          return;
        }
        
        const secondaryApp = getApps().find(app => app.name === "SecondaryAppCoach") || initializeApp(firebaseConfig, "SecondaryAppCoach");
        const secondaryAuth = getAuth(secondaryApp);
        
        try {
          await createUserWithEmailAndPassword(secondaryAuth, coachAuthEmail, portalPassword);
          await secondaryAuth.signOut();
        } catch (authError: any) {
          if (authError.code === 'auth/operation-not-allowed') {
            toast.error('Email/Password login is not enabled in your Firebase console. Please go to Firebase Authentication -> Sign-in methods and enable Email/Password.');
            return;
          } else if (authError.code !== 'auth/email-already-in-use') {
             toast.error(authError.message || 'Failed to create auth user');
             return;
          }
        }

        await setDoc(doc(db, 'academyUsers', coachAuthEmail.toLowerCase()), {
          customerId: userData?.customerId || 'none',
          email: coachAuthEmail.toLowerCase(),
          name: `${firstName} ${lastName}`,
          role: 'coach',
          teamIds: []
        });
      } else if (!editingItem && coachPortalAccess && coachAuthMethod === 'gmail') {
        await setDoc(doc(db, 'academyUsers', coachAuthEmail.toLowerCase()), {
          customerId: userData?.customerId || 'none',
          email: coachAuthEmail.toLowerCase(),
          name: `${firstName} ${lastName}`,
          role: 'coach',
          teamIds: []
        });
      }

      const data: any = {
        customerId: userData?.customerId || 'none',
        firstName,
        lastName,
        role,
        feePerSession: Number(formData.get('feePerSession')) || 0,
        phone: (formData.get('phone') as string) || '',
        email: trimmedEmail,
        level: (formData.get('level') as string) || '',
        experience: (formData.get('experience') as string) || '',
        cvUrl,
        idUrl,
        previousAcademies: previousAcademies || [],
        uid: currentUser.uid,
        isArchived: editingItem ? (editingItem.isArchived ?? false) : false,
        portalAccess: coachPortalAccess,
        isGmailAuth: coachAuthMethod === 'gmail',
        username: (coachAuthMethod === 'username' && coachPortalAccess) ? portalUsername : '',
        password: (coachAuthMethod === 'username' && coachPortalAccess) ? portalPassword : '',
        updatedAt: serverTimestamp()
      };

      if (!editingItem) {
        data.createdAt = serverTimestamp();
        data.passwordChanged = false;
      }
      
      const coachDoc = editingItem 
        ? doc(db, 'academyCoaches', editingItem.id) 
        : doc(collection(db, 'academyCoaches'));
      
      await setDoc(coachDoc, data, { merge: true });
      
      setEditingItem(null);
      setShowAddCoach(false);
      setPreviousAcademies([]);
      setCoachPortalAccess(false);
      setCoachAuthMethod('username');
      toast.success(editingItem ? 'Coach updated successfully' : 'Coach added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleSaveAcademyMetadata = async (newMetadata: any) => {
    if (!currentUser || !userData?.customerId) return;
    try {
      const q = query(collection(db, 'academyMetadata'), where('customerId', '==', userData?.customerId || 'none'));
      const snap = await getDocs(q);
      
      const data = {
        ...newMetadata,
        customerId: userData?.customerId || 'none',
        updatedAt: serverTimestamp(),
      };

      if (snap.empty) {
        (data as any).createdAt = serverTimestamp();
        (data as any).uid = currentUser.uid;
        await addDoc(collection(db, 'academyMetadata'), data);
      } else {
        await updateDoc(doc(db, 'academyMetadata', snap.docs[0].id), data);
      }
      
      // Sync to academySettings to ensure the loading effect can find it
      await setDoc(doc(db, 'academySettings', userData.customerId), data, { merge: true });
      
      // Sync visual settings to bamCustomers so the entire app (and sidebar) reflects it immediately
      if (clientCustomer?.id) {
        await updateDoc(doc(db, 'bamCustomers', clientCustomer.id), {
          name: newMetadata.academyTitle || data.academyTitle || clientCustomer.name || '',
          photoUrl: newMetadata.academyPhoto || data.academyPhoto || clientCustomer.photoUrl || '',
          branding: newMetadata.branding || data.branding || clientCustomer.branding || {},
          appearance: newMetadata.appearance || data.appearance || clientCustomer.appearance || {},
          features: newMetadata.features || data.features || clientCustomer.features || {},
          sport: newMetadata.sport || data.sport || clientCustomer.sport || 'football'
        });
      }

      toast.success('Academy settings saved');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save settings');
      handleFirestoreError(error, OperationType.WRITE, 'academyMetadata');
    }
  };

  const handleNotifyOverduePayments = async () => {
    if (!currentUser || isNotifyingOverdue) return;
    setIsNotifyingOverdue(true);
    
    try {
      const debtors = allPlayers.filter(p => (p.accountBalance || 0) < 0 && p.isArchived !== true);
      
      if (debtors.length === 0) {
        toast.info('No players with overdue balances found.');
        return;
      }

      const batch = writeBatch(db);
      
      debtors.forEach(player => {
        const notifRef = doc(collection(db, 'academyNotifications'));
        batch.set(notifRef, {
          customerId: userData?.customerId || 'none',
          playerId: player.id,
          role: 'player',
          title: 'Payment Reminder',
          message: `Hello ${player.firstName}, your account balance is $${Math.abs(player.accountBalance).toFixed(2)} overdue. Please settle it soon.`,
          read: false,
          type: 'billing',
          createdAt: serverTimestamp(),
          uid: currentUser.uid
        });
      });
      
      await batch.commit();
      toast.success(`Notifications sent to ${debtors.length} players with outstanding balances.`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to send notifications');
    } finally {
      setIsNotifyingOverdue(false);
    }
  };

  const handleRunMonthlyBilling = async () => {
    if (!currentUser || isBillingRunning) return;
    
    const confirmRun = window.confirm(
      "This will apply monthly fees to all active players with billing enabled. Are you sure you want to proceed?"
    );
    if (!confirmRun) return;

    setIsBillingRunning(true);
    const results = { charged: 0, skipped: 0, errors: [] as string[] };
    
    try {
      const activePlayers = allPlayers.filter(p => p.isArchived !== true && p.monthlyFeeEnabled === true);
      
      if (activePlayers.length === 0) {
        toast.info("No active players found with monthly billing enabled.");
        setIsBillingRunning(false);
        return;
      }

      const now = new Date();
      const monthLabel = now.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      for (const player of activePlayers) {
        try {
          const fee = Number(player.monthlyFeeAmount) || 0;
          if (fee <= 0) {
            results.skipped++;
            continue;
          }

          const playerRef = doc(db, 'academyPlayers', player.id);
          const ledgerRef = doc(collection(db, 'academyTransactions'));
          
          await runTransaction(db, async (transaction) => {
            const playerSnap = await transaction.get(playerRef);
            if (!playerSnap.exists()) return;
            
            const currentData = playerSnap.data();
            const currentBalance = currentData.accountBalance || 0;
            const newBalance = currentBalance - fee;
            
            transaction.update(playerRef, { 
              accountBalance: newBalance,
              lastBillingDate: serverTimestamp()
            });
            
            transaction.set(ledgerRef, {
              customerId: userData?.customerId || 'none',
              playerId: player.id,
              type: "monthly_fee",
              amount: -fee,
              description: `Monthly Fee - ${monthLabel}`,
              timestamp: serverTimestamp(),
              uid: currentUser.uid
            });
          });
          
          results.charged++;
        } catch (err: any) {
          console.error(`Error billing player ${player.firstName}:`, err);
          results.errors.push(`${player.firstName} ${player.lastName}: ${err.message}`);
        }
      }
      
      setBillingResults(results);
      toast.success(`Billing run complete. ${results.charged} charged, ${results.errors.length} errors.`);
    } catch (error) {
      console.error(error);
      toast.error('Fatal error during billing run');
    } finally {
      setIsBillingRunning(false);
    }
  };

  const handleAddStaff  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    
    try {
      const data = {
        customerId: userData?.customerId || 'none',
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        dob: formData.get('dob') as string,
        roles: formData.getAll('roles') as string[],
        phone: formData.get('phone') as string,
        email: formData.get('email') as string,
        branchIds: formData.getAll('branchIds') as string[],
        uid: editingItem?.uid || '',
        isArchived: false,
        updatedAt: serverTimestamp(),
      };

      if (editingItem) {
        await updateDoc(doc(db, 'staff', editingItem.id), data);
        toast.success('Staff updated successfully');
      } else {
        (data as any).createdAt = serverTimestamp();
        await addDoc(collection(db, 'staff'), data);
        toast.success('Staff added successfully');
      }
      
      setShowAddStaff(false);
      setEditingItem(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'staff');
      toast.error('Failed to save staff');
    } finally {
      setIsFormSaving(false);
    }
  };

  const handleAddClass = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    
    // Time validation
    const startTime = formData.get('startTime') as string;
    const endTime = formData.get('endTime') as string;
    if (startTime && endTime && startTime >= endTime) {
      toast.error('End time must be after start time');
      setIsFormSaving(false);
      return;
    }
    
    try {
      const baseData = {
        customerId: userData?.customerId || 'none',
        startTime,
        endTime,
        fieldId: formData.get('fieldId') as string,
        courtId: formData.get('courtId') as string,
        teamId: formData.get('teamId') as string,
        branchId: formData.get('branchId') as string,
        coachIds: formData.getAll('coachIds') as string[],
        type: 'training',
        status: 'scheduled',
        uid: currentUser.uid,
        updatedAt: serverTimestamp(),
      };

      if (editingItem) {
        await updateDoc(doc(db, 'academyClasses', editingItem.id), { ...baseData, date: formData.get('date') as string });
        toast.success('Class updated successfully');
      } else {
        const startDate = new Date(formData.get('date') as string);
        const iterations = isRecurrent ? Math.min(recurrenceWeeks, 52) : 1;
        
        const fsBatch = writeBatch(db);
        for (let i = 0; i < iterations; i++) {
          const currentDate = new Date(startDate);
          currentDate.setDate(startDate.getDate() + (i * 7));
          const dateStr = currentDate.toISOString().split('T')[0];
          
          const newDocRef = doc(collection(db, 'academyClasses'));
          // In order to emulate audit adding customerId, we'll manually ensure it's there
          fsBatch.set(newDocRef, { 
            ...baseData, 
            date: dateStr,
            createdAt: serverTimestamp() 
          });
        }
        await fsBatch.commit();
        toast.success(iterations > 1 ? `Scheduled ${iterations} weekly classes` : 'Class scheduled successfully');
      }
      
      setShowAddClass(false);
      setEditingItem(null);
      setIsRecurrent(false);
      setRecurrenceWeeks(1);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'academyClasses');
      toast.error('Failed to save class');
    } finally {
      setIsFormSaving(false);
    }
  };

  const handleAddTeam  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    
    
    
    try {
      const data: any = {
        customerId: userData?.customerId || 'none',
        name: formData.get('name') || '',
        ageCategory: formData.get('ageCategory') || '',
        headCoachId: formData.get('headCoachId') || '',
        assistantCoachId: formData.get('assistantCoachId') || '',
        managerId: formData.get('managerId') || '',
        branchIds: teamBranchIds || [],
        primaryBranchId: teamPrimaryBranchId || '',
        branchId: formData.get('branchId') || '',
        genderFilter: formData.get('genderFilter') || 'mixed',
        playerIds: teamPlayerIds || [],
        uid: currentUser.uid,
        isArchived: editingItem ? (editingItem.isArchived ?? false) : false
      };
      
      Object.keys(data).forEach(key => {
        if (data[key] === undefined) {
          delete data[key];
        }
      });
      
      const teamDoc = editingItem 
        ? doc(db, 'academyTeams', editingItem.id) 
        : doc(collection(db, 'academyTeams'));
      
      await setDoc(teamDoc, data, { merge: true });
      
      setEditingItem(null);
      setShowAddTeam(false);
      setTeamBranchIds([]);
      setTeamPrimaryBranchId('');
      setTeamPlayerIds([]);
      toast.success(editingItem ? 'Team updated successfully' : 'Team added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  useEffect(() => {
    if (editingItem && showAddPlayer) {
      setPlayerAgeCategory(editingItem.ageCategory || '');
      setPlayerBranchId(editingItem.branchId || '');
    } else if (!showAddPlayer) {
      setPlayerAgeCategory('');
      setPlayerBranchId('');
    }
  }, [editingItem, showAddPlayer]);

  const handleAddPlayer  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;

    if (!editingItem && isLimitReached('players')) {
      toast.error(`Player limit reached (${usageStats.players.total}). Please upgrade your plan.`);
      return;
    }

    const formData = new FormData(e.currentTarget);
    
    
    
    try {
      console.log("Saving player with data", Object.fromEntries(formData));

      const data = {
        customerId: userData?.customerId || 'none',
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        gender: formData.get('gender') || 'male',
        dob: formData.get('dob'),
        ageCategory: formData.get('ageCategory'),
        teamId: formData.get('teamId'),
        height: formData.get('height'),
        weight: formData.get('weight'),
        address: formData.get('address'),
        primaryContact: formData.get('primaryContact'),
        primaryPhone: formData.get('primaryPhone'),
        secondaryContact: formData.get('secondaryContact'),
        secondaryPhone: formData.get('secondaryPhone'),
        school: formData.get('school'),
        branchId: formData.get('branchId'),
        email: formData.get('email'),
        uid: currentUser.uid,
        isArchived: editingItem ? (editingItem.isArchived ?? false) : false,
        accountBalance: editingItem ? (editingItem.accountBalance ?? 0) : 0,
        monthlyFeeEnabled: formData.get('monthlyFeeEnabled') === 'true',
        monthlyFeeAmount: Number(formData.get('monthlyFeeAmount')) || 0
      };
      
      await runTransaction(db, async (transaction) => {
        const playerDocRef = editingItem 
          ? doc(db, 'academyPlayers', editingItem.id) 
          : doc(collection(db, 'academyPlayers'));
        
        let currentBalance = data.accountBalance;
        const playerId = playerDocRef.id;

        // Process merchandise orders
        for (const order of selectedPlayerMerch) {
          const merchRef = doc(db, 'academyMerchandise', order.merchandiseId);
          const merchSnap = await transaction.get(merchRef);
          const merch = merchSnap.exists() ? { ...merchSnap.data() as any, id: merchSnap.id } : null;
          
          if (merch && merch.inventory) {
            const size = order.size || 'default';
            const color = order.color || 'default';
            
            const sizeInv = merch.inventory[size] || {};
            const inStock = sizeInv[color] || 0;
            
            if (inStock > 0 || (merch.inventoryType === 'unbounded')) {
              const newInventory = { ...merch.inventory };
              if (!newInventory[size]) newInventory[size] = {};
              if (inStock > 0) newInventory[size][color] -= 1;
              
              transaction.update(merchRef, { inventory: newInventory });

              if (newInventory[size]?.[color] === 5 || newInventory[size]?.[color] === 0) {
                const notifRef = doc(collection(db, 'academyNotifications'));
                transaction.set(notifRef, {
                  customerId: userData?.customerId || 'none',
                  role: 'branch_manager',
                  title: 'Low Stock Alert',
                  message: `Item ${merch.name} (${size}/${color}) has ${newInventory[size]?.[color]} items left in stock.`,
                  read: false,
                  type: 'stock',
                  date: new Date().toISOString(),
                  uid: currentUser.uid
                });
              }

              // Log inventory movement
              const moveRef = doc(collection(db, 'academyInventoryMovements'));
              transaction.set(moveRef, { customerId: userData?.customerId || 'none', 
                merchandiseId: order.merchandiseId,
                size: order.size,
                color: order.color,
                quantityChange: -1,
                movementType: 'sale',
                referenceId: playerId, // temporary ref
                uid: currentUser.uid,
                timestamp: serverTimestamp()
              });

              // Apply charge to balance
              const totalAmount = (merch as any).price || 0;
              currentBalance -= totalAmount;

              // Transaction ledger
              const ledgerRef = doc(collection(db, 'academyTransactions'));
              transaction.set(ledgerRef, { customerId: userData?.customerId || 'none', 
                playerId: playerId,
                type: "merchandise_sale",
                amount: -totalAmount,
                referenceId: "initial_setup",
                description: `Initial merchandise purchase (${(merch as any).name})`,
                uid: currentUser.uid,
                timestamp: serverTimestamp()
              });
            }
          }

          const orderDocRef = doc(collection(db, 'academyMerchandiseOrders'));
          transaction.set(orderDocRef, { customerId: userData?.customerId || 'none', 
            ...order,
            playerId,
            status: 'pending',
            amountPaid: 0,
            totalAmount: (merch as any) ? (merch as any).price : 0,
            delivered: false,
            uid: currentUser.uid
          });
        }

        // Finalize player save with updated balance
        transaction.set(playerDocRef, { customerId: userData?.customerId || 'none', ...data, accountBalance: currentBalance }, { merge: true });
      });
      
      setEditingItem(null);
      setShowAddPlayer(false);
      setSelectedPlayerMerch([]);
      toast.success(editingItem ? 'Player updated successfully' : 'Player added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const generateWhatsAppBroadcast = (title: string, details: string, link?: string, branchIds?: string[], teamIds?: string[]) => {
    setBroadcastTarget({ title, details, link, branchIds, teamIds });
  };

  const handleSendGameNotification = (game: any) => {
    const team = allTeams.find(t => t.id === game.teamId);
    const title = `Game Update: ${team?.name || 'Academy Team'} vs ${game.opponentTeam}`;
    
    let details = `🏆 Competition: ${game.gameType?.toUpperCase() || 'MATCH'}\
📅 Date: ${game.date}\
⏰ Time: ${game.time}\
📍 Venue: ${game.location || 'To be announced'}`;
    
    if (game.score) {
      details += `\
\
📊 Result: ${game.score.our} - ${game.score.opponent}`;
      const outcome = (game.score.our || 0) > (game.score.opponent || 0) ? 'WIN 🏆' : ((game.score.our || 0) < (game.score.opponent || 0) ? 'LOSS' : 'DRAW');
      details += `\
🔄 Outcome: ${outcome}`;
    } else {
      details += `\
🔄 Status: ${game.status?.toUpperCase() || 'UPCOMING'}`;
    }

    generateWhatsAppBroadcast(title, details, undefined, team?.primaryBranchId ? [team.primaryBranchId] : [], team?.id ? [team.id] : []);
  };

  const handleSendTrainingNotification = (cls: any) => {
    const team = allTeams.find(t => t.id === cls.teamId);
    const branch = allBranches.find(b => b.id === cls.branchId);
    const coachNames = cls.coachIds?.map((id: string) => {
      const c = allCoaches.find(coach => coach.id === id);
      return c ? `${c.firstName} ${c.lastName}` : null;
    }).filter(Boolean).join(', ');

    const title = `Training Session: ${team?.name || 'Academy Team'}`;
    const details = `📅 Date: ${cls.date}\
⏰ Time: ${cls.startTime} - ${cls.endTime || 'End'}\
📍 Branch: ${branch?.name || 'Main Branch'}${coachNames ? `\
👤 Coaches: ${coachNames}` : ''}`;
    generateWhatsAppBroadcast(title, details, undefined, cls.branchId ? [cls.branchId] : [], team?.id ? [team.id] : []);
  };

  const handleSendEventNotification = (event: any) => {
    const title = `🚀 NEW EVENT: ${event.title.toUpperCase()}`;
    let details = `📝 TYPE: ${event.type}\
📅 DATE: ${event.date}${event.endDate ? ` to ${event.endDate}` : ''}\
⏰ TIME: ${event.time}\
📍 VENUE: ${event.location}`;
    
    if (event.isPaid) {
      details += `\
💰 FEES: $${event.fees}${event.discountRange ? ` (${event.discountRange})` : ''}`;
    }

    const targetedTeams = event.teamIds?.map((id: string) => allTeams.find(t => t.id === id)?.name).filter(Boolean).join(', ');
    const targetedBranches = event.branchIds?.map((id: string) => allBranches.find(b => b.id === id)?.name).filter(Boolean).join(', ');

    if (targetedTeams || targetedBranches) {
      details += `\
\
🎯 TARGETED AT:`;
      if (targetedBranches) details += `\
🏢 Branches: ${targetedBranches}`;
      if (targetedTeams) details += `\
⚽ Teams: ${targetedTeams}`;
    }

    if (event.description) {
      details += `\
\
ℹ️ INFO:\
${event.description}`;
    }

    if (event.whatsappLink) {
      const waUrl = event.whatsappLink.startsWith('http') 
        ? event.whatsappLink 
        : (event.whatsappLink.includes('chat.whatsapp.com') 
          ? `https://${event.whatsappLink}` 
          : `https://wa.me/${event.whatsappLink.replace(/\\D/g, '')}`);
      details += `\
\
📌 JOIN GROUP:\
${waUrl}`;
    }

    if (event.customFields && event.customFields.length > 0) {
      details += `\
\
📋 REGISTRATION DETAILS:`;
      event.customFields.forEach((f: any) => {
        details += `\
• ${f.label}${f.required ? ' *' : ''}`;
      });
    }

    generateWhatsAppBroadcast(title, details, undefined, event.branchIds || [], event.teamIds || []);
  };

  const getEffectiveCost = (item: any) => {
    if (!merchPurchases || merchPurchases.length === 0) return item.wholesalePrice || 0;
    
    const itemPurchases = merchPurchases
      .filter(p => p.merchandiseId === item.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (itemPurchases.length > 0) {
      const latestPurchase = itemPurchases[0];
      if (latestPurchase.items && latestPurchase.items.length > 0) {
        return latestPurchase.items[0].cost;
      }
    }
    return item.wholesalePrice || 0;
  };

  
  const handleSendAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormSaving(true);
    if (!currentUser || !userData?.customerId) return;
    try {
      await addDoc(collection(db, 'academyNotifications'), {
        customerId: userData?.customerId || 'none',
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
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleAddGame  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    
    
    
    try {
      
      // Conflict Prevention Engine
      const gameDateStr = formData.get('date') as string;
      const gameTimeStr = formData.get('time') as string;
      const gameTeamId = formData.get('teamId') as string;
      
      const newStart = new Date(`${gameDateStr}T${gameTimeStr}`).getTime();
      const newEnd = newStart + (2 * 60 * 60 * 1000); // assume 2 hours for games

      let hasConflict = false;
      let conflictMsg = '';

      for (const g of academyGames) {
        if (g.date === gameDateStr && g.id !== editingItem?.id) {
          const gStart = new Date(`${g.date}T${g.time}`).getTime();
          const gEnd = gStart + (2 * 60 * 60 * 1000);

          if (newStart < gEnd && newEnd > gStart) {
            if (g.teamId === gameTeamId) {
              const t = teams.find(t => t.id === g.teamId);
              conflictMsg = `Team Conflict: ${t?.name} already has a game scheduled at ${g.time}.`;
              hasConflict = true;
              break;
            }
          }
        }
      }

      if (hasConflict) {
        toast.error(conflictMsg + ' Please resolve the conflict before proceeding.');
        return;
      }

      const data: any = {
        customerId: userData?.customerId || 'none',
        teamId: formData.get('teamId'),
        opponentTeam: formData.get('opponentTeam'),
        gameType: formData.get('gameType') || 'friendly',
        tournamentName: formData.get('gameType')?.toString().toLowerCase() === 'tournament' ? formData.get('tournamentName') : '',
        leagueName: formData.get('gameType')?.toString().toLowerCase() === 'league' ? formData.get('leagueName') : '',
        location: formData.get('location'),
        date: formData.get('date'),
        time: formData.get('time'),
        status: editingItem?.status || 'pending',
        parentsApproved: editingItem?.parentsApproved ?? false,
        uid: currentUser.uid
      };

      if (editingItem) {
        await updateDoc(doc(db, 'academyGames', editingItem.id), data);
      } else {
        await setDoc(doc(collection(db, 'academyGames')), data, { merge: true });
      }
      
      setEditingItem(null);
      setShowAddGame(false);
      setGameType('friendly');
      setGameNotification("Game details submitted to technical team");
      setTimeout(() => setGameNotification(''), 5000);
      toast.success(editingItem ? 'Game updated successfully' : 'Game added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleAddExpense = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsFormSaving(true);
    try {
      const formData = new FormData(e.currentTarget);
      const data = {
        title: formData.get('title') as string,
        category: formData.get('category') as string,
        amount: Number(formData.get('amount')),
        date: formData.get('date') as string,
        description: formData.get('description') as string,
        branchId: formData.get('branchId') as string || null,
        teamId: formData.get('teamId') as string || null,
        coachId: formData.get('coachId') as string || null,
        supplierId: formData.get('supplierId') as string || null,
        uid: currentUser.uid,
        customerId: userData?.customerId || 'none'
      };

      if (editingItem) {
        await updateDoc(doc(db, 'academyExpenses', editingItem.id), data);
        toast.success('Expense updated');
      } else {
        await addDoc(collection(db, 'academyExpenses'), { ...data, createdAt: serverTimestamp() });
        toast.success('Expense recorded');
      }
      setEditingItem(null);
      setShowAddExpense(false);
    } catch (error: any) {
      toast.error(error.message);
      handleFirestoreError(error, OperationType.WRITE, 'academyExpenses');
    } finally {
      setIsFormSaving(false);
    }
  };

  const handleAddWhatsAppGroup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsFormSaving(true);
    try {
      const formData = new FormData(e.currentTarget);
      const data = {
        name: formData.get('name') as string,
        link: formData.get('link') as string,
        description: formData.get('description') as string,
        uid: currentUser.uid,
        customerId: userData?.customerId || 'none'
      };

      if (editingItem) {
        await updateDoc(doc(db, 'academyWhatsAppGroups', editingItem.id), data);
        toast.success('WhatsApp group updated');
      } else {
        await addDoc(collection(db, 'academyWhatsAppGroups'), { ...data, createdAt: serverTimestamp() });
        toast.success('WhatsApp group added');
      }
      setEditingItem(null);
    } catch (error: any) {
      toast.error(error.message);
      handleFirestoreError(error, OperationType.WRITE, 'academyWhatsAppGroups');
    } finally {
      setIsFormSaving(false);
    }
  };

  const handleAddPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    if (!currentUser || isFormSaving) return;
    if (!paymentPlayerId) {
      toast.error('Please select a player');
      return;
    }
    const formData = new FormData(e.currentTarget);
    setIsFormSaving(true);
    
    try {
      const data = {
        customerId: userData?.customerId || 'none',
        playerId: paymentPlayerId,
        type: formData.get('type') as 'monthly' | 'walk-in',
        amount: Number(formData.get('amount')),
        date: formData.get('date') as string,
        sessionsIncluded: Number(formData.get('sessionsIncluded')),
        monthsToPay: formData.get('type') === 'monthly' ? Number(formData.get('monthsToPay')) : undefined,
        uid: currentUser.uid
      };
      
      await runTransaction(db, async (transaction) => {
        const playerRef = doc(db, 'academyPlayers', data.playerId);
        const playerSnap = await transaction.get(playerRef);
        
        if (!playerSnap.exists()) {
          throw new Error('Player not found');
        }

        const playerData = playerSnap.data() as Player;
        let newBalance = playerData.accountBalance || 0;

        // If editing, revert old amount
        if (editingItem) {
          const oldPaymentRef = doc(db, 'academyPayments', editingItem.id);
          const oldPaymentSnap = await transaction.get(oldPaymentRef);
          if (oldPaymentSnap.exists()) {
            const oldPaymentData = oldPaymentSnap.data();
            newBalance -= (oldPaymentData.amount || 0);

            // Log reversal for the edit
            const reversalTxRef = doc(collection(db, 'academyTransactions'));
            transaction.set(reversalTxRef, { customerId: userData?.customerId || 'none', 
              playerId: data.playerId,
              type: "payment_reversal",
              amount: -(oldPaymentData.amount || 0),
              referenceId: editingItem.id,
              description: `Reversal for payment edit (Original date: ${oldPaymentData.date})`,
              uid: currentUser.uid,
              timestamp: serverTimestamp()
            });
          }
        }

        // Apply new amount
        newBalance += data.amount;

        const paymentDoc = editingItem 
          ? doc(db, 'academyPayments', editingItem.id) 
          : doc(collection(db, 'academyPayments'));
        
        transaction.set(paymentDoc, data);
        transaction.update(playerRef, { accountBalance: newBalance });

        // Create transaction ledger entry
        const ledgerRef = doc(collection(db, 'academyTransactions'));
        transaction.set(ledgerRef, { customerId: userData?.customerId || 'none', 
          playerId: data.playerId,
          type: "payment",
          amount: data.amount,
          referenceId: paymentDoc.id,
          description: `Payment recorded (${data.type})`,
          uid: currentUser.uid,
          timestamp: serverTimestamp()
        });
      });
      
      setEditingItem(null);
      setShowAddPayment(false);
      setPaymentType('monthly');
      setPaymentPlayerId('');
      setPaymentPlayerSearch('');
      toast.success(editingItem ? 'Payment updated successfully' : 'Payment added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleAddMerch  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    
    
    
    try {
      if (editingItem) {
        const item = merchItems[0];
        const data = {
        customerId: userData?.customerId || 'none',
          name: item.name,
          type: item.type,
          price: Number(item.price),
          wholesalePrice: Number(item.wholesalePrice),
          supplierId: merchSupplierId,
          uid: currentUser.uid
        };
        await setDoc(doc(db, 'academyMerchandise', editingItem.id), data, { merge: true });
      } else {
        for (const item of merchItems) {
          const data = {
        customerId: userData?.customerId || 'none',
            name: item.name,
            type: item.type,
            price: Number(item.price),
            wholesalePrice: Number(item.wholesalePrice),
            supplierId: merchSupplierId,
            uid: currentUser.uid
          };
          const merchDoc = doc(collection(db, 'academyMerchandise'));
          await setDoc(merchDoc, data, { merge: true });
        }
      }
      setEditingItem(null);
      setShowAddMerch(false);
      setMerchItems([{ name: '', type: 'kit', price: 0, wholesalePrice: 0 }]);
      setMerchSupplierId('');
      toast.success(editingItem ? 'Merchandise updated successfully' : 'Merchandise added successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleEditOrder = (order: any) => {
    setEditingItem(order);
    setOrderPlayerId(order.playerId || '');
    const player = allPlayers.find(p => p.id === order.playerId);
    setOrderPlayerSearch(player ? `${player.firstName} ${player.lastName}` : '');
    
    if (order.items && order.items.length > 0) {
      setOrderItems(order.items);
    } else {
      // Legacy order support
      setOrderItems([{
        merchandiseId: order.merchandiseId || '',
        size: order.size || '',
        color: order.color || '',
        quantity: order.quantity || 1,
        cost: order.price || 0,
        isPrinting: order.printing || false,
        printingCost: order.printingFees || 0,
        printingDetails: order.printingDetails || '',
        jerseyNumber: order.jerseyNumber || ''
      }]);
    }
    
    setShowAddOrder(true);
  };

  const handleAddOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    
    if (!orderPlayerId || orderItems.length === 0 || orderItems.some(i => !i.merchandiseId)) {
      toast.error('Please select a player and at least one merchandise item');
      return;
    }

    setIsFormSaving(true);
    
    try {
      await runTransaction(db, async (transaction) => {
        const orderId = editingItem ? editingItem.id : doc(collection(db, 'academyMerchandiseOrders')).id;
        const totalAmount = orderItems.reduce((acc, item) => acc + (item.cost * item.quantity + (item.isPrinting ? item.printingCost : 0)), 0);

        // --- 1. PERFORM ALL READS ---
        
        // a) Read old merchandise inventory (if editing)
        const oldMerchSnaps = new Map<string, any>();
        if (editingItem && editingItem.items) {
          for (const oldItem of (editingItem.items as any[])) {
            if (!oldItem.merchandiseId) continue;
            if (!oldMerchSnaps.has(oldItem.merchandiseId)) {
               const mRef = doc(db, 'academyMerchandise', oldItem.merchandiseId);
               const snap = await transaction.get(mRef);
               oldMerchSnaps.set(oldItem.merchandiseId, snap.exists() ? snap.data() : null);
            }
          }
        }
        
        // b) Read player balance
        const playerRef = doc(db, 'academyPlayers', orderPlayerId);
        const playerSnap = await transaction.get(playerRef);
        const playerData = playerSnap.exists() ? playerSnap.data() : null;

        // c) Read new merchandise inventory
        const newMerchSnaps = new Map<string, any>();
        for (const newItem of orderItems) {
          if (!newItem.merchandiseId) continue;
          if (!newMerchSnaps.has(newItem.merchandiseId) && !oldMerchSnaps.has(newItem.merchandiseId)) {
             const mRef = doc(db, 'academyMerchandise', newItem.merchandiseId);
             const snap = await transaction.get(mRef);
             newMerchSnaps.set(newItem.merchandiseId, snap.exists() ? snap.data() : null);
          } else if (oldMerchSnaps.has(newItem.merchandiseId) && !newMerchSnaps.has(newItem.merchandiseId)) {
             newMerchSnaps.set(newItem.merchandiseId, oldMerchSnaps.get(newItem.merchandiseId));
          }
        }

        // --- 2. PERFORM ALL WRITES ---
        
        // Keep track of modified merchandise inventories
        const modifiedMerchInventories = new Map<string, any>();

        // a) Revert inventory from old items
        if (editingItem && editingItem.items) {
          for (const oldItem of (editingItem.items as any[])) {
            if (!oldItem.merchandiseId) continue;
            const data = oldMerchSnaps.get(oldItem.merchandiseId);
            if (data) {
              const inv = modifiedMerchInventories.has(oldItem.merchandiseId) ? modifiedMerchInventories.get(oldItem.merchandiseId) : { ...(data.inventory || {}) };
              const s = oldItem.size || 'default';
              const c = oldItem.color || 'default';
              if (inv[s] && inv[s][c] !== undefined) {
                inv[s][c] += Number(oldItem.quantity);
                modifiedMerchInventories.set(oldItem.merchandiseId, inv);
              }
            }
          }
        }

        // b) Deduct new inventory and log movements
        for (const newItem of orderItems) {
          if (!newItem.merchandiseId) continue;
          const data = newMerchSnaps.get(newItem.merchandiseId);
          if (data) {
            const inv = modifiedMerchInventories.has(newItem.merchandiseId) ? modifiedMerchInventories.get(newItem.merchandiseId) : { ...(data.inventory || {}) };
            const s = newItem.size || 'default';
            const c = newItem.color || 'default';
            if (inv[s] && inv[s][c] !== undefined) {
              inv[s][c] -= Number(newItem.quantity);
              modifiedMerchInventories.set(newItem.merchandiseId, inv);
            }

            const moveRef = doc(collection(db, 'academyInventoryMovements'));
            transaction.set(moveRef, {
              customerId: userData?.customerId || 'none',
              merchandiseId: newItem.merchandiseId,
              size: s,
              color: c,
              quantityChange: -newItem.quantity,
              movementType: editingItem ? 'order_edit' : 'order',
              referenceId: orderId,
              uid: currentUser.uid,
              timestamp: serverTimestamp()
            });
          }
        }
        
        // Apply merchandise inventory updates
        for (const [merchId, inv] of modifiedMerchInventories.entries()) {
           transaction.update(doc(db, 'academyMerchandise', merchId), { inventory: inv });
        }

        // c) Charge/Update player account balance
        if (playerData) {
          let currentBalance = playerData.accountBalance || 0;
          
          if (editingItem && editingItem.totalAmount !== undefined) {
            currentBalance += editingItem.totalAmount;
          }
          
          transaction.update(playerRef, { accountBalance: currentBalance - totalAmount });

          const ledgerRef = doc(collection(db, 'academyTransactions'));
          transaction.set(ledgerRef, {
            customerId: userData?.customerId || 'none',
            playerId: orderPlayerId,
            type: editingItem ? "merchandise_sale_edit" : "merchandise_sale",
            amount: -totalAmount,
            referenceId: orderId,
            description: editingItem ? "Updated merchandise sale" : "Merchandise sale",
            uid: currentUser.uid,
            timestamp: serverTimestamp()
          });
        }

        // d) Save order
        const orderData = {
          customerId: userData?.customerId || 'none',
          playerId: orderPlayerId,
          items: orderItems,
          status: editingItem?.status || 'pending',
          date: editingItem?.date || new Date().toISOString().split('T')[0],
          totalAmount,
          uid: currentUser.uid,
          createdAt: editingItem?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        transaction.set(doc(db, 'academyMerchandiseOrders', orderId), orderData, { merge: true });
      });

      setShowAddOrder(false);
      setEditingItem(null);
      setOrderItems([{ merchandiseId: '', size: '', color: '', quantity: 1, cost: 0, isPrinting: false, printingCost: 0, printingDetails: '' }]);
      setOrderPlayerId('');
      setOrderPlayerSearch('');
      toast.success(editingItem ? 'Order updated successfully' : 'Order recorded successfully');
    } catch (error: any) {
      console.error(error);
      handleFirestoreError(error, OperationType.WRITE, 'academyMerchandiseOrders');
    } finally {
      setIsFormSaving(false);
    }
  };

  const handleAddPurchase  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    
    
    
    try {
      const totalCost = purchaseItems.reduce((sum, item) => sum + (item.quantity * item.cost), 0);
      const formData = new FormData(e.currentTarget as HTMLFormElement);
      const purchaseDate = formData.get('purchaseDate') as string;
      
      await runTransaction(db, async (transaction) => {
        const purchaseId = editingItem ? editingItem.id : doc(collection(db, 'academyMerchandisePurchases')).id;
        const purchaseDocRef = doc(db, 'academyMerchandisePurchases', purchaseId);

        const purchaseData = {
          customerId: userData?.customerId || 'none',
          supplierId: purchaseSupplierId,
          merchandiseId: purchaseMerchId,
          items: purchaseItems,
          totalCost,
          amountPaid: purchaseAmountPaid,
          date: purchaseDate ? new Date(purchaseDate).toISOString() : new Date().toISOString(),
          uid: currentUser.uid
        };

        // 1. Read necessary documents
        let oldMerchSnap;
        const merchRef = doc(db, 'academyMerchandise', purchaseMerchId);
        const merchSnap = await transaction.get(merchRef);
        if (!merchSnap.exists()) throw new Error('Merchandise not found');

        const merchInv = { ...(merchSnap.data()?.inventory || {}) };

        if (editingItem && editingItem.merchandiseId !== purchaseMerchId) {
          oldMerchSnap = await transaction.get(doc(db, 'academyMerchandise', editingItem.merchandiseId));
        }

        // 2. Revert previous quantities if editing
        if (editingItem) {
          const oldMerchId = editingItem.merchandiseId;
          const isSameMerch = oldMerchId === purchaseMerchId;
          
          let oldInv;
          if (isSameMerch) {
            oldInv = merchInv;
          } else if (oldMerchSnap?.exists()) {
            oldInv = { ...(oldMerchSnap.data()?.inventory || {}) };
          }

          if (oldInv) {
            editingItem.items.forEach((item: any) => {
              const s = item.size || 'default';
              const c = item.color || 'default';
              if (oldInv[s] && oldInv[s][c] !== undefined) {
                oldInv[s][c] -= item.quantity;
                
                // Log revert movement
                const revertMoveRef = doc(collection(db, 'academyInventoryMovements'));
                transaction.set(revertMoveRef, { customerId: userData?.customerId || 'none', 
                  merchandiseId: oldMerchId,
                  size: s,
                  color: c,
                  quantityChange: -item.quantity,
                  movementType: 'purchase_edit_revert',
                  referenceId: purchaseId,
                  uid: currentUser.uid,
                  timestamp: serverTimestamp()
                });
              }
            });

            if (!isSameMerch) {
              transaction.update(doc(db, 'academyMerchandise', oldMerchId), { inventory: oldInv });
            }
          }
        }

        // 3. Apply new quantities
        purchaseItems.forEach(item => {
          const s = item.size || 'default';
          const c = item.color || 'default';
          if (!merchInv[s]) merchInv[s] = {};
          merchInv[s][c] = (merchInv[s][c] || 0) + item.quantity;
          
          // Log apply movement
          const moveRef = doc(collection(db, 'academyInventoryMovements'));
          transaction.set(moveRef, { customerId: userData?.customerId || 'none', 
            merchandiseId: purchaseMerchId,
            size: s,
            color: c,
            quantityChange: item.quantity,
            movementType: editingItem ? 'purchase_edit_apply' : 'restock',
            referenceId: purchaseId,
            uid: currentUser.uid,
            timestamp: serverTimestamp()
          });
        });

        transaction.set(purchaseDocRef, purchaseData, { merge: true });
        transaction.update(merchRef, { inventory: merchInv });
      });
      
      setEditingItem(null);
      setShowAddPurchase(false);
      setPurchaseItems([{ size: '', color: '', quantity: 1, cost: 0 }]);
      setPurchaseSupplierId('');
      setPurchaseMerchId('');
      setPurchaseAmountPaid(0);
      toast.success(editingItem ? 'Purchase updated successfully' : 'Purchase added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleAddSupplier  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    
    
    
    try {
      const data = {
        customerId: userData?.customerId || 'none',
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        type: formData.get('type') as string,
        itemTypes: supplierItems,
        uid: currentUser.uid
      };
      
      const supplierDoc = editingItem 
        ? doc(db, 'academySuppliers', editingItem.id) 
        : doc(collection(db, 'academySuppliers'));
      
      await setDoc(supplierDoc, data, { merge: true });
      
      setEditingItem(null);
      setShowAddSupplier(false);
      toast.success(editingItem ? 'Supplier updated successfully' : 'Supplier added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleManualAdjustment = async (playerId: string) => {
    if (!currentUser || !adjustmentAmount) return;
    
    try {
      const isCredit = adjustmentType === 'credit_adjustment';
      const actualAmount = isCredit ? adjustmentAmount : -adjustmentAmount;
      
      await runTransaction(db, async (transaction) => {
        const playerRef = doc(db, 'academyPlayers', playerId);
        const playerSnap = await transaction.get(playerRef);
        
        if (!playerSnap.exists()) throw new Error('Player not found');
        
        const currentBalance = playerSnap.data()?.accountBalance || 0;
        transaction.update(playerRef, { accountBalance: currentBalance + actualAmount });

        // Transaction record
        const ledgerRef = doc(collection(db, 'academyTransactions'));
        transaction.set(ledgerRef, { customerId: userData?.customerId || 'none', 
          playerId: playerId,
          type: adjustmentType,
          amount: actualAmount,
          referenceId: "manual_adjustment",
          description: adjustmentDescription || `Manual adjustment: ${adjustmentType.replace('_', ' ')}`,
          uid: currentUser.uid,
          timestamp: serverTimestamp()
        });
      });

      setShowAdjustmentForm(false);
      setAdjustmentAmount(0);
      setAdjustmentDescription('');
      toast.success('Adjustment applied successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const expandShortMapLink = async (url: string, setter: (val: string) => void) => {
    if (!url.includes('maps.app.goo.gl') && !url.includes('goo.gl/maps')) return;
    try {
      toast.loading('Expanding short map link...', { id: 'expand-link' });
      const res = await fetch(`https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(url)}`);
      const text = await res.text();
      const titleMatch = text.match(/<title>(https:\/\/www\.google\.com\/maps.*?)<\/title>/);
      if (titleMatch) {
         setter(titleMatch[1]);
         toast.success("Short map link expanded automatically!", { id: 'expand-link' });
      } else {
         toast.dismiss('expand-link');
      }
    } catch(e) {
      toast.dismiss('expand-link');
    }
  };

  const getEmbedUrl = (inputUrl: string) => {
    if (!inputUrl) return '';
    const url = inputUrl.trim();
    if (url.includes('google.com/maps') && url.includes('/embed')) return url;
    
    try {
      // If it's already an iframe tag, extract the src
      if (url.includes('<iframe')) {
        const match = url.match(/src="([^"]+)"/);
        if (match) return match[1];
      }
      
      // If it's a URL, try extracting meaningful parts instead of searching the whole URL
      if (url.startsWith('http')) {
        const urlObj = new URL(url);
        
        // Exact marker coordinate match from google maps data parameters (highest priority)
        const dataMatch = url.match(/!3d(-?\\d+\\.\\d+).*?!4d(-?\\d+\\.\\d+)/);
        if (dataMatch) {
          return `https://maps.google.com/maps?q=${dataMatch[1]},${dataMatch[2]}&output=embed`;
        }

        // Match place names from /place/ URL path (high priority)
        if (url.includes('/place/')) {
          const parts = url.split('/place/');
          const query = parts[1]?.split('/')[0] || '';
           // query is usually already URL encoded in the path, e.g. Some+Location
          if (query) return `https://maps.google.com/maps?q=${query}&output=embed`;
        }

        // Exact coordinate match from maps URL path: /@lat,lng,z (viewport)
        const coordsMatch = urlObj.pathname.match(/@(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)/);
        if (coordsMatch) {
          return `https://maps.google.com/maps?q=${coordsMatch[1]},${coordsMatch[2]}&output=embed`;
        }
        
        // Match from 'q' or 'query' URL params
        if (urlObj.searchParams.has('q')) {
          return `https://maps.google.com/maps?q=${encodeURIComponent(urlObj.searchParams.get('q') || '')}&output=embed`;
        }
        if (urlObj.searchParams.has('query')) {
          return `https://maps.google.com/maps?q=${encodeURIComponent(urlObj.searchParams.get('query') || '')}&output=embed`;
        }
        
        // If it's a short URL or we couldn't parse it well, just search the domain stripped URL 
        // to prevent global map failure (searching Google Maps for "https://goo.gl/..." breaks)
        return `https://maps.google.com/maps?q=${encodeURIComponent(url.replace(/(^\w+:|^)\/\//, ''))}&output=embed`;
      }

      // Default fallback for any other string
      return `https://maps.google.com/maps?q=${encodeURIComponent(url)}&output=embed`;
    } catch (e) {
      console.error("Error parsing map URL", e);
      return `https://maps.google.com/maps?q=${encodeURIComponent(inputUrl)}&output=embed`;
    }
  };

  const handleAddBranch  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) {
      toast.error('You must be logged in to perform this action. Opening login...');
      login();
      return;
    }

    if (!editingItem && isLimitReached('branches')) {
      toast.error(`Branch limit reached (${usageStats.branches.total}). Please upgrade your plan.`);
      return;
    }
    
    const formData = new FormData(e.currentTarget);
    
    
    try {
      const data = {
        customerId: userData?.customerId || 'none',
        name: String(formData.get('name') || '').trim(),
        city: String(formData.get('city') || '').trim(),
        address: String(formData.get('address') || '').trim(),
        contactPerson: String(formData.get('contactPerson') || '').trim(),
        mapLink: branchGoogleMapLink.trim() ? getEmbedUrl(branchGoogleMapLink.trim()) : '',
        googleMapLink: branchGoogleMapLink.trim(),
        phone: String(formData.get('phone') || '').trim(),
        managerId: branchManagerId || null,
        schedule: branchSchedule || [],
        courts: branchCourts.map(c => ({
          ...c,
          mapLink: c.googleMapLink ? getEmbedUrl(c.googleMapLink.trim()) : ''
        })) || [],
        uid: currentUser.uid,
        updatedAt: new Date().toISOString(),
        isArchived: editingItem ? (editingItem.isArchived ?? false) : false
      };

      if (!data.name) {
        toast.error('Branch name is required');
        return;
      }

      const branchDoc = editingItem 
        ? doc(db, 'academyBranches', editingItem.id) 
        : doc(collection(db, 'academyBranches'));
      
      await setDoc(branchDoc, data, { merge: true });
      
      setEditingItem(null);
      setShowAddBranch(false);
      setBranchSchedule([]);
      setBranchCourts([]);
      setBranchManagerId('');
      setBranchManagerSearch('');
      setBranchMapLink('');
      toast.success(editingItem ? 'Branch updated successfully' : 'Branch added successfully');
    
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const getPlayerPaymentStatus = (playerId: string) => {
    const player = players.find(p => p.id === playerId);
    const balance = player?.accountBalance || 0;
    
    const warningGraceDays = academyMetadata?.paymentWarningDays || 10;
    const lockoutDays = academyMetadata?.paymentLockoutDays || 10;
    const billingDueDay = academyMetadata?.billingDueDay || 1;
    
    const now = new Date();
    const dueDate = new Date(now.getFullYear(), now.getMonth(), billingDueDay);
    const timeDiff = now.getTime() - dueDate.getTime();
    const daysSinceDue = Math.floor(timeDiff / (1000 * 3600 * 24));
    
    const isUnpaid = balance < 0;
    const isLocked = isUnpaid && daysSinceDue > lockoutDays;
    const isWarning = isUnpaid && !isLocked;
    const pendingAmount = Math.max(0, -balance);
    
    return {
      isLate: isWarning,
      daysPastDue: Math.max(0, daysSinceDue),
      isExpired: isLocked,
      sessionsLeft: balance,
      balance,
      pendingAmount,
      dueDate: dueDate.toISOString().split('T')[0]
    };
  };

  const markAttendance = async (classId: string, playerId: string, status: 'present' | 'absent' | 'excused' | 'did not attend', force: boolean = false) => {
    if (!currentUser) return;
    
    const existing = attendances.find(a => a.classId === classId && a.playerId === playerId);
    let forcedOverrideOccurred = false;
    let expiredPaymentSummary = '';
    
    let paymentStatusDetails: any = {};
    if (status === 'present' && !force && existing?.status !== 'present') {
      const paymentStatus = getPlayerPaymentStatus(playerId);
      paymentStatusDetails = paymentStatus;
      if (paymentStatus.isExpired) {
        if (['admin', 'bam_super_admin', 'bam_support', 'branch_manager', 'technical_director'].includes(userData?.role || '')) {
          if (!window.confirm('This player\'s balance is blocking attendance. Do you want to force attendance?')) {
            return;
          }
          forcedOverrideOccurred = true;
          expiredPaymentSummary = `Expired - Debt amount: ${paymentStatus.pendingAmount}`;
        } else {
          toast.error('Monthly payment overdue. Cannot mark attendance.');
          return;
        }
      }
    } else if (force) {
      forcedOverrideOccurred = true;
      paymentStatusDetails = getPlayerPaymentStatus(playerId);
      expiredPaymentSummary = `Expired - Debt amount: ${paymentStatusDetails.pendingAmount}`;
    }

    try {
      if (existing) {
        if (existing.status === status) {
          await deleteDoc(doc(db, 'academyAttendance', existing.id));
        } else {
          await updateDoc(doc(db, 'academyAttendance', existing.id), { status });
        }
      } else {
        await addDoc(collection(db, 'academyAttendance'), { customerId: userData?.customerId || 'none',  classId, playerId, status, uid: currentUser.uid });
      }

      // Log the override if it happened
      if (forcedOverrideOccurred) {
        const cls = classes.find(c => c.id === classId);
        const player = allPlayers.find(p => p.id === playerId);
        
        await addDoc(collection(db, 'academyAuditLogs'), { customerId: userData?.customerId || 'none', 
          action: 'forced_attendance',
          playerId,
          classId,
          teamId: cls?.teamId || null,
          branchId: cls?.branchId || player?.branchId || null,
          performedByUid: currentUser.uid,
          performedByRole: userData?.role || 'unknown',
          previousPaymentStatus: expiredPaymentSummary,
          paymentState: paymentStatusDetails.isExpired ? 'locked' : (paymentStatusDetails.isLate ? 'warning' : 'paid'),
          daysSinceDue: paymentStatusDetails.daysPastDue,
          dueDate: paymentStatusDetails.dueDate,
          currentCycle: { month: new Date().getMonth() + 1, year: new Date().getFullYear() },
          attendanceStatusApplied: status,
          timestamp: serverTimestamp()
        });
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleCoachCheckIn = async (classId: string, coachId: string, type: string = 'training') => {
    const cls = type === 'game' ? academyGames.find(g => g.id === classId) : type === 'seminar' ? academySeminars.find(s => s.id === classId) : classes.find(c => c.id === classId);
    if (!cls) return;

    const now = new Date();
    const timeStr = type === 'game' ? (cls as any).time : type === 'seminar' ? (cls as any).time : (cls as any).startTime;
    const [hours, minutes] = timeStr.split(':').map(Number);
    const startTime = new Date();
    startTime.setHours(hours, minutes, 0, 0);

    const diffMs = now.getTime() - startTime.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    const status = diffMins <= 0 ? 'on time' : 'late';
    const delayMinutes = diffMins > 0 ? diffMins : 0;

    const newAttendance = {
      coachId,
      checkInTime: now.toLocaleTimeString(),
      status,
      delayMinutes
    };

    const updatedCoachAttendance = [...(cls.coachAttendance || []), newAttendance];

    try {
      if (type === 'game') {
        await updateDoc(doc(db, 'academyGames', classId), {
          coachAttendance: updatedCoachAttendance
        });
      } else if (type === 'seminar') {
        await updateDoc(doc(db, 'academySeminars', classId), {
          coachAttendance: updatedCoachAttendance
        });
      } else {
        await updateDoc(doc(db, 'academyClasses', classId), {
          coachAttendance: updatedCoachAttendance
        });
      }
      setActiveSession((s: any) => s && s.id === classId ? { ...s, coachAttendance: updatedCoachAttendance } : s);
      toast.success('Coach checked in successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleCoachUncheckIn = async (classId: string, coachId: string, type: string = 'training') => {
    const cls = type === 'game' ? academyGames.find(g => g.id === classId) : type === 'seminar' ? academySeminars.find(s => s.id === classId) : classes.find(c => c.id === classId);
    if (!cls) return;

    const updatedCoachAttendance = (cls.coachAttendance || []).filter(a => a.coachId !== coachId);

    try {
      if (type === 'game') {
        await updateDoc(doc(db, 'academyGames', classId), {
          coachAttendance: updatedCoachAttendance
        });
      } else if (type === 'seminar') {
        await updateDoc(doc(db, 'academySeminars', classId), {
          coachAttendance: updatedCoachAttendance
        });
      } else {
        await updateDoc(doc(db, 'academyClasses', classId), {
          coachAttendance: updatedCoachAttendance
        });
      }
      setActiveSession((s: any) => s && s.id === classId ? { ...s, coachAttendance: updatedCoachAttendance } : s);
      toast.success('Coach checked out successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    }
  };

  const deleteDocHandler = (collectionName: string, id: string) => {
    setDeleteTarget({ collectionName, id });
    setShowDeleteConfirm(true);
  };

  const executeDelete = async () => {
    if (deleteTarget) {
      const { collectionName, id } = deleteTarget;
      try { 
        await runTransaction(db, async (transaction) => {
          // 1. Reconcile merchandise inventory before deletion
          if (collectionName === 'academyMerchandiseOrders') {
            const orderRef = doc(db, 'academyMerchandiseOrders', id);
            const orderSnap = await transaction.get(orderRef);
            if (orderSnap.exists()) {
              const orderData = orderSnap.data();
              
              // Revert balance charge
              const playerRef = doc(db, 'academyPlayers', orderData.playerId);
              const playerSnap = await transaction.get(playerRef);
              if (playerSnap.exists()) {
                const currentBalance = playerSnap.data()?.accountBalance || 0;
                transaction.update(playerRef, { accountBalance: currentBalance + (orderData.totalAmount || 0) });

                // Ledger reversal
                const revLedgerRef = doc(collection(db, 'academyTransactions'));
                transaction.set(revLedgerRef, { customerId: userData?.customerId || 'none', 
                  playerId: orderData.playerId,
                  type: "merchandise_sale_deletion_reversal",
                  amount: orderData.totalAmount || 0,
                  referenceId: id,
                  description: `Reversal for merchandise order deletion`,
                  uid: currentUser?.uid,
                  timestamp: serverTimestamp()
                });
              }

              const merchRef = doc(db, 'academyMerchandise', orderData.merchandiseId);
              const merchSnap = await transaction.get(merchRef);
              if (merchSnap.exists()) {
                const inventory = { ...(merchSnap.data()?.inventory || {}) };
                if (inventory[orderData.size] && inventory[orderData.size][orderData.color] !== undefined) {
                  inventory[orderData.size][orderData.color] += 1;
                  transaction.update(merchRef, { inventory });

                  // Log movement
                  const moveRef = doc(collection(db, 'academyInventoryMovements'));
                  transaction.set(moveRef, { customerId: userData?.customerId || 'none', 
                    merchandiseId: orderData.merchandiseId,
                    size: orderData.size,
                    color: orderData.color,
                    quantityChange: 1,
                    movementType: 'order_delete_revert',
                    referenceId: id,
                    uid: currentUser?.uid,
                    timestamp: serverTimestamp()
                  });
                }
              }
            }
          } else if (collectionName === 'academyMerchandisePurchases') {
            const purchaseRef = doc(db, 'academyMerchandisePurchases', id);
            const purchaseSnap = await transaction.get(purchaseRef);
            if (purchaseSnap.exists()) {
              const purchaseData = purchaseSnap.data();
              const merchRef = doc(db, 'academyMerchandise', purchaseData.merchandiseId);
              const merchSnap = await transaction.get(merchRef);
              if (merchSnap.exists()) {
                const inventory = { ...(merchSnap.data()?.inventory || {}) };
                const items = purchaseData.items || [];
                
                for (const item of items) {
                  if (inventory[item.size] && inventory[item.size][item.color] !== undefined) {
                    const currentStock = inventory[item.size][item.color];
                    if (currentStock < item.quantity) {
                      throw new Error(`Cannot delete purchase: stock would go negative for ${item.size} - ${item.color} (Current: ${currentStock}, Needs: ${item.quantity})`);
                    }
                    inventory[item.size][item.color] -= item.quantity;

                    // Log movement
                    const moveRef = doc(collection(db, 'academyInventoryMovements'));
                    transaction.set(moveRef, { customerId: userData?.customerId || 'none', 
                      merchandiseId: purchaseData.merchandiseId,
                      size: item.size,
                      color: item.color,
                      quantityChange: -item.quantity,
                      movementType: 'purchase_delete_revert',
                      referenceId: id,
                      uid: currentUser?.uid,
                      timestamp: serverTimestamp()
                    });
                  }
                }
                transaction.update(merchRef, { inventory });
              }
            }
          } else if (collectionName === 'academyPayments') {
            const paymentRef = doc(db, 'academyPayments', id);
            const paymentSnap = await transaction.get(paymentRef);
            if (paymentSnap.exists()) {
              const paymentData = paymentSnap.data();
              const playerRef = doc(db, 'academyPlayers', paymentData.playerId);
              const playerSnap = await transaction.get(playerRef);
              
              if (playerSnap.exists()) {
                const currentBalance = playerSnap.data()?.accountBalance || 0;
                transaction.update(playerRef, { accountBalance: currentBalance - (paymentData.amount || 0) });
                
                // Log reversal
                const reversalTxRef = doc(collection(db, 'academyTransactions'));
                transaction.set(reversalTxRef, { customerId: userData?.customerId || 'none', 
                  playerId: paymentData.playerId,
                  type: "payment_deletion_reversal",
                  amount: -(paymentData.amount || 0),
                  referenceId: id,
                  description: `Reversal due to payment deletion (Original date: ${paymentData.date})`,
                  uid: currentUser?.uid,
                  timestamp: serverTimestamp()
                });
              }
            }
          }

          // 2. Archive or Delete
          const coreEntities = ['academyPlayers', 'academyTeams', 'academyCoaches', 'staff', 'academyBranches'];
          const isCoreEntity = coreEntities.includes(collectionName);
          const targetRef = doc(db, collectionName, id);

          if (isCoreEntity) {
            transaction.update(targetRef, { isArchived: true });
            
            // Cascading Archive Logic (Soft Deletes)
            if (collectionName === 'academyBranches') {
               // Archive all teams in branch
               allTeams.filter(t => t.primaryBranchId === id).forEach(t => {
                 transaction.update(doc(db, 'academyTeams', t.id), { isArchived: true });
               });
               // Archive all players in branch
               allPlayers.filter(p => p.branchId === id).forEach(p => {
                 transaction.update(doc(db, 'academyPlayers', p.id), { isArchived: true });
               });
            } else if (collectionName === 'academyTeams') {
               // Archive all players in team
               allPlayers.filter(p => p.teamId === id).forEach(p => {
                 transaction.update(doc(db, 'academyPlayers', p.id), { isArchived: true });
               });
            }
          } else {
            transaction.delete(targetRef);
            
            // Cascading Hard Deletes
            if (collectionName === 'academyClasses') {
               // Delete associated attendance records
               const classAttendances = attendances.filter(a => a.classId === id);
               classAttendances.forEach(a => {
                  transaction.delete(doc(db, 'academyAttendance', a.id));
               });
            } else if (collectionName === 'academyEvents') {
               // If events have extra dependencies, we will clean them here
            }
          }
        });

        const coreEntities = ['academyPlayers', 'academyTeams', 'academyCoaches', 'staff', 'academyBranches'];
        if (coreEntities.includes(collectionName)) {
          toast.success('Item archived successfully');
        } else {
          toast.success('Item deleted successfully');
        }

        if (selectedClassForAttendance?.id === id) {
          setSelectedClassForAttendance(null);
        }
      } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
      setShowDeleteConfirm(false);
      setDeleteTarget(null);
    }
  };

  // Analytics
  const totalClasses = classes.filter(c => !(c as any).isArchived).length;
  const totalRevenue = React.useMemo(() => {
    const pSum = allPayments
      .filter(p => !p.isArchived && (p.status === 'paid' || p.status === 'completed'))
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const mSum = merchOrders
      .filter(o => !o.isArchived && o.status === 'paid')
      .reduce((sum, o) => {
        const item = allMerchandise.find(m => m.id === o.merchandiseId);
        return sum + (Number(o.totalAmount) || (item ? Number(item.price) : 0) || 0);
      }, 0);
    return pSum + mSum;
  }, [allPayments, merchOrders, allMerchandise]);

  const totalExpenses = React.useMemo(() => {
    const eSum = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const mpSum = merchPurchases.reduce((sum, p) => sum + (Number(p.amountPaid) || Number(p.totalCost) || 0), 0);
    const cpSum = coachPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return eSum + mpSum + cpSum;
  }, [expenses, merchPurchases, coachPayments]);

  const netProfit = totalRevenue - totalExpenses;

  const handleAddEvent  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    
    
    try {
      const eventData: any = {
        customerId: userData?.customerId || 'none',
        title: formData.get('title') || 'Untitled Event',
        description: formData.get('description') || '',
        type: formData.get('type') || eventFormType,
        date: formData.get('date'),
        endDate: formData.get('endDate') || null,
        time: formData.get('time'),
        location: formData.get('location'),
        fees: Number(formData.get('fees')) || 0,
        discountRange: formData.get('discountRange') || null,
        isPaid: eventIsPaid,
        attendanceEnabled: eventAttendanceEnabled,
        teamIds: selectedEventTeams,
        branchIds: selectedEventBranches,
        staffIds: selectedEventStaff,
        coachIds: selectedEventCoaches,
        customFields: eventCustomFields,
        whatsappLink: formData.get('whatsappLink') || '',
        uid: currentUser.uid,
        updatedAt: serverTimestamp()
      };

      const eventDoc = editingItem 
        ? doc(db, 'academyEvents', editingItem.id) 
        : doc(collection(db, 'academyEvents'));
      
      await setDoc(eventDoc, eventData, { merge: true });
      
      setEditingItem(null);
      setShowAddEvent(false);
      setEventFormType('');
      setSelectedEventTeams([]);
      setSelectedEventBranches([]);
      setSelectedEventStaff([]);
      setSelectedEventCoaches([]);
      setEventCustomFields([]);
      setEventAttendanceEnabled(false);
      setEventIsPaid(false);
      toast.success(editingItem ? 'Event updated successfully' : 'Event added successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleApproveGame = async (gameId: string) => {
    try {
      const game = academyGames.find(g => g.id === gameId);
      await updateDoc(doc(db, 'academyGames', gameId), { 
        status: 'approved',
        parentsApproved: game?.parentsApproved ?? false
      });
      toast.success('Game approved');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleRejectGame = async (gameId: string) => {
    deleteDocHandler('academyGames', gameId);
  };

  const updateGameScore = async (gameId: string, side: 'our' | 'opponent', value: number) => {
    try {
      const game = academyGames.find(g => g.id === gameId);
      const currentScore = game?.score || { our: 0, opponent: 0 };
      await updateDoc(doc(db, 'academyGames', gameId), {
        score: { ...currentScore, [side]: value }
      });
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const updateGameReport = async (gameId: string, report: string) => {
    try {
      await updateDoc(doc(db, 'academyGames', gameId), { report });
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const allAttendanceFilled = (classId: string, teamId: string) => {
    const teamPlayers = players.filter(p => p.teamId === teamId);
    if (teamPlayers.length === 0) return false;
    const classAttendances = attendances.filter(a => a.classId === classId);
    return teamPlayers.every(p => classAttendances.some(a => a.playerId === p.id));
  };

  const handleEndGame = async (gameId: string) => {
    try {
      await updateDoc(doc(db, 'academyGames', gameId), { status: 'completed' });
      toast.success('Game ended and moved to completed games');
      setSelectedClassForAttendance(null);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleAddMeeting  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    const meetingData = {
        customerId: userData?.customerId || 'none',
      title: formData.get('title') as string,
      date: formData.get('date') as string,
      time: formData.get('time') as string,
      link: formData.get('link') as string,
      uid: currentUser.uid
    };

    
    
    try {
      const meetingDoc = editingItem ? doc(db, 'academyMeetings', editingItem.id) : doc(collection(db, 'academyMeetings'));
      await setDoc(meetingDoc, meetingData, { merge: true });
      toast.success(editingItem ? 'Meeting updated' : 'Meeting scheduled');
      setShowAddMeeting(false);
      setEditingItem(null);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const handleAddSeminar  = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsFormSaving(true);
    
    if (!currentUser) return;
    const formData = new FormData(e.currentTarget);
    const seminarData = {
        customerId: userData?.customerId || 'none',
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      date: formData.get('date') as string,
      time: formData.get('time') as string,
      location: formData.get('location') as string,
      uid: currentUser.uid,
      coachIds: selectedSeminarCoachIds,
      coachAttendance: editingItem?.coachAttendance || []
    };

    
    
    try {
      const seminarDoc = editingItem ? doc(db, 'academySeminars', editingItem.id) : doc(collection(db, 'academySeminars'));
      await setDoc(seminarDoc, seminarData, { merge: true });
      toast.success(editingItem ? 'Seminar updated' : 'Seminar scheduled');
      setShowAddSeminar(false);
      setEditingItem(null);
      setSelectedSeminarCoachIds([]);
      setSeminarCoachSearch('');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const loadDemoData = async (silent = false) => {
    if (!currentUser) {
      return;
    }

    try {
      console.log('Starting demo data load for user:', currentUser.uid);
      
      // 1. Branches
      const branchRef = await addDoc(collection(db, 'academyBranches'), { customerId: userData?.customerId || 'none', 
        name: 'Main Branch',
        city: 'London',
        address: '123 Football St',
        contactPerson: 'John Doe',
        phone: '123456789',
        schedule: [
          { day: 'Monday', startTime: '16:00', endTime: '18:00' },
          { day: 'Wednesday', startTime: '16:00', endTime: '18:00' },
          { day: 'Friday', startTime: '16:00', endTime: '18:00' }
        ],
        uid: currentUser.uid,
        isDemo: true
      });
      console.log('Branch created:', branchRef.id);

      // 2. Staff (Coaches)
      const coachRef = await addDoc(collection(db, 'academyCoaches'), { customerId: userData?.customerId || 'none', 
        firstName: 'Alex',
        lastName: 'Ferguson',
        role: 'Head Coach',
        feePerSession: 50,
        phone: '987654321',
        email: 'alex@academy.com',
        level: 'UEFA Pro',
        experience: '30 years',
        uid: currentUser.uid,
        isDemo: true
      });

      const assistantCoachRef = await addDoc(collection(db, 'academyCoaches'), { customerId: userData?.customerId || 'none', 
        firstName: 'Ryan',
        lastName: 'Giggs',
        role: 'Assistant Coach',
        feePerSession: 30,
        phone: '555666777',
        email: 'ryan@academy.com',
        level: 'UEFA B',
        experience: '10 years',
        uid: currentUser.uid,
        isDemo: true
      });
      console.log('Coaches created');

      // 3. Teams
      const teamRef = await addDoc(collection(db, 'academyTeams'), { customerId: userData?.customerId || 'none', 
        name: 'U15 Elite',
        ageCategory: 'U15',
        headCoachId: coachRef.id,
        assistantCoachId: assistantCoachRef.id,
        branchIds: [branchRef.id],
        primaryBranchId: branchRef.id,
        playerIds: [],
        managerId: '',
        uid: currentUser.uid,
        isDemo: true
      });
      console.log('Team created:', teamRef.id);

      // 4. Players
      const player1Ref = await addDoc(collection(db, 'academyPlayers'), { customerId: userData?.customerId || 'none', 
        firstName: 'Cristiano',
        lastName: 'Ronaldo',
        dob: '2010-02-05',
        ageCategory: 'U15',
        teamId: teamRef.id,
        height: '170',
        weight: '60',
        address: 'Turin St',
        primaryPhone: '111222333',
        secondaryPhone: '',
        school: 'Sporting Academy',
        branchId: branchRef.id,
        email: 'cr7@player.com',
        uid: currentUser.uid,
        isDemo: true
      });

      const player2Ref = await addDoc(collection(db, 'academyPlayers'), { customerId: userData?.customerId || 'none', 
        firstName: 'Lionel',
        lastName: 'Messi',
        dob: '2010-06-24',
        ageCategory: 'U15',
        teamId: teamRef.id,
        height: '165',
        weight: '58',
        address: 'Barcelona Ave',
        primaryPhone: '444555666',
        secondaryPhone: '',
        school: 'La Masia',
        branchId: branchRef.id,
        email: 'leo@player.com',
        uid: currentUser.uid,
        isDemo: true
      });
      console.log('Players created');

      // Update team with player IDs
      await updateDoc(doc(db, 'academyTeams', teamRef.id), {
        playerIds: [player1Ref.id, player2Ref.id]
      });

      // 5. Suppliers
      const supplierRef = await addDoc(collection(db, 'academySuppliers'), { customerId: userData?.customerId || 'none', 
        firstName: 'Nike',
        lastName: 'Official',
        phone: '000111222',
        address: 'Oregon, USA',
        uid: currentUser.uid,
        isDemo: true
      });

      // 6. Merchandise
      const merchRef = await addDoc(collection(db, 'academyMerchandise'), { customerId: userData?.customerId || 'none', 
        name: 'Training Kit 2026',
        type: 'kit',
        price: 45,
        wholesalePrice: 25,
        supplierId: supplierRef.id,
        uid: currentUser.uid,
        isDemo: true
      });

      // 7. Orders
      await addDoc(collection(db, 'academyMerchandiseOrders'), { customerId: userData?.customerId || 'none', 
        playerId: player1Ref.id,
        merchandiseId: merchRef.id,
        size: 'M',
        status: 'paid',
        totalAmount: 45,
        amountPaid: 45,
        delivered: true,
        date: new Date().toISOString().split('T')[0],
        uid: currentUser.uid,
        isDemo: true
      });

      // 8. Payments
      await addDoc(collection(db, 'academyPayments'), { customerId: userData?.customerId || 'none', 
        playerId: player1Ref.id,
        type: 'monthly',
        amount: 100,
        date: new Date().toISOString().split('T')[0],
        sessionsIncluded: 12,
        monthsToPay: 1,
        uid: currentUser.uid,
        isDemo: true
      });

      // 9. Technical Files
      const folderRef = await addDoc(collection(db, 'technicalFiles'), { customerId: userData?.customerId || 'none', 
        name: 'Tactics 2026',
        type: 'folder',
        parentId: null,
        section: 'shared',
        uid: currentUser.uid,
        isDemo: true
      });

      await addDoc(collection(db, 'technicalFiles'), { customerId: userData?.customerId || 'none', 
        name: 'Defensive Strategy.pdf',
        type: 'file',
        fileType: 'pdf',
        url: '#',
        parentId: folderRef.id,
        section: 'shared',
        uid: currentUser.uid,
        isDemo: true
      });

      await addDoc(collection(db, 'academyEvents'), { customerId: userData?.customerId || 'none', 
        title: 'Academy Summer Camp 2026',
        description: 'A week-long intensive training camp for all age categories.',
        type: 'Camp',
        date: '2026-07-15',
        endDate: '2026-07-22',
        time: '09:00',
        location: 'Main Stadium',
        fees: 250,
        discountRange: '10-20%',
        uid: currentUser.uid,
        isDemo: true
      });

      // 10. Staff (Non-coaches)
      await addDoc(collection(db, 'staff'), { customerId: userData?.customerId || 'none', 
        firstName: 'Sarah',
        lastName: 'Admin',
        dob: '1990-05-15',
        phone: '123123123',
        email: 'sarah@academy.com',
        role: 'Administrator',
        branchId: branchRef.id,
        uid: currentUser.uid,
        isDemo: true
      });

      // 11. Classes & Attendance
      const classRef = await addDoc(collection(db, 'academyClasses'), { customerId: userData?.customerId || 'none', 
        teamId: teamRef.id,
        date: new Date().toISOString().split('T')[0],
        startTime: '17:00',
        endTime: '19:00',
        coachIds: [coachRef.id],
        uid: currentUser.uid,
        isDemo: true
      });

      await addDoc(collection(db, 'academyAttendance'), { customerId: userData?.customerId || 'none', 
        classId: classRef.id,
        playerId: player1Ref.id,
        status: 'present',
        uid: currentUser.uid,
        isDemo: true
      });

      await addDoc(collection(db, 'academyAttendance'), { customerId: userData?.customerId || 'none', 
        classId: classRef.id,
        playerId: player2Ref.id,
        status: 'absent',
        uid: currentUser.uid,
        isDemo: true
      });

      // 12. Meetings, Seminars, Games
      await addDoc(collection(db, 'academyMeetings'), { customerId: userData?.customerId || 'none', 
        title: 'Tactical Analysis',
        date: new Date().toISOString().split('T')[0],
        time: '20:00',
        link: 'https://meet.google.com/abc-defg-hij',
        uid: currentUser.uid,
        isDemo: true
      });

      await addDoc(collection(db, 'academySeminars'), { customerId: userData?.customerId || 'none', 
        title: 'Nutrition for Young Athletes',
        description: 'Lecturer: Dr. Jane Smith',
        location: 'Conference Hall',
        date: new Date().toISOString().split('T')[0],
        time: '18:00',
        uid: currentUser.uid,
        isDemo: true
      });

      await addDoc(collection(db, 'academyGames'), { customerId: userData?.customerId || 'none', 
        
        opponentTeam: 'City Rivals FC',
        gameType: 'friendly',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        location: 'Away Ground',
        teamId: teamRef.id,
        uid: currentUser.uid,
        isDemo: true
      });

      // 13. Metadata
      await setDoc(doc(db, 'academyMetadata', currentUser.uid), {
        eventTypes: ["Camp", "1 Day Event", "Gathering", "Travel Trip", "Tournament", "Streetball"],
        staffRoles: ["branch_manager", "technical_manager", "logistic", "technical_director", "area_manager", "management"],
        coachRoles: ["Head Coach", "Assistant Coach"],
        merchTypes: ["Uniform", "Equipment", "Accessory", "Other"],
        ageCategories: ["U8", "U10", "U12", "U14", "U16", "U18", "Senior"],
        paymentTypes: ["monthly", "walk-in"],
        gameTypes: ["Friendly", "Tournament", "League", "Cup"],
        orderStatuses: ["pending", "paid", "partially paid"],
        uid: currentUser.uid,
        isDemo: true
      }, { merge: true });

      console.log('Demo data load complete.');
      localStorage.setItem(`demoDataLoaded_${currentUser.uid}`, 'true');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };

  const removeDemoData = async () => {
    if (!currentUser) return;

    try {
      console.log('Starting demo data removal...');
      const collections = [
        'academyBranches', 'academyCoaches', 'academyTeams', 'academyPlayers', 
        'academySuppliers', 'academyMerchandise', 'academyMerchandiseOrders', 
        'academyPayments', 'technicalFiles', 'academyEvents', 'academyClasses', 
        'academyAttendance', 'staff', 'academyMeetings', 'academySeminars', 'academyGames',
        'academyMetadata'
      ];

      for (const colName of collections) {
        console.log(`Removing demo data from ${colName}...`);
        const q = query(collection(db, colName), where('isDemo', '==', true));
        const snap = await getDocs(q);
        const deletePromises = snap.docs.map(d => deleteDoc(doc(db, colName, d.id)));
        await Promise.all(deletePromises);
      }

      console.log('Demo data removal complete.');
      localStorage.removeItem(`demoDataLoaded_${currentUser.uid}`);
      toast.success('Demo data removed successfully');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
  };



const modalProps = {
  academyGames,
  academyMetadata,
  activeBranches,
  activeButtonColor,
  activeCoaches,
  activePlayers,
  activeStaff,
  activeSuppliers,
  activeTeams,
  ageCategories,
  alertForm,
  allPlayers,
  allWhatsAppGroups,
  branchCourts,
  branchGoogleMapLink,
  branchManagerId,
  branchSchedule,
  broadcastShowAll,
  broadcastTarget,
  classes,
  coachAuthMethod,
  coachDetailsEndDate,
  coachDetailsStartDate,
  coachPaymentAmount,
  coachPayments,
  coachPortalAccess,
  coachPreviousAcademies,
  colorMap,
  currentUser,
  editingItem,
  eventFormType,
  executeDelete,
  gameType,
  getEmbedUrl,
  handleAddBranch,
  handleAddClass,
  handleAddCoach,
  handleAddEvent,
  handleAddExpense,
  handleAddGame,
  handleAddMeeting,
  handleAddMerch,
  handleAddOrder,
  handleAddPayment,
  handleAddPlayer,
  handleAddPurchase,
  handleAddSeminar,
  handleAddStaff,
  handleAddSupplier,
  handleAddTeam,
  handleAddWhatsAppGroup,
  handleSendAlert,
  hasPermission,
  isDarkMode,
  isFormSaving,
  isRecurrent,
  isUpgradeModalOpen,
  merchandise,
  merchItems,
  merchSupplierId,
  orderItems,
  orderPlayerId,
  orderPlayerSearch,
  paymentPlayerId,
  paymentPlayerSearch,
  players,
  purchaseAmountPaid,
  purchaseItems,
  purchaseMerchId,
  purchaseSupplierId,
  recurrenceWeeks,
  removeDemoData,
  selectedBranchForDetails,
  selectedBroadcastGroups,
  selectedCoachForDetails,
  selectedSeminarCoachIds,
  seminarCoachSearch,
  sessionBranchId,
  sessionCourtId,
  setAlertForm,
  setBranchCourts,
  setBranchGoogleMapLink,
  setBranchManagerId,
  setBranchSchedule,
  setBroadcastShowAll,
  setBroadcastTarget,
  setCoachAuthMethod,
  setCoachDetailsEndDate,
  setCoachDetailsStartDate,
  setCoachPaymentAmount,
  setCoachPortalAccess,
  setCoachPreviousAcademies,
  setDeleteTarget,
  setEditingItem,
  setEventAttendanceEnabled,
  setEventCustomFields,
  setEventFormType,
  setEventIsPaid,
  setGameType,
  setIsRecurrent,
  setIsUpgradeModalOpen,
  setMerchItems,
  setMerchSupplierId,
  setOrderItems,
  setOrderPlayerId,
  setOrderPlayerSearch,
  setPaymentPlayerId,
  setPaymentPlayerSearch,
  setPurchaseAmountPaid,
  setPurchaseItems,
  setPurchaseMerchId,
  setPurchaseSupplierId,
  setRecurrenceWeeks,
  setSelectedBranchForDetails,
  setSelectedBroadcastGroups,
  setSelectedCoachForDetails,
  setSelectedEventBranches,
  setSelectedEventCoaches,
  setSelectedEventStaff,
  setSelectedEventTeams,
  setSelectedPlayerMerch,
  setSelectedSeminarCoachIds,
  setSeminarCoachSearch,
  setSessionBranchId,
  setSessionCourtId,
  setShowAddAlert,
  setShowAddBranch,
  setShowAddClass,
  setShowAddCoach,
  setShowAddEvent,
  setShowAddExpense,
  setShowAddGame,
  setShowAddMeeting,
  setShowAddMerch,
  setShowAddOrder,
  setShowAddPayment,
  setShowAddPlayer,
  setShowAddPurchase,
  setShowAddSeminar,
  setShowAddStaff,
  setShowAddSupplier,
  setShowAddTeam,
  setShowAddWhatsAppGroup,
  setShowDeleteConfirm,
  setShowDemoDeleteConfirm,
  setSupplierItems,
  setTeamBranchIds,
  setTeamFormAgeCategory,
  setTeamFormGender,
  setTeamFormPlayerSearch,
  setTeamPlayerIds,
  setTeamPrimaryBranchId,
  showAddAlert,
  showAddBranch,
  showAddClass,
  showAddCoach,
  showAddEvent,
  showAddExpense,
  showAddGame,
  showAddMeeting,
  showAddMerch,
  showAddOrder,
  showAddPayment,
  showAddPlayer,
  showAddPurchase,
  showAddSeminar,
  showAddStaff,
  showAddSupplier,
  showAddTeam,
  showAddWhatsAppGroup,
  showDeleteConfirm,
  showDemoDeleteConfirm,
  staff,
  supplierItems,
  suppliers,
  teamBranchIds,
  teamFormAgeCategory,
  teamFormGender,
  teamFormPlayerSearch,
  teamPlayerIds,
  teamPrimaryBranchId,
  teams,
  userData
};

  return (
    <>
    {isSetupComplete === false && ['admin', 'Admin', 'bam_super_admin', 'bam_support', 'academy_admin'].includes(userData?.role || '') ? (
      <SetupWizard 
        isDarkMode={isDarkMode}
        onComplete={handleWizardComplete}
        enabledPackageFeatures={clientPackage?.enabledFeatures || ['merchandise', 'events', 'reports', 'payroll', 'technical']}
      />
    ) : (
      <div className={`flex h-screen ${isDarkMode ? 'dark bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'} font-sans overflow-hidden transition-colors duration-300`}>
      <AcademySidebar 
        isDarkMode={isDarkMode} 
        toggleTheme={() => setIsDarkMode(!isDarkMode)} 
        activeTab={activeTab} 
        setActiveTab={(tab: any) => setActiveTab(tab)} 
        academyTitle={academyTitle || clientCustomer?.name || 'Academy'}
        academyPhoto={academyPhoto || clientCustomer?.photoUrl}
        features={baseFeatures || clientCustomer?.features}
        enabledPackageFeatures={clientPackage?.enabledFeatures}
        academyBranding={academyBranding || clientCustomer?.branding}
        academyAppearance={academyAppearance || clientCustomer?.appearance}
        usageStats={null} 
        packageName={clientPackage?.name}
        sport={sport || clientCustomer?.sport}
        onRestartWizard={() => setIsSetupComplete(false)}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
      />
      
      <main className={`flex-1 flex flex-col min-w-0 overflow-hidden relative transition-all duration-300 ${isDarkMode ? 'bg-black text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
        <header className={`z-40 flex flex-col md:flex-row items-center justify-between px-6 py-4 border-b gap-4 transition-all duration-300 ${isDarkMode ? 'bg-black border-zinc-900 group' : 'bg-white border-zinc-200'} shrink-0`}>
          <div className="flex items-center gap-6 w-full md:w-auto">
            <BAMLogo />
            <div className={`relative flex-1 md:w-96 transition-all ${isDarkMode ? 'focus-within:ring-2 focus-within:ring-orange-500/20' : ''}`}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
              <input 
                type="text" 
                placeholder="Universal System Search..." 
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className={`w-full pl-11 pr-4 py-2.5 rounded-2xl text-sm font-medium transition-all outline-hidden border ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:bg-zinc-800 focus:border-zinc-700' 
                    : 'bg-zinc-50 border-zinc-200 placeholder:text-zinc-400 focus:bg-white focus:border-zinc-300'
                }`}
              />
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            {(userData?.role === 'admin' || userData?.role === 'bam_super_admin') && (
              <div className="flex items-center gap-2 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <button 
                  onClick={() => loadDemoData()} 
                  disabled={isFormSaving}
                  className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw size={12} className={isFormSaving ? 'animate-spin' : ''} />
                  Load Demo Data
                </button>
                <button 
                  onClick={() => removeDemoData()}
                  disabled={isFormSaving}
                  className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all disabled:opacity-50"
                >
                  Clear Demo Data
                </button>
              </div>
            )}
            
            <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-2 hidden md:block" />

            <div className="flex items-center gap-3">
               <div className="hidden lg:flex flex-col items-end mr-1">
                  <p className="text-[11px] font-black uppercase tracking-tight leading-none text-zinc-900 dark:text-white">{userData?.name}</p>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 mt-1 leading-none">{userData?.role?.replace('_', ' ')}</p>
               </div>
               <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-500 hover:text-orange-500 transition-all border border-zinc-200 dark:border-zinc-800">
                 {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
               </button>
               <button onClick={logout} className="p-2.5 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/10">
                 <LogOut size={20} />
               </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto w-full">
          <div className="p-4 md:p-8 w-full max-w-7xl mx-auto space-y-6">
          <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="animate-spin text-zinc-400" size={32} /></div>}>
            {activeTab === 'dashboard' && (
              <DashboardTab 
                totalPlayers={totalPlayers}
                totalClasses={totalClasses}
                totalRevenue={totalRevenue}
                totalExpenses={totalExpenses}
                netProfit={netProfit}
                activeTeamsCount={activeTeamsCount}
                activeCoachesCount={activeCoachesCount}
                activeBranchesCount={activeBranchesCount}
                usageStats={usageStats}
                clientPackage={clientPackage}
                hasPermission={hasPermission}
                isDarkMode={isDarkMode}
                sport={clientCustomer?.sport || 'football'}
                allPlayers={allPlayers}
                allTeams={allTeams}
                allBranches={allBranches}
                allPayments={allPayments}
                allMerchandise={allMerchandise}
                setActiveTab={setActiveTab}
                setMerchTab={setMerchTab}
                setSelectedBranchForDetails={setSelectedBranchForDetails}
              />
            )}
            
            {activeTab === 'coachPortal' && <CoachPortal />}
            {activeTab === 'techPortal' && <TechDirectorPortal />}
            {activeTab === 'clientPortal' && <ClientPortal />}

            {activeTab === 'calendar' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h2 className="text-2xl font-bold">Academy Calendar</h2>
                  <div className="flex flex-wrap gap-1 md:gap-2 w-full md:w-auto">
                    {[{ value: 'training', label: 'Trainings' }, { value: 'game', label: 'Games' }].map(t => (
                      <button
                        key={t.value}
                        onClick={() => setSessionTypes(prev => prev.includes(t.value) ? prev.filter(v => v !== t.value) : [...prev, t.value])}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                           sessionTypes.includes(t.value)
                             ? 'bg-blue-500 text-white shadow-sm'
                             : isDarkMode ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <AcademyCalendar 
                  events={combinedSessions.map(session => ({
                    id: session.id,
                    title: session.title,
                    date: session.date,
                    startTime: (session as any).startTime || (session as any).time || "00:00",
                    endTime: (session as any).endTime || (session as any).time || "00:00",
                    type: session.type,
                    location: (session as any).fieldId || (session as any).location || "Main Court",
                    opponentTeam: (session as any).opponentName
                  }))}
                  onEventClick={(event: any) => {
                    const s = combinedSessions.find(cs => cs.id === event.id);
                    if (s) {
                      setActiveSession(s);
                      if (s.type === 'game') setAttendanceTab('attendance');
                      setSessionView('list');
                    }
                  }}
                  isDarkMode={isDarkMode}
                />
              </div>
            )}



{activeTab === 'branches' && <BranchesTab {...modalProps} />}

{activeTab === 'coaches' && <CoachesTab {...modalProps} />}

{activeTab === 'teams' && <TeamsTab {...modalProps} />}

            {activeTab === 'players' && (
              <PlayersTab
                players={players}
                allTeams={teams}
                allBranches={branches}
                isDarkMode={isDarkMode}
                hasPermission={hasPermission}
                userData={userData}
                colorMap={colorMap}
                activeButtonColor={activeButtonColor}
                setEditingItem={setEditingItem}
                setShowAddPlayer={setShowAddPlayer}
                deleteDocHandler={deleteDocHandler}
                playerSearch={playerSearch}
                setPlayerSearch={setPlayerSearch}
              />
            )}

{activeTab === 'classes' && <ClassesTab {...modalProps} />}

            {activeTab === 'settings' && (
              <SettingsPage 
                isDarkMode={isDarkMode}
                academyTitle={academyTitle}
                setAcademyTitle={setAcademyTitle}
                academyPhoto={academyPhoto}
                setAcademyPhoto={setAcademyPhoto}
                buttonColorLight={buttonColorLight}
                setButtonColorLight={setButtonColorLight}
                buttonColorDark={buttonColorDark}
                setButtonColorDark={setButtonColorDark}
                features={features}
                setFeatures={setBaseFeatures}
                onSave={handleSaveAcademyMetadata}
                metadata={academyMetadata}
                onUpdateMetadata={handleSaveAcademyMetadata}
                allWhatsAppGroups={allWhatsAppGroups}
                allBranches={branches}
                allTeams={teams}
                academyBranding={academyBranding}
                academyAppearance={academyAppearance}
              />
            )}
            {activeTab === 'users' && <UserManagement branches={branches} teams={teams} />}

          </Suspense>

          {sessionView !== 'calendar' && activeSession && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              {(() => {
                const currentSession = effectiveActiveSession || activeSession;
                return (
                 <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'} overflow-hidden shadow-xl`}>
                <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
                  <h2 className="text-2xl font-bold mb-0">Session Details</h2>
                  <div className="flex items-center gap-2">
                    {hasPermission('classes', 'edit') && (
                      <button 
                        type="button" 
                        onClick={() => {
                          setEditingItem(currentSession);
                          if (currentSession.type === 'game') setShowAddGame(true);
                          else setShowAddClass(true);
                          setActiveSession(null);
                        }} 
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-blue-500 hover:bg-blue-500/10`}
                      >
                        <Edit2 size={16} /> Edit
                      </button>
                    )}
                    {hasPermission('classes', 'delete') && (
                      <button 
                        type="button" 
                        onClick={() => {
                          deleteDocHandler(currentSession.type === 'game' ? 'academyGames' : 'academyClasses', currentSession.id);
                          setActiveSession(null);
                        }} 
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-red-500 hover:bg-red-500/10`}
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    )}
                    <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700 mx-1"></div>
                    <button type="button" onClick={() => { setActiveSession(null); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                      <ArrowLeft size={16} /> Back
                    </button>
                  </div>
                </div>
                <div className="p-6 overflow-y-auto">
                  {currentSession.type === 'game' && currentSession.status === 'pending' ? (
                       <div className="space-y-6">
                        <h2 className="text-2xl font-bold mb-4">Pending Tech Approval</h2>
                          <div className="flex gap-4">
                            <button 
                              onClick={async () => {
                                 try { 
                                   await updateDoc(doc(db, 'academyGames', currentSession.id), { status: 'completed' });
                                   toast.success('Game approved');
                                   setActiveSession(null);
                                 } catch (err: any) { toast.error(err.message); }
                            }}
                            className="flex-1 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold transition-all text-sm flex items-center justify-center gap-2"
                          >
                            <CheckCircle size={18} /> Approve Game
                          </button>
                          <button 
                            onClick={() => {
                              deleteDocHandler('academyGames', currentSession.id);
                              setActiveSession(null);
                            }}
                            className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all text-sm flex items-center justify-center gap-2"
                          >
                            <XCircle size={18} /> Reject
                          </button>
                        </div>
                      </div>
                      ) : (
                      <div className="space-y-4">
                        {currentSession.type === 'game' && (
                          <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl max-w-[300px] mx-auto">
                            <button 
                              onClick={() => setAttendanceTab('attendance')}
                              className={`flex-1 py-1 text-[10px] font-black rounded-lg transition-all uppercase tracking-widest ${
                                attendanceTab === 'attendance' 
                                  ? 'bg-white dark:bg-zinc-700 text-orange-500 shadow-sm' 
                                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                              }`}
                            >
                              Attendance
                            </button>
                            <button 
                              onClick={() => setAttendanceTab('report')}
                              className={`flex-1 py-1 text-[10px] font-black rounded-lg transition-all uppercase tracking-widest ${
                                attendanceTab === 'report' 
                                  ? 'bg-white dark:bg-zinc-700 text-orange-500 shadow-sm' 
                                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                              }`}
                            >
                              Report
                            </button>
                          </div>
                        )}
                        
                        {attendanceTab === 'attendance' || currentSession.type === 'training' ? (
                          <div className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                              {(currentSession as any).coachIds?.map((coachId: string) => {
                                const coach = coaches.find(c => c.id === coachId);
                                const attendance = (currentSession as any).coachAttendance?.find((a: any) => a.coachId === coachId);
                                return (
                                  <div key={coachId} className={`flex items-center gap-2 p-1.5 px-3 rounded-xl border ${isDarkMode ? 'bg-zinc-950/50 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}>
                                    <div className="flex flex-col">
                                      <span className="text-[10px] font-black leading-none">{coach ? `${coach.firstName}` : '...'}</span>
                                      <span className="text-[8px] text-zinc-500 uppercase tracking-tighter">Coach</span>
                                    </div>
                                    <div className="w-px h-4 bg-zinc-500/10" />
                                    {attendance ? (
                                      <div className={`flex items-center justify-between gap-2 text-[9px] font-black w-full ${(attendance.status === 'on time' || attendance.status === 'present') ? 'text-green-500' : 'text-red-500'}`}>
                                        <div className="flex items-center gap-1">
                                          <Check size={10} />
                                          {attendance.status === 'on time' || attendance.status === 'present' ? 'CHECK' : `${attendance.delayMinutes || 0}M`}
                                        </div>
                                        <button 
                                          onClick={() => handleCoachUncheckIn(currentSession.id, coachId, currentSession.type === 'game' ? 'game' : currentSession.type === 'seminar' ? 'seminar' : 'training')}
                                          className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                        >
                                          Undo
                                        </button>
                                      </div>
                                    ) : (
                                      <button 
                                        onClick={() => handleCoachCheckIn(currentSession.id, coachId, currentSession.type === 'game' ? 'game' : currentSession.type === 'seminar' ? 'seminar' : 'training')}
                                        className="px-2 py-0.5 rounded text-[9px] font-black bg-blue-500 text-white hover:bg-blue-600 transition-colors uppercase"
                                      >
                                        Check
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <div className="space-y-1.5">
                              <div className={`rounded-xl border max-h-[500px] overflow-y-auto ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                                <table className="w-full text-left border-collapse table-fixed">
                                  <thead className={`sticky top-0 z-10 text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-zinc-900 text-zinc-500 border-b border-zinc-800' : 'bg-zinc-50 text-zinc-400 border-b border-zinc-200'}`}>
                                    <tr>
                                      <th className="p-2 px-3 w-1/2">Player Profile</th>
                                      <th className="p-2 text-right px-3">Mark Status</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-zinc-500/5">
                                    {players.filter(p => p.teamId === (currentSession as any).teamId).sort((a,b) => a.firstName.localeCompare(b.firstName)).map(player => {
                                      const attendance = attendances.find(a => a.classId === currentSession.id && a.playerId === player.id);
                                      const paymentStatus = getPlayerPaymentStatus(player.id);
                                      const canForce = ['admin', 'bam_super_admin', 'bam_support', 'branch_manager', 'technical_director'].includes(userData?.role || '');
                                      const isLocked = paymentStatus.isExpired;
                                      
                                      return (
                                        <tr key={player.id} className={`group ${isDarkMode ? 'hover:bg-zinc-900/40' : 'hover:bg-zinc-50/50'} transition-colors`}>
                                          <td className="p-2 px-3">
                                            <div className="flex flex-col min-w-0">
                                              <div className="flex items-center gap-1.5 mb-0.5 min-w-0">
                                                <span className={`text-[11px] font-black truncate ${isLocked ? 'text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                                                  {player.firstName} {player.lastName}
                                                </span>
                                                {isLocked && (
                                                  <ShieldAlert size={10} className="text-red-500 shrink-0" />
                                                )}
                                              </div>
                                              <div className="flex items-center gap-2">
                                                <span className="text-[8px] font-black text-zinc-400 uppercase tracking-tighter shrink-0">{player.ageCategory}</span>
                                                <div className="h-2 w-px bg-zinc-500/10 shrink-0" />
                                                {isLocked ? (
                                                  <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">Monthly payment overdue</span>
                                                ) : paymentStatus.isLate ? (
                                                  <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest">Monthly payment pending</span>
                                                ) : (
                                                  <span className="text-[8px] font-black text-green-500 uppercase tracking-widest">Paid</span>
                                                )}
                                              </div>
                                            </div>
                                          </td>
                                          <td className="p-2 px-3">
                                            <div className="flex justify-end">
                                              <div className="flex rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 p-0.5 bg-zinc-50 dark:bg-zinc-900/50">
                                                {[
                                                  { id: 'present', label: 'Present', color: 'bg-emerald-500' },
                                                  { id: 'absent', label: 'Absent', color: 'bg-red-500' },
                                                  { id: 'excused', label: 'Excused', color: 'bg-zinc-500' }
                                                ].map(opt => {
                                                  const isActive = attendance?.status === opt.id;
                                                  const isP = opt.id === 'present';
                                                  const isDisabled = isLocked && isP && !canForce && !isActive;
                                                  
                                                  return (
                                                    <button
                                                      key={opt.id}
                                                      disabled={isDisabled}
                                                      onClick={() => markAttendance(currentSession.id, player.id, opt.id as any, isLocked && isP && canForce)}
                                                      className={`px-2 py-1 rounded-md flex items-center justify-center transition-all ${
                                                        isActive 
                                                          ? `${opt.color} text-white shadow-sm` 
                                                          : isDisabled
                                                            ? 'text-zinc-300 dark:text-zinc-700 cursor-not-allowed'
                                                            : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-800'
                                                      } relative min-w-[56px]`}
                                                    >
                                                      <span className="text-[9px] font-black uppercase tracking-widest">{opt.label}</span>
                                                      {isP && attendance?.isForced && isActive && (
                                                        <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-zinc-900 border border-zinc-700 rounded-full flex items-center justify-center">
                                                          <Shield size={6} className="text-white" />
                                                        </div>
                                                      )}
                                                    </button>
                                                  );
                                                })}
                                              </div>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4 animate-in fade-in">
                            <div className={`p-4 rounded-xl border transition-all ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 shadow-sm'}`}>
                              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3 flex items-center gap-2">
                                <Trophy size={14} className="text-orange-500" />
                                Match Results
                              </h3>
                              <div className="grid grid-cols-2 gap-4 items-center">
                                <div className="text-center">
                                  <label className="block text-[9px] font-black text-zinc-400 uppercase mb-1.5 tracking-tight">Home</label>
                                  <input 
                                    type="number" 
                                    value={(currentSession as any).score?.our || 0}
                                    onChange={(e) => updateGameScore(currentSession.id, 'our', parseInt(e.target.value) || 0)}
                                    className={`w-full p-2 text-xl font-black text-center rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                                  />
                                </div>
                                <div className="text-center">
                                  <label className="block text-[9px] font-black text-zinc-400 uppercase mb-1.5 tracking-tight">Away</label>
                                  <input 
                                    type="number" 
                                    value={(currentSession as any).score?.opponent || 0}
                                    onChange={(e) => updateGameScore(currentSession.id, 'opponent', parseInt(e.target.value) || 0)}
                                    className={`w-full p-2 text-xl font-black text-center rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 shadow-sm'}`}>
                              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Coach's Match Analysis</h3>
                              <textarea 
                                placeholder="Tactical updates, key takeaways..."
                                value={(currentSession as any).report || ''}
                                onChange={(e) => updateGameReport(currentSession.id, e.target.value)}
                                className={`w-full p-3 rounded-xl border min-h-[100px] text-xs font-bold leading-relaxed ${isDarkMode ? 'bg-zinc-950 border-zinc-800 shadow-inner' : 'bg-zinc-50 border-zinc-100 shadow-inner'}`}
                              />
                            </div>

                            <button 
                              onClick={() => handleEndGame(currentSession.id)}
                              disabled={!allAttendanceFilled(currentSession.id, (currentSession as any).teamId)}
                              className={`w-full py-3 rounded-xl font-black transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] border shadow-sm ${
                                allAttendanceFilled(currentSession.id, (currentSession as any).teamId)
                                  ? 'bg-orange-500 border-orange-600 text-white hover:bg-orange-600'
                                  : 'bg-zinc-100 border-zinc-200 text-zinc-400 cursor-not-allowed dark:bg-zinc-800 dark:border-zinc-700'
                              }`}
                            >
                              Finalize & Commit
                            </button>
                          </div>
                        )}
                      </div>
                      )}
                    </div>
                </div>
               );
              })()}
              </div>
            )}

{activeTab === 'accounting' && <AccountingTab activeTab={activeTab} isDarkMode={isDarkMode} setFinanceTab={setFinanceTab} financeTab={financeTab} features={features} hasPermission={hasPermission} handleNotifyOverduePayments={handleNotifyOverduePayments} isNotifyingOverdue={isNotifyingOverdue} Clock={Clock} AlertTriangle={AlertTriangle} handleRunMonthlyBilling={handleRunMonthlyBilling} isBillingRunning={isBillingRunning} Zap={Zap} setEditingItem={setEditingItem} setPaymentPlayerId={setPaymentPlayerId} setPaymentPlayerSearch={setPaymentPlayerSearch} setShowAddPayment={setShowAddPayment} colorMap={colorMap} activeButtonColor={activeButtonColor} setShowAddExpense={setShowAddExpense} billingResults={billingResults} CheckCircle={CheckCircle} setBillingResults={setBillingResults} X={X} payments={payments} paymentsPage={paymentsPage} ITEMS_PER_PAGE={ITEMS_PER_PAGE} allPlayers={allPlayers} userData={userData} deleteDocHandler={deleteDocHandler} setPrefilledInvoice={setPrefilledInvoice} setPaymentsPage={setPaymentsPage} expenses={expenses} CoachPayroll={CoachPayroll} allCoaches={allCoaches} classes={classes} academyGames={academyGames} coachPayments={coachPayments} currentUser={currentUser} ReportsPage={ReportsPage} activeCoaches={activeCoaches} activeTeams={activeTeams} activePlayers={activePlayers} attendances={attendances} allPayments={allPayments} allMerchandise={allMerchandise} merchOrders={merchOrders} activeBranches={activeBranches} activeStaff={activeStaff} activeSuppliers={activeSuppliers} merchPurchases={merchPurchases} Suspense={Suspense} InvoiceManager={InvoiceManager} prefilledInvoice={prefilledInvoice} academyMetadata={academyMetadata} />}

{activeTab === 'merchandise' && <MerchandiseTab activeTab={activeTab} features={features} isDarkMode={isDarkMode} merchandise={merchandise} merchOrders={merchOrders} userData={userData} setMerchTab={setMerchTab} merchTab={merchTab} merchSupplierFilter={merchSupplierFilter} setMerchSupplierFilter={setMerchSupplierFilter} suppliers={suppliers} merchStockFilter={merchStockFilter} setMerchStockFilter={setMerchStockFilter} setCatalogViewMode={setCatalogViewMode} catalogViewMode={catalogViewMode} hasPermission={hasPermission} setEditingItem={setEditingItem} setMerchSupplierId={setMerchSupplierId} setMerchItems={setMerchItems} setShowAddMerch={setShowAddMerch} setOrderJerseyNumber={setOrderJerseyNumber} setOrderPlayerId={setOrderPlayerId} setOrderPlayerSearch={setOrderPlayerSearch} setShowAddOrder={setShowAddOrder} setShowAddPurchase={setShowAddPurchase} setSupplierItems={setSupplierItems} setShowAddSupplier={setShowAddSupplier} getEffectiveCost={getEffectiveCost} deleteDocHandler={deleteDocHandler} setPurchaseMerchId={setPurchaseMerchId} setPurchaseSupplierId={setPurchaseSupplierId} setPurchaseItems={setPurchaseItems} allMerchandise={allMerchandise} merchOrderSearch={merchOrderSearch} setMerchOrderSearch={setMerchOrderSearch} merchOrderStatusFilter={merchOrderStatusFilter} setMerchOrderStatusFilter={setMerchOrderStatusFilter} merchOrderDeliveryFilter={merchOrderDeliveryFilter} setMerchOrderDeliveryFilter={setMerchOrderDeliveryFilter} merchOrderDateStart={merchOrderDateStart} setMerchOrderDateStart={setMerchOrderDateStart} merchOrderDateEnd={merchOrderDateEnd} setMerchOrderDateEnd={setMerchOrderDateEnd} filteredMerchOrders={filteredMerchOrders} allPlayers={allPlayers} branches={branches} setPrefilledInvoice={setPrefilledInvoice} setFinanceTab={setFinanceTab} setActiveTab={setActiveTab} handleEditOrder={handleEditOrder} merchPurchases={merchPurchases} setPurchaseAmountPaid={setPurchaseAmountPaid} />}

{activeTab === 'staff' && <StaffTab {...modalProps} />}

{activeTab === 'technical' && <TechnicalTab activeTab={activeTab} technicalView={technicalView} setTechnicalView={setTechnicalView} isDarkMode={isDarkMode} hasPermission={hasPermission} FolderOpen={FolderOpen} Presentation={Presentation} features={features} CheckCircle={CheckCircle} Trophy={Trophy} userData={userData} Package={Package} ArrowLeft={ArrowLeft} Suspense={Suspense} AgeCategories={AgeCategories} colorMap={colorMap} activeButtonColor={activeButtonColor} currentUser={currentUser} deleteDocHandler={deleteDocHandler} generateWhatsAppBroadcast={generateWhatsAppBroadcast} sport={sport} OnlineMeeting={OnlineMeeting} academyMeetings={academyMeetings} setShowAddMeeting={setShowAddMeeting} setEditingItem={setEditingItem} SeminarSetup={SeminarSetup} academySeminars={academySeminars} activeCoaches={activeCoaches} setSelectedSeminarCoachIds={setSelectedSeminarCoachIds} setShowAddSeminar={setShowAddSeminar} academyGames={academyGames} allTeams={allTeams} staff={staff} coaches={coaches} User={User} handleApproveGame={handleApproveGame} Check={Check} handleRejectGame={handleRejectGame} X={X} updateDoc={updateDoc} doc={doc} db={db} toast={toast} handleFirestoreError={handleFirestoreError} OperationType={OperationType} setIsFormSaving={setIsFormSaving} completedGamesSearch={completedGamesSearch} setCompletedGamesSearch={setCompletedGamesSearch} completedGamesTeamFilter={completedGamesTeamFilter} setCompletedGamesTeamFilter={setCompletedGamesTeamFilter} teams={teams} completedGamesCoachFilter={completedGamesCoachFilter} setCompletedGamesCoachFilter={setCompletedGamesCoachFilter} completedGamesOpponentFilter={completedGamesOpponentFilter} setCompletedGamesOpponentFilter={setCompletedGamesOpponentFilter} sortedOpponents={sortedOpponents} completedGamesStartDate={completedGamesStartDate} setCompletedGamesStartDate={setCompletedGamesStartDate} completedGamesEndDate={completedGamesEndDate} setCompletedGamesEndDate={setCompletedGamesEndDate} setGameType={setGameType} setShowAddGame={setShowAddGame} handleSendGameNotification={handleSendGameNotification} Share2={Share2} PracticePlansReview={PracticePlansReview} allPlayers={allPlayers} allCoaches={allCoaches} DollarSign={DollarSign} allPayments={allPayments} MapPin={MapPin} allBranches={allBranches} classes={classes} generateCSV={generateCSV} generateXLS={generateXLS} generatePDF={generatePDF} clientCustomer={clientCustomer} addDoc={addDoc} collection={collection} serverTimestamp={serverTimestamp} FileSpreadsheet={FileSpreadsheet} />}

{activeTab === 'featureFlags' && <FeatureFlagsTab {...modalProps} />}

{activeTab === 'events' && <EventsTab activeTab={activeTab} features={features} hasPermission={hasPermission} setEditingItem={setEditingItem} setShowAddEvent={setShowAddEvent} colorMap={colorMap} activeButtonColor={activeButtonColor} events={events} isDarkMode={isDarkMode} setEventFormType={setEventFormType} setSelectedEventTeams={setSelectedEventTeams} setSelectedEventBranches={setSelectedEventBranches} setSelectedEventStaff={setSelectedEventStaff} setSelectedEventCoaches={setSelectedEventCoaches} setEventCustomFields={setEventCustomFields} setEventAttendanceEnabled={setEventAttendanceEnabled} setEventIsPaid={setEventIsPaid} deleteDocHandler={deleteDocHandler} handleSendEventNotification={handleSendEventNotification} />}

            </div>
          </div>
        </main>
      </div>
    )}
            <AcademyModals {...modalProps} />
</>
);
}