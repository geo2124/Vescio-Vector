import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { collection, onSnapshot, query, doc, getDoc, getDocs, where, limit, runTransaction, increment, serverTimestamp, writeBatch, documentId, orderBy } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, firebaseConfig, storage } from '../firebase';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { useFirebase } from '../contexts/FirebaseContext';
import { ArrowLeft, Users, UserPlus, Calendar, DollarSign, ShoppingBag, BarChart3, Plus, Trash2, Edit2, Check, X, UserCog, Sun, Moon, LogOut, BookOpenText, PartyPopper, FolderOpen, FileText, Video, Presentation, Clock, MapPin, User, ShieldCheck, CheckCircle, Search, Trophy, Activity, Phone, Package, AlertCircle, Shield, TrendingUp, XCircle, Minus, ChevronRight, ShieldAlert, Box, ClipboardList, Truck, AlertTriangle, Zap, Settings2, PlusCircle, LayoutGrid, Table as TableIcon, List, MessageSquare, Share2, ExternalLink, Send, Lock, Rocket, Mail, ArrowRight, Download, FileSpreadsheet , Bell, ToggleLeft, Save, Loader2, RefreshCw, Building2 } from "lucide-react";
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
    await Promise.race([
      uploadBytes(fileRef, file),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Firebase Storage timeout')), 2000))
    ]);
    return await getDownloadURL(fileRef);
  } catch (error) {
    console.warn("Storage upload failed, attempting fallback to Base64", error);
    if (file.size > 800000) {
      toast.error(`File ${file.name} is too large (>800KB). Please set up Firebase Storage to upload large files.`);
      return '';
    }
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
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

import { addDoc, updateDoc, deleteDoc, setDoc } from '../utils/audit';

// Types
type Coach = { id: string; firstName: string; lastName: string; role: 'Head Coach' | 'Assistant Coach' | string; feePerSession: number; phone: string; email: string; level: string; experience: string; cvUrl?: string; idUrl?: string; previousAcademies?: { name: string; role?: string; years?: string; }[]; uid: string; isArchived?: boolean; photoUrl?: string; passwordChanged?: boolean; };
type Team = { id: string; name: string; ageCategory: string; headCoachId: string; assistantCoachId: string; branchIds: string[]; primaryBranchId: string; branchId?: string; genderFilter?: 'boys' | 'girls' | 'mixed' | string; playerIds: string[]; managerId: string; uid: string; isArchived?: boolean; };
type Player = { id: string; firstName: string; lastName: string; gender?: 'male' | 'female' | string; dob: string; ageCategory: string; teamId: string; height: string; weight: string; address: string; primaryPhone: string; secondaryPhone: string; school: string; branchId: string; email: string; uid: string; isArchived?: boolean; accountBalance?: number; monthlyFeeEnabled?: boolean; monthlyFeeAmount?: number; photoUrl?: string; medicalConditions?: string; emergencyContact?: string; emergencyPhone?: string; documentUrls?: string[]; };
type ClassSession = { id: string; teamId: string; date: string; startTime: string; endTime: string; coachIds: string[]; uid: string; type: 'training' | 'game' | 'seminar' | 'meeting'; coachAttendance?: { coachId: string; checkInTime: string; status: 'on time' | 'late'; delayMinutes?: number }[]; branchId?: string; seriesId?: string; opponentTeam?: string; title?: string; location?: string; description?: string; link?: string; participants?: string[]; };
type Attendance = { id: string; classId: string; playerId: string; status: 'present' | 'absent' | 'excused' | 'did not attend'; uid: string; isForced?: boolean; };
type Payment = { id: string; playerId: string; type: 'monthly' | 'walk-in'; amount: number; date: string; sessionsIncluded: number; monthsToPay?: number; uid: string; status?: string; isArchived?: boolean; };
type Supplier = { id: string; firstName: string; lastName: string; phone: string; address: string; uid: string; itemTypes?: string[]; isArchived?: boolean; };
type Merchandise = { id: string; name: string; type: string; price: number; wholesalePrice: number; supplierId: string; uid: string; inventory?: any; imageUrl?: string; category?: string; stock?: number; trackInventory?: boolean; isArchived?: boolean; };
type MerchOrder = { 
  id: string; 
  playerId: string; 
  items?: any[]; 
  merchandiseId?: string; 
  size?: string; 
  status: 'paid' | 'pending' | 'partially paid' | 'ordered'; 
  amountPaid?: number; 
  printing?: boolean; 
  printingFees?: number; 
  printingDetails?: string; 
  jerseyNumber?: string; 
  totalAmount?: number; 
  delivered: boolean; 
  date: string; 
  uid: string; 
  color?: string; 
  quantity?: number; 
  isArchived?: boolean; 
  createdAt?: any;
  price?: number; // legacy
};
type AppNotification = { id: string; customerId: string; userId?: string; role?: string; title: string; message: string; read: boolean; type: 'stock' | 'plan' | 'payment' | 'general'; date: string; uid: string; link?: string; };
type AutomationRule = {
  id: string;
  ruleId: string;
  trigger: 'on_login' | 'on_action' | 'periodic';
  condition: string;
  action: 'show_banner' | 'lock_app' | 'log_event' | 'trigger_notification' | 'flag_academy';
  active: boolean;
  message?: string;
  priority?: number;
};
type BAMInvoice = { id: string; customerId: string; amount: number; date: string; dueDate: string; status: 'paid' | 'unpaid' | 'overdue'; uid: string; };
type BranchCourt = { id?: string; name: string; address?: string; mapLink?: string; googleMapLink?: string; contactPerson?: string; phone?: string; managerId?: string; };
type Branch = { id: string; name: string; city: string; address: string; contactPerson?: string; googleMapLink?: string; mapLink?: string; phone: string; managerId: string; schedule: { day: string; startTime: string; endTime: string }[]; courts?: BranchCourt[]; uid: string; isArchived?: boolean; };
type Staff = { id: string; firstName: string; lastName: string; dob: string; phone: string; email: string; role: string; roles?: string[]; branchId?: string; branchIds?: string[]; uid: string; isArchived?: boolean; };
type AcademyEvent = { id: string; title: string; description: string; type: string; date: string; endDate?: string; time: string; location: string; teamIds?: string[]; branchIds?: string[]; staffIds?: string[]; coachIds?: string[]; fees?: number; discountRange?: string; isPaid: boolean; attendanceEnabled: boolean; customFields?: any[]; uid: string; whatsappLink?: string; };
type AcademyGame = { id: string; teamId: string; opponentTeam: string; date: string; time: string; location: string; result?: string; uid: string; gameType: string; tournamentName?: string; leagueName?: string; status: string; coachAttendance?: { coachId: string; checkInTime: string; status: 'on time' | 'late'; delayMinutes?: number }[]; score?: { our: number; opponent: number }; report?: string; parentsApproved?: boolean; };
type AcademyMeeting = { id: string; title: string; date: string; time: string; link: string; participants: string[]; uid: string; };
type AcademySeminar = { 
  id: string; 
  title: string; 
  date: string; 
  time: string; 
  location: string; 
  description: string; 
  uid: string; 
  coachIds?: string[];
  coachAttendance?: { coachId: string; checkInTime: string; status: 'on time' | 'late'; delayMinutes?: number }[];
};

type AcademyExpense = {
  id: string;
  title: string;
  category: 'facility' | 'equipment' | 'marketing' | 'coach_payment' | 'operations' | 'other';
  amount: number;
  date: string;
  branchId: string;
  teamId?: string;
  coachId?: string;
  description?: string;
  uid: string;
  timestamp?: any;
};

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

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
    throw new Error(String(error));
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
  const [allCoaches, setCoaches] = useState<Coach[]>([]);
  const [allTeams, setTeams] = useState<Team[]>([]);
  const [allPlayers, setPlayers] = useState<Player[]>([]);
  const [allClasses, setClasses] = useState<ClassSession[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [allPayments, setPayments] = useState<Payment[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [allMerchandise, setMerchandise] = useState<Merchandise[]>([]);
  const [merchOrderSearch, setMerchOrderSearch] = useState('');
  const [merchOrderStatusFilter, setMerchOrderStatusFilter] = useState('all');
  const [merchOrderDeliveryFilter, setMerchOrderDeliveryFilter] = useState('all');
  const [merchOrderDateStart, setMerchOrderDateStart] = useState('');
  const [merchOrderDateEnd, setMerchOrderDateEnd] = useState('');
  const [isFormSaving, setIsFormSaving] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [merchOrders, setMerchOrders] = useState<MerchOrder[]>([]);
  const [allBranches, setBranches] = useState<Branch[]>([]);
  const [allStaff, setStaff] = useState<Staff[]>([]);
  const [events, setEvents] = useState<AcademyEvent[]>([]);
  const [academyGames, setAcademyGames] = useState<AcademyGame[]>([]);
  const [coachPayments, setCoachPayments] = useState<any[]>([]);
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
  const [sessionTypes, setSessionTypes] = useState<string[]>(['training', 'game', 'event', 'meeting', 'seminar']);
  const [isRecurrent, setIsRecurrent] = useState(false);
  const [recurrenceWeeks, setRecurrenceWeeks] = useState(1);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showAddMerch, setShowAddMerch] = useState(false);
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [prefilledInvoice, setPrefilledInvoice] = useState<any>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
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
  const [expenses, setExpenses] = useState<any[]>([]);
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

  // Load Historical Data
  const [loadHistoricalData, setLoadHistoricalData] = useState(false);

  // Pagination states
  const [playersPage, setPlayersPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [sessionsPage, setSessionsPage] = useState(1);
  const ITEMS_PER_PAGE = 30;
  const [branchSearch, setBranchSearch] = useState('');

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

  const [isInitialLoadComplete, setIsInitialLoadComplete] = useState(false);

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
    if (branchSearch) {
      const s = branchSearch.toLowerCase();
      list = list.filter(b => b.name.toLowerCase().includes(s) || b.city.toLowerCase().includes(s) || b.address.toLowerCase().includes(s));
    }
    return list;
  }, [allBranches, userRoleScope, userData, branchSearch]);

  const teams = React.useMemo(() => {
    let list = allTeams.filter(t => t.isArchived !== true);
    if (userRoleScope === 'branch') list = list.filter(t => t.branchIds?.includes(userData?.branchId || '') || t.primaryBranchId === userData?.branchId);
    if (userRoleScope === 'team') list = list.filter(t => userData?.teamIds?.includes(t.id));
    if (teamSearch) {
      const s = teamSearch.toLowerCase();
      list = list.filter(t => t.name.toLowerCase().includes(s));
    }
    return list;
  }, [allTeams, userRoleScope, userData, teamSearch]);

  const players = React.useMemo(() => {
    let list = allPlayers.filter(p => p.isArchived !== true);
    if (userRoleScope === 'branch') list = list.filter(p => p.branchId === userData?.branchId);
    if (userRoleScope === 'team') list = list.filter(p => userData?.teamIds?.includes(p.teamId));
    if (playerSearch) {
      const s = playerSearch.toLowerCase();
      list = list.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(s) || p.primaryPhone?.includes(s));
    }
    return list;
  }, [allPlayers, userRoleScope, userData, playerSearch]);

  const coaches = React.useMemo(() => {
    let list = allCoaches.filter(c => c.isArchived !== true);
    if (coachSearch) {
      const s = coachSearch.toLowerCase();
      list = list.filter(c => `${c.firstName} ${c.lastName}`.toLowerCase().includes(s) || c.email?.toLowerCase().includes(s));
    }
    return list;
  }, [allCoaches, coachSearch]);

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
      if (merchOrderStatusFilter === 'received') statusMatch = o.delivered === true;
      else if (merchOrderStatusFilter === 'not_received') statusMatch = o.delivered === false;
      else if (merchOrderStatusFilter !== 'all') statusMatch = o.status === merchOrderStatusFilter;
      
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
    if (staffSearch) {
      const s = staffSearch.toLowerCase();
      list = list.filter(st => `${st.firstName} ${st.lastName}`.toLowerCase().includes(s) || st.role?.toLowerCase().includes(s));
    }
    return list;
  }, [allStaff, staffSearch]);

  const merchandise = React.useMemo(() => {
    let list = allMerchandise;
    if (merchSearch) {
      const s = merchSearch.toLowerCase();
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
      }),
      ...academySeminars.map(s => ({
        ...s,
        type: 'seminar',
        startTime: (s as any).time,
        endTime: (s as any).time,
        coachIds: (s as any).coachIds || []
      })),
      ...academyMeetings.map(m => ({
        ...m,
        type: 'meeting',
        startTime: (m as any).time,
        endTime: (m as any).time,
        coachIds: []
      })),
      ...events.map(e => ({
        ...e,
        type: 'event',
        startTime: e.time,
        endTime: e.endDate ? e.time : e.time, // Simplification for now
        coachIds: e.coachIds || []
      }))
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
    
    // CORE SUBSCRIPTIONS (Used across many tabs and dashboard)
    const qCoaches = query(collection(db, 'academyCoaches'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubCoaches = onSnapshot(qCoaches, (snap) => setCoaches(snap.docs.map(d => ({ ...d.data(), id: d.id } as Coach))), (error) => handleFirestoreError(error, OperationType.GET, 'academyCoaches'));
    
    const qTeams = query(collection(db, 'academyTeams'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubTeams = onSnapshot(qTeams, (snap) => setTeams(snap.docs.map(d => ({ ...d.data(), id: d.id } as Team))), (error) => handleFirestoreError(error, OperationType.GET, 'academyTeams'));
    
    const qPlayers = query(collection(db, 'academyPlayers'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubPlayers = onSnapshot(qPlayers, (snap) => {
      setPlayers(snap.docs.map(d => ({ ...d.data(), id: d.id } as Player)));
      setIsInitialLoadComplete(true);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academyPlayers'));

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    // Games are needed for technical tab, classes tab (calendar), and coaches tab
    const qGamesAll = query(collection(db, 'academyGames'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubGames = onSnapshot(qGamesAll, (snap) => setAcademyGames(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyGame))), (error) => handleFirestoreError(error, OperationType.GET, 'academyGames'));

    const qNotifications = query(collection(db, 'academyNotifications'), where('customerId', '==', userData?.customerId || 'none'), where('role', '==', userData.role));
    const unsubNotifications = onSnapshot(qNotifications, (snap) => {
      setNotifications(snap.docs.map(d => ({ ...d.data(), id: d.id } as AppNotification)));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academyNotifications'));

    const clausesClasses = [where('customerId', '==', userData?.customerId || 'none')];
    if (!loadHistoricalData) clausesClasses.push(where('date', '>=', thirtyDaysAgoStr));
    const qClasses = query(collection(db, 'academyClasses'), ...clausesClasses);
    const unsubClasses = onSnapshot(qClasses, (snap) => setClasses(snap.docs.map(d => ({ ...d.data(), id: d.id } as ClassSession))), (error) => handleFirestoreError(error, OperationType.GET, 'academyClasses'));
    
    // Some payments might be saved with 'createdAt' timestamp instead of 'date' string, 
    // but the app processes them in memory.
    const clausesPayments = [where('customerId', '==', userData?.customerId || 'none')];
    // if (!loadHistoricalData) clausesPayments.push(where('date', '>=', thirtyDaysAgoStr)); // skipping for payments as it might break historical balances if we don't fetch all
    const qPayments = query(collection(db, 'academyPayments'), ...clausesPayments);
    const unsubPayments = onSnapshot(qPayments, (snap) => setPayments(snap.docs.map(d => ({ ...d.data(), id: d.id } as Payment))), (error) => handleFirestoreError(error, OperationType.GET, 'academyPayments'));
    
    const qBranches = query(collection(db, 'academyBranches'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubBranches = onSnapshot(qBranches, (snap) => setBranches(snap.docs.map(d => ({ ...d.data(), id: d.id } as Branch))), (error) => handleFirestoreError(error, OperationType.GET, 'academyBranches'));
    
    const unsubMetadata = onSnapshot(query(collection(db, 'academyMetadata'), where('customerId', '==', userData?.customerId || 'none')), (snap) => {
      if (!snap.empty) {
        setAcademyMetadata(snap.docs[0].data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academyMetadata'));

    return () => { 
      unsubCoaches(); unsubTeams(); unsubPlayers(); unsubClasses(); unsubPayments(); unsubBranches(); unsubMetadata(); unsubNotifications();
    };
  }, [currentUser, userData]);

  // CONDITIONAL SUBSCRIPTIONS (Only active when needed by the current tab)
  useEffect(() => {
    if (!currentUser || !userData) return;
    
    const unsubs: (() => void)[] = [];

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    // Attendance is needed for classes and reports
    if (activeTab === 'classes' || activeTab === 'calendar' || activeTab === 'accounting') {
      const qAttendances = query(collection(db, 'academyAttendance'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qAttendances, (snap) => setAttendances(snap.docs.map(d => ({ ...d.data(), id: d.id } as Attendance))), (error) => handleFirestoreError(error, OperationType.GET, 'academyAttendance')));
    }

    // Merchandise tab needs suppliers, merchandise, and orders
    if (activeTab === 'merchandise' || activeTab === 'accounting') {
      const qSuppliers = query(collection(db, 'academySuppliers'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qSuppliers, (snap) => setSuppliers(snap.docs.map(d => ({ ...d.data(), id: d.id } as Supplier))), (error) => handleFirestoreError(error, OperationType.GET, 'academySuppliers')));
      
      const qMerch = query(collection(db, 'academyMerchandise'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qMerch, (snap) => setMerchandise(snap.docs.map(d => ({ ...d.data(), id: d.id } as Merchandise))), (error) => handleFirestoreError(error, OperationType.GET, 'academyMerchandise')));
      
      const qOrders = query(collection(db, 'academyMerchandiseOrders'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qOrders, (snap) => setMerchOrders(snap.docs.map(d => ({ ...d.data(), id: d.id } as MerchOrder))), (error) => handleFirestoreError(error, OperationType.GET, 'academyMerchandiseOrders')));

      const qPurchases = query(collection(db, 'academyMerchandisePurchases'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qPurchases, (snap) => setMerchPurchases(snap.docs.map(d => ({ ...d.data(), id: d.id }))), (error) => handleFirestoreError(error, OperationType.GET, 'academyMerchandisePurchases')));
    }

    // Staff tab needs staff
    if (activeTab === 'staff') {
      const qStaff = query(collection(db, 'staff'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qStaff, (snap) => setStaff(snap.docs.map(d => ({ ...d.data(), id: d.id } as Staff))), (error) => handleFirestoreError(error, OperationType.GET, 'staff')));
    }

    // Events are needed for events tab and classes tab (calendar)
    if (activeTab === 'events' || activeTab === 'classes' || activeTab === 'calendar') {
      const clausesEvents = [where('customerId', '==', userData?.customerId || 'none')];
      if (!loadHistoricalData) clausesEvents.push(where('date', '>=', thirtyDaysAgoStr));
      const qEvents = query(collection(db, 'academyEvents'), ...clausesEvents);
      unsubs.push(onSnapshot(qEvents, (snap) => setEvents(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyEvent))), (error) => handleFirestoreError(error, OperationType.GET, 'academyEvents')));
    }

    // Games are needed for technical tab, classes tab (calendar), and coaches tab
    if (activeTab === 'technical' || activeTab === 'classes' || activeTab === 'calendar' || activeTab === 'coaches' || activeTab === 'accounting') {
      const clausesGames = [where('customerId', '==', userData?.customerId || 'none')];
      if (!loadHistoricalData) clausesGames.push(where('date', '>=', thirtyDaysAgoStr));
      const qGames = query(collection(db, 'academyGames'), ...clausesGames);
      unsubs.push(onSnapshot(qGames, (snap) => setAcademyGames(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyGame))), (error) => handleFirestoreError(error, OperationType.GET, 'academyGames')));
    }

    if (activeTab === 'coaches' || activeTab === 'accounting') {
      const qCoachPayments = query(collection(db, 'coachPayments'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qCoachPayments, (snap) => setCoachPayments(snap.docs.map(d => ({ ...d.data(), id: d.id }))), (error) => handleFirestoreError(error, OperationType.GET, 'coachPayments')));
    }

    // Meetings and Seminars are only needed for technical tab
    if (activeTab === 'technical') {
      const clausesMeetings = [where('customerId', '==', userData?.customerId || 'none')];
      if (!loadHistoricalData) clausesMeetings.push(where('date', '>=', thirtyDaysAgoStr));
      const qMeetings = query(collection(db, 'academyMeetings'), ...clausesMeetings);
      unsubs.push(onSnapshot(qMeetings, (snap) => setAcademyMeetings(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyMeeting))), (error) => handleFirestoreError(error, OperationType.GET, 'academyMeetings')));

      const clausesSeminars = [where('customerId', '==', userData?.customerId || 'none')];
      if (!loadHistoricalData) clausesSeminars.push(where('date', '>=', thirtyDaysAgoStr));
      const qSeminars = query(collection(db, 'academySeminars'), ...clausesSeminars);
      unsubs.push(onSnapshot(qSeminars, (snap) => setAcademySeminars(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademySeminar))), (error) => handleFirestoreError(error, OperationType.GET, 'academySeminars')));
    }

    // Expenses are needed for accounting
    if (activeTab === 'accounting') {
      const qExpenses = query(collection(db, 'academyExpenses'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qExpenses, (snap) => setExpenses(snap.docs.map(d => ({ ...d.data(), id: d.id }))), (error) => handleFirestoreError(error, OperationType.GET, 'academyExpenses')));
    }

    if (true) { // Subscribing for global triggers
      const qWhatsApp = query(collection(db, 'academyWhatsAppGroups'), where('customerId', '==', userData?.customerId || 'none'));
      unsubs.push(onSnapshot(qWhatsApp, (snap) => setAllWhatsAppGroups(snap.docs.map(d => ({ ...d.data(), id: d.id } as WhatsAppGroup))), (error) => handleFirestoreError(error, OperationType.GET, 'academyWhatsAppGroups')));
    }

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [currentUser, userData, activeTab]);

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
        }
      }

      if (idFiles && idFiles.length > 0 && idFiles[0].name) {
        try {
          const idUrls = await Promise.all(idFiles.map(file => uploadFile(file, 'coaches/ids')));
          idUrl = idUrls.join(',');
        } catch (e: any) {
          console.error("Upload failed", e);
          toast.error("Could not upload ID files. Make sure Firebase Storage is enabled in your Firebase Console.");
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
    
    try {
      const baseData = {
        customerId: userData?.customerId || 'none',
        startTime: formData.get('startTime') as string,
        endTime: formData.get('endTime') as string,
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
        
        const batch = [];
        for (let i = 0; i < iterations; i++) {
          const currentDate = new Date(startDate);
          currentDate.setDate(startDate.getDate() + (i * 7));
          const dateStr = currentDate.toISOString().split('T')[0];
          
          batch.push(addDoc(collection(db, 'academyClasses'), { 
            ...baseData, 
            date: dateStr,
            createdAt: serverTimestamp() 
          }));
        }
        await Promise.all(batch);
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
      const data = {
        customerId: userData?.customerId || 'none',
        name: formData.get('name'),
        ageCategory: formData.get('ageCategory'),
        headCoachId: formData.get('headCoachId'),
        assistantCoachId: formData.get('assistantCoachId'),
        managerId: formData.get('managerId'),
        branchIds: teamBranchIds,
        primaryBranchId: teamPrimaryBranchId,
        branchId: formData.get('branchId') || '',
        genderFilter: formData.get('genderFilter') || 'mixed',
        playerIds: teamPlayerIds,
        uid: currentUser.uid,
        isArchived: editingItem ? (editingItem.isArchived ?? false) : false
      };
      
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
        mapLink: branchMapLink.trim(),
        googleMapLink: branchGoogleMapLink.trim(),
        phone: String(formData.get('phone') || '').trim(),
        managerId: branchManagerId || null,
        schedule: branchSchedule || [],
        courts: branchCourts || [],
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
          } else {
            transaction.delete(targetRef);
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
      .filter(o => !o.isArchived && (o.status === 'paid' || o.status === 'ordered'))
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
                    {[{ value: 'training', label: 'Trainings' }, { value: 'game', label: 'Games' }, { value: 'event', label: 'Events' }, { value: 'meeting', label: 'Meetings' }, { value: 'seminar', label: 'Seminars' }].map(t => (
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



            {activeTab === 'branches' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Branches</h2>
                  {hasPermission('branches', 'create') && (
                    <button onClick={() => { setEditingItem(null); setBranchManagerId(''); setBranchMapLink(''); setBranchGoogleMapLink(''); setBranchCourts([]); setShowAddBranch(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}>
                      <Plus size={16} /> Add Branch
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {branches.map(branch => (
                    <div key={branch.id} className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-200 shadow-sm'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-500">
                          <Building2 size={24} />
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingItem(branch); setBranchManagerId(branch.managerId || ''); setBranchMapLink(branch.mapLink || ''); setBranchGoogleMapLink(branch.googleMapLink || ''); setBranchCourts(branch.courts || []); setShowAddBranch(true); }} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={16} /></button>
                          <button onClick={() => deleteDocHandler('academyBranches', branch.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <h3 className="font-black text-xl mb-1 tracking-tight dark:text-zinc-100">{branch.name}</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 flex items-center gap-2"><MapPin size={14} className="text-zinc-400" /> {branch.city}, {branch.address}</p>
                      
                      <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                          <p className="text-[10px] font-black uppercase text-zinc-400 mb-1">Teams</p>
                          <p className="text-xl font-black dark:text-zinc-100">{activeTeams.filter(t => t.primaryBranchId === branch.id || t.branchIds?.includes(branch.id)).length}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                          <p className="text-[10px] font-black uppercase text-zinc-400 mb-1">Players</p>
                          <p className="text-xl font-black dark:text-zinc-100">{activePlayers.filter(p => p.branchId === branch.id).length}</p>
                        </div>
                      </div>
                      <button onClick={() => setSelectedBranchForDetails(branch)} className="w-full mt-6 py-3 text-xs font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-300 bg-zinc-100/50 hover:bg-zinc-200/50 dark:bg-zinc-800 dark:hover:bg-zinc-700/50 rounded-2xl transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
                        View Branch Operations
                      </button>
                    </div>
                  ))}
                  {branches.length === 0 && (
                    <div className="col-span-full py-12 text-center text-zinc-500 bg-zinc-50/50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                      No branches found. Start by adding your first location.
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'coaches' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Coaches</h2>
                  {hasPermission('coaches', 'create') && (
                    <button onClick={() => { setCoachPreviousAcademies([]); setEditingItem(null); setShowAddCoach(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}>
                      <Plus size={16} /> Add Coach
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {coaches.map(coach => (
                    <div key={coach.id} className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-zinc-50 border-zinc-100 text-zinc-500'}`}>
                            {coach.photoUrl ? <img src={coach.photoUrl} className="w-full h-full object-cover rounded-2xl" /> : <span>{coach.firstName[0]}{coach.lastName[0]}</span>}
                          </div>
                          <div>
                            <h3 className="font-black text-lg dark:text-zinc-100 tracking-tight">{coach.firstName} {coach.lastName}</h3>
                            <p className="text-blue-500 text-[10px] font-black uppercase tracking-widest">{coach.role}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => { setCoachPreviousAcademies(coach.previousAcademies || []); setEditingItem(coach); setShowAddCoach(true); }} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={16} /></button>
                          <button onClick={() => deleteDocHandler('academyCoaches', coach.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest text-[9px]">Email</span>
                          <span className="font-medium text-zinc-700 dark:text-zinc-200">{coach.email}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest text-[9px]">Phone</span>
                          <span className="font-medium text-zinc-700 dark:text-zinc-200 font-mono">{coach.phone}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest text-[9px]">Certification</span>
                          <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-600 dark:text-zinc-400">{coach.level || 'Standard'}</span>
                        </div>
                      </div>
                      <button onClick={() => setSelectedCoachForDetails(coach)} className="w-full mt-6 py-3 text-xs font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
                        Detailed Ledger & Performance
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'teams' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Teams</h2>
                  {hasPermission('teams', 'create') && (
                    <button onClick={() => { setEditingItem(null); setTeamBranchIds([]); setTeamPrimaryBranchId(''); setTeamPlayerIds([]); setTeamFormGender('mixed'); setTeamFormAgeCategory(''); setTeamFormPlayerSearch(''); setShowAddTeam(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}>
                      <Plus size={16} /> Add Team
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teams.map(team => (
                    <div key={team.id} className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                             <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[9px] font-black uppercase tracking-widest">{team.ageCategory}</span>
                             <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[9px] font-black uppercase tracking-widest">{team.genderFilter || 'Mixed'}</span>
                          </div>
                          <h3 className="font-black text-xl dark:text-zinc-100 tracking-tight truncate">{team.name}</h3>
                        </div>
                        <div className="flex gap-1 ml-4">
                          <button onClick={() => { setEditingItem(team); setTeamBranchIds(team.branchIds || (team.branchId ? [team.branchId] : [])); setTeamPrimaryBranchId(team.branchId || ''); setTeamPlayerIds(team.playerIds || []); setTeamFormGender(team.genderFilter || 'mixed'); setTeamFormAgeCategory(team.ageCategory || ''); setTeamFormPlayerSearch(''); setShowAddTeam(true); }} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={16} /></button>
                          <button onClick={() => deleteDocHandler('academyTeams', team.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 flex flex-col justify-center items-center text-center border border-transparent dark:border-zinc-800">
                           <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 leading-none">Rostered</p>
                           <p className="text-2xl font-black dark:text-zinc-100 leading-none">{allPlayers.filter(p => !p.isArchived && p.teamId === team.id).length || 0}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 flex flex-col justify-center items-center text-center border border-transparent dark:border-zinc-800">
                           <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 leading-none">Branch</p>
                           <p className="text-[10px] font-bold dark:text-zinc-300 leading-tight uppercase truncate max-w-full">{allBranches.find(b => b.id === (team.branchId || team.primaryBranchId))?.name || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                         <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-900/30">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                               <User size={14} />
                            </div>
                            <div className="flex-1 min-w-0">
                               <p className="text-[8px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest leading-none mb-1">Head Coach</p>
                               <p className="text-xs font-bold dark:text-zinc-200 truncate">{allCoaches.find(c => c.id === team.headCoachId)?.firstName || 'Staff'} {allCoaches.find(c => c.id === team.headCoachId)?.lastName || ''}</p>
                            </div>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'players' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h2 className="text-2xl font-bold">Players</h2>
                  <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                      <input 
                        type="text" 
                        placeholder="Search players..." 
                        value={playerSearch}
                        onChange={(e) => setPlayerSearch(e.target.value)}
                        className={`w-full pl-10 h-10 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                      />
                    </div>
                    {hasPermission('players', 'create') && (
                      <button onClick={() => { setEditingItem(null); setShowAddPlayer(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 h-10 rounded-xl flex items-center gap-2 shrink-0 font-bold text-sm`}>
                        <Plus size={16} /> Add Player
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-sm">
                  <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30">
                        <th className="p-4 font-black text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-widest">Player</th>
                        <th className="p-4 font-black text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-widest">Team / Branch</th>
                        <th className="p-4 font-black text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-widest">Age Cat.</th>
                        <th className="p-4 font-black text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-widest">Phone</th>
                        <th className="p-4 font-black text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-widest">Balance</th>
                        <th className="p-4 font-black text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-widest text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {players.map(player => (
                        <tr key={player.id} className="border-b border-zinc-100 dark:border-zinc-800/40 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                          <td className="p-4">
                            <div className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
                              {player.firstName} {player.lastName}
                              {player.gender && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase ${player.gender === 'male' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' : 'bg-pink-100 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400'}`}>
                                  {player.gender === 'male' ? 'Boy' : 'Girl'}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">{player.email}</p>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-blue-600 dark:text-blue-400">{allTeams.find(t => t.id === player.teamId)?.name}</div>
                            <div className="text-[10px] text-zinc-400 dark:text-zinc-500">{allBranches.find(b => b.id === player.branchId)?.name}</div>
                          </td>
                          <td className="p-4 font-medium text-zinc-700 dark:text-zinc-300">{player.ageCategory}</td>
                          <td className="p-4 text-zinc-500 dark:text-zinc-400 font-mono text-[13px]">{player.primaryPhone}</td>
                          <td className="p-4 font-black">
                            <span className={player.accountBalance < 0 ? 'text-red-500 dark:text-red-400' : 'text-emerald-500 dark:text-emerald-400'}>
                              {player.accountBalance || 0} {userData?.currency || 'USD'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex gap-1 justify-end">
                              <button onClick={() => { setEditingItem(player); setShowAddPlayer(true); }} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={16} /></button>
                              <button onClick={() => deleteDocHandler('academyPlayers', player.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {players.length === 0 && (
                    <div className="p-12 text-center text-zinc-500 italic">No players found match your criteria.</div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'classes' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h2 className="text-2xl font-bold">Sessions & Games</h2>
                  <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64 flex gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                        <input 
                          type="text" 
                          placeholder="Search team or opponent..." 
                          value={sessionSearch}
                          onChange={(e) => setSessionSearch(e.target.value)}
                          className={`w-full pl-10 h-10 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                        />
                      </div>
                      <div className="flex flex-wrap gap-1 md:gap-2">
                        {[{ value: 'training', label: 'Trainings' }, { value: 'game', label: 'Games' }, { value: 'event', label: 'Events' }, { value: 'meeting', label: 'Meetings' }, { value: 'seminar', label: 'Seminars' }].map(t => (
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
                    {hasPermission('classes', 'create') && (
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingItem(null); setIsRecurrent(false); setShowAddClass(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 h-10 rounded-xl flex items-center gap-2 shrink-0 font-bold text-sm`}>
                          <Plus size={16} /> Schedule Class
                        </button>
                        <button onClick={() => { setEditingItem(null); setGameType('friendly'); setShowAddGame(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 h-10 rounded-xl flex items-center gap-2 shrink-0 font-bold text-sm`}>
                          <Plus size={16} /> Schedule Game
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {combinedSessions.map(session => {
                    const team = allTeams.find(t => t.id === (session as any).teamId);
                    const isUpcoming = session.calculatedStatus === 'upcoming';
                    const isPast = session.calculatedStatus === 'completed' || session.calculatedStatus === 'pending_attendance';
                    const isLive = session.calculatedStatus === 'live';
                    
                    return (
                      <div key={session.id} className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}>
                        <div className="flex justify-between items-start mb-4">
                          <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                            isLive ? 'bg-red-500 text-white animate-pulse' : 
                            isUpcoming ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' : 
                            'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}>
                            {session.calculatedStatus.replace('_', ' ')}
                          </div>
                          <p className="text-xs font-bold text-zinc-400 font-mono">{session.date} • {session.startTime}</p>
                        </div>
                        <h3 className="font-black text-xl mb-1 tracking-tight dark:text-zinc-100">{session.title}</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 flex items-center gap-2">
                           <MapPin size={14} className="text-zinc-400" /> {(session as any).fieldId || (session as any).location || 'Main Court'}
                        </p>
                        
                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800">
                          <button 
                            onClick={() => { setActiveSession(session); setSessionView('list'); }}
                            className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 flex items-center gap-2 group-hover:gap-3 transition-all hover:text-blue-500"
                          >
                            Manage Session <ChevronRight size={16} />
                          </button>
                          <div className="flex -space-x-2">
                            {session.coachIds?.slice(0, 3).map((cid: string) => {
                              const c = allCoaches.find(co => co.uid === cid || co.id === cid);
                              return (
                                <div key={cid} className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500 dark:text-zinc-400" title={c?.firstName}>
                                  {c?.firstName?.[0]}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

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

          {activeTab === 'accounting' && (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div className={`flex rounded-2xl p-1.5 ${isDarkMode ? 'bg-[#111114] border border-zinc-800' : 'bg-zinc-100 border border-zinc-200 shadow-inner'}`}>
                  <button
                    onClick={() => setFinanceTab('income')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                      financeTab === 'income' 
                        ? (isDarkMode ? 'bg-zinc-800 text-zinc-100 shadow-xl' : 'bg-white text-zinc-900 shadow-md')
                        : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    Member Payments
                  </button>
                  <button
                    onClick={() => setFinanceTab('payroll')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                      financeTab === 'payroll' 
                        ? (isDarkMode ? 'bg-zinc-800 text-zinc-100 shadow-xl' : 'bg-white text-zinc-900 shadow-md')
                        : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    Payroll
                  </button>
                  <button
                    onClick={() => setFinanceTab('expenses')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                      financeTab === 'expenses' 
                        ? (isDarkMode ? 'bg-zinc-800 text-zinc-100 shadow-xl' : 'bg-white text-zinc-900 shadow-md')
                        : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    Expenses
                  </button>
                  <button
                    onClick={() => setFinanceTab('reports')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                      financeTab === 'reports' 
                        ? (isDarkMode ? 'bg-zinc-800 text-zinc-100 shadow-xl' : 'bg-white text-zinc-900 shadow-md')
                        : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    Financial Reporting
                  </button>
                  {features['invoices'] && (
                  <button
                    onClick={() => setFinanceTab('invoices')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                      financeTab === 'invoices' 
                        ? (isDarkMode ? 'bg-zinc-800 text-zinc-100 shadow-xl' : 'bg-white text-zinc-900 shadow-md')
                        : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    Invoices
                  </button>
                  )}
                </div>

                    {financeTab === 'income' && hasPermission('accounting', 'create') && (
                  <div className="flex gap-2">
                    <button 
                      onClick={handleNotifyOverduePayments}
                      disabled={isNotifyingOverdue}
                      className={`flex items-center gap-1.5 px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${isDarkMode ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}
                    >
                      {isNotifyingOverdue ? <Clock size={14} className="animate-spin" /> : <AlertTriangle size={14} />}
                      Notify Overdue
                    </button>
                    <button 
                      onClick={handleRunMonthlyBilling} 
                      disabled={isBillingRunning}
                      className={`bg-zinc-800 hover:bg-zinc-700 text-white px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all ${isBillingRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Zap size={14} className={isBillingRunning ? 'animate-pulse' : ''} />
                      {isBillingRunning ? 'Billing...' : 'Run Billing'}
                    </button>
                    <button onClick={() => { setEditingItem(null); setPaymentPlayerId(''); setPaymentPlayerSearch(''); setShowAddPayment(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm`}>
                      <Plus size={14} /> Record Payment
                    </button>
                  </div>
                )}
                    {hasPermission('accounting', 'create') && (
                  <button onClick={() => { setEditingItem(null); setShowAddExpense(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white px-3 h-8 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all hover:scale-105 active:scale-95`}>
                    <Plus size={14} /> Add Expense
                  </button>
                )}
              </div>

              {billingResults && (
                <div className={`mb-6 p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-blue-50 border-blue-200'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold flex items-center gap-2">
                      <CheckCircle size={18} className="text-green-500" /> Billing Run Results
                    </h3>
                    <button onClick={() => setBillingResults(null)} className="text-zinc-400 hover:text-zinc-600">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="p-3 bg-white dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <span className="block opacity-50 text-[10px] font-bold uppercase">Charged</span>
                      <span className="text-xl font-black text-green-500">{billingResults.charged}</span>
                    </div>
                    <div className="p-3 bg-white dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <span className="block opacity-50 text-[10px] font-bold uppercase">Duplicates Prevented</span>
                      <span className="text-xl font-black text-blue-500">{billingResults.skipped}</span>
                    </div>
                    <div className="p-3 bg-white dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <span className="block opacity-50 text-[10px] font-bold uppercase">Errors</span>
                      <span className="text-xl font-black text-red-500">{billingResults.errors.length}</span>
                    </div>
                  </div>
                  {billingResults.errors.length > 0 && (
                    <div className="mt-4 p-3 bg-red-500/10 rounded-lg border border-red-500/20 max-h-32 overflow-y-auto">
                      <p className="text-xs font-bold text-red-500 mb-1 uppercase tracking-tight">Error Log</p>
                      <ul className="text-xs space-y-1 text-red-600 dark:text-red-400">
                        {billingResults.errors.map((err, i) => <li key={i}>• {err}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {financeTab === 'income' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                    <thead className={`sticky top-0 z-10 ${isDarkMode ? "bg-zinc-900" : "bg-white"}`}>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Date</th>
                <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Player</th>
                <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Type</th>
                <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Amount</th>
                <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Sessions Included</th>
                <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Actions</th>
              </tr>
                    </thead>
                    <tbody>
                      {payments.slice((paymentsPage - 1) * ITEMS_PER_PAGE, paymentsPage * ITEMS_PER_PAGE).map(payment => {
                        const player = allPlayers.find(p => p.id === payment.playerId);
                        return (
                          <tr key={payment.id} className={`border-b border-zinc-100 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/30`}>
                            <td className="p-3">{payment.date}</td>
                            <td className="p-3 font-medium">{player ? `${player.firstName} ${player.lastName}` : 'Unknown'}</td>
                            <td className="p-3 capitalize">{payment.type}</td>
                            <td className="p-3 font-bold text-green-500">{payment.amount} {userData?.currency || 'USD'}</td>
                            <td className="p-3">{payment.sessionsIncluded}</td>
                            <td className="p-3">
                              <div className="flex gap-2">
                                {hasPermission(activeTab, 'edit') && (
                                  <>
                                    <button onClick={() => { 
                                      setEditingItem(payment); 
                                      setPaymentPlayerId(payment.playerId);
                                      const player = allPlayers.find(p => p.id === payment.playerId);
                                      setPaymentPlayerSearch(player ? `${player.firstName} ${player.lastName}` : '');
                                      setShowAddPayment(true); 
                                    }} className="text-blue-500 p-1 hover:bg-blue-500/10 rounded">
                                      <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => deleteDocHandler('academyPayments', payment.id)} className="text-red-500 p-1 hover:bg-red-500/10 rounded">
                                      <Trash2 size={16} />
                                    </button>
                                  </>
                                )}
                                {features['invoices'] && (
                                  <button 
                                    onClick={() => {
                                      const player = allPlayers.find(p => p.id === payment.playerId);
                                      setPrefilledInvoice({
                                        type: 'member_payment',
                                        recipientName: player ? `${player.firstName} ${player.lastName}` : '',
                                        amount: payment.amount,
                                        date: payment.date,
                                        notes: `Payment for ${payment.type} - ${payment.sessionsIncluded} sessions`,
                                        status: 'paid',
                                        documentType: 'receipt',
                                        relatedDoc: { id: payment.id, collection: 'academyPayments' }
                                      });
                                      setFinanceTab('invoices');
                                    }}
                                    title="Generate Invoice"
                                    className="text-emerald-500 p-1 hover:bg-emerald-500/10 rounded"
                                  >
                                    <FileText size={16} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="p-4 flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800">
                    <span className="text-xs text-zinc-500">
                      Showing {(paymentsPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(paymentsPage * ITEMS_PER_PAGE, payments.length)} of {payments.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <button 
                        disabled={paymentsPage === 1}
                        onClick={() => setPaymentsPage(Math.max(1, paymentsPage - 1))}
                        className="px-3 py-1 text-xs font-bold rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-50"
                      >Prev</button>
                      <button 
                        disabled={paymentsPage * ITEMS_PER_PAGE >= payments.length}
                        onClick={() => setPaymentsPage(paymentsPage + 1)}
                        className="px-3 py-1 text-xs font-bold rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-50"
                      >Next</button>
                    </div>
                  </div>
                </div>
              )}
              {financeTab === 'expenses' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                    <thead className={`sticky top-0 z-10 ${isDarkMode ? "bg-zinc-900 text-zinc-400" : "bg-white text-zinc-500"}`}>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800">
                        <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Date</th>
                        <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Title</th>
                        <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Category</th>
                        <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Description</th>
                        <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Amount</th>
                        <th className="p-3 font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider bg-inherit">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map(expense => (
                        <tr key={expense.id} className={`border-b border-zinc-100 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/30`}>
                          <td className="p-3">{expense.date}</td>
                          <td className="p-3 font-bold">{expense.title}</td>
                          <td className="p-3 text-zinc-500">{expense.category}</td>
                          <td className="p-3 text-sm italic truncate max-w-xs">{expense.description}</td>
                          <td className="p-3 font-bold text-red-500">-${expense.amount}</td>
                          <td className="p-3">
                            <div className="flex gap-2">
                              {hasPermission(activeTab, 'edit') && (
                                <>
                                  <button onClick={() => { setEditingItem(expense); setShowAddExpense(true); }} className="text-blue-500 p-1 hover:bg-blue-500/10 rounded">
                                    <Edit2 size={16} />
                                  </button>
                                  <button onClick={() => deleteDocHandler('academyExpenses', expense.id)} className="text-red-500 p-1 hover:bg-red-500/10 rounded">
                                    <Trash2 size={16} />
                                  </button>
                                </>
                              )}
                              {features['invoices'] && (
                                <button 
                                  onClick={() => {
                                    setPrefilledInvoice({
                                      type: 'expense',
                                      recipientName: expense.title,
                                      amount: expense.amount,
                                      date: expense.date,
                                      notes: expense.description || `Expense: ${expense.category}`,
                                      status: 'paid',
                                      documentType: 'receipt',
                                      relatedDoc: { id: expense.id, collection: 'academyExpenses' }
                                    });
                                    setFinanceTab('invoices');
                                  }}
                                  title="Generate Invoice"
                                  className="text-emerald-500 p-1 hover:bg-emerald-500/10 rounded"
                                >
                                  <FileText size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {expenses.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-6 text-center text-zinc-500">No expenses recorded yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

               {financeTab === 'payroll' && (
                <CoachPayroll 
                  isDarkMode={isDarkMode}
                  coaches={allCoaches}
                  classes={classes}
                  games={academyGames}
                  coachPayments={coachPayments}
                  currentUser={currentUser}
                  activeButtonColor={activeButtonColor}
                  onGenerateInvoice={(data) => {
                    setPrefilledInvoice(data);
                    setFinanceTab('invoices');
                  }}
                />
              )}

              {financeTab === 'reports' && (
                <ReportsPage 
                  isDarkMode={isDarkMode}
                  coaches={activeCoaches}
                  teams={activeTeams}
                  players={activePlayers}
                  classes={classes}
                  attendances={attendances}
                  payments={allPayments}
                  merchandise={allMerchandise}
                  merchOrders={merchOrders}
                  branches={activeBranches}
                  staff={activeStaff}
                  expenses={expenses}
                  games={academyGames}
                  coachPayments={coachPayments}
                  activeButtonColor={activeButtonColor}
                  colorMap={colorMap}
                  userData={userData}
                  suppliers={activeSuppliers}
                  merchPurchases={merchPurchases}
                />
              )}

              {features['invoices'] && financeTab === 'invoices' && (
                <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading invoices...</div>}>
                  <InvoiceManager
                    isDarkMode={isDarkMode}
                    activeButtonColor={activeButtonColor}
                    prefilledInvoice={prefilledInvoice}
                    onClearPrefilled={() => setPrefilledInvoice(null)}
                    academyMetadata={academyMetadata}
                  />
                </Suspense>
              )}
            </div>
          )}

          {activeTab === 'merchandise' && (
            features.merchandise ? (
              <div className="space-y-6">
              {/* Dashboard Header */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Catalog Items</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black dark:text-zinc-100">{merchandise.length}</p>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1.5">Products</span>
                  </div>
                </div>
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Pending Orders</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black text-orange-500">{merchOrders.filter(o => o.status === 'ordered').length}</p>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1.5">Items</span>
                  </div>
                </div>
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Total Value</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black text-emerald-500">
                      {userData?.currency || '$'} {merchandise.reduce((acc, item) => {
                        const totalQty = item.inventory ? (Object.values(item.inventory).reduce((a: number, c: any) => a + (Object.values(c).reduce((a2: number, q: any) => a2 + Number(q), 0) as number), 0) as number) : 0;
                        return acc + (totalQty * item.price);
                      }, 0).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-100 shadow-sm'}`}>
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 leading-none">Low Stock</p>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black text-red-500">
                      {merchandise.filter(item => {
                        const totalQty = item.inventory ? (Object.values(item.inventory).reduce((a: number, c: any) => a + (Object.values(c).reduce((a2: number, q: any) => a2 + Number(q), 0) as number), 0) as number) : 0;
                        return totalQty < 5;
                      }).length}
                    </p>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1.5">Alerts</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 mb-8">
                {/* Row 1: Tab Navigation */}
                <div className={`p-1 flex rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 shadow-sm'}`}>
                  {[
                    { id: 'inventory', label: 'Inventory', icon: Box },
                    { id: 'suppliers', label: 'Supplier', icon: Truck },
                    { id: 'catalog', label: 'Catalog', icon: ShoppingBag },
                    { id: 'purchases', label: 'Purchase', icon: TrendingUp },
                    { id: 'orders', label: 'Player Order', icon: ClipboardList }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setMerchTab(tab.id as any)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                        merchTab === tab.id 
                          ? (isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm')
                          : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                      }`}
                    >
                      <tab.icon size={14} />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Actions Row */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                  {/* Left: Filters */}
                  <div className="flex items-center gap-2 w-full md:w-auto">
                    {merchTab === 'catalog' && (
                      <select 
                        value={merchSupplierFilter}
                        onChange={(e) => setMerchSupplierFilter(e.target.value)}
                        className={`h-10 px-3 rounded-xl text-xs font-bold uppercase tracking-tight border outline-none min-w-[140px] ${
                          isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 shadow-sm'
                        }`}
                      >
                        <option value="all">Supplier: All</option>
                        {suppliers.map(s => <option key={s.id} value={s.id}>Supplier: {s.firstName}</option>)}
                      </select>
                    )}
                    {merchTab === 'inventory' && (
                      <select 
                        value={merchStockFilter}
                        onChange={(e) => setMerchStockFilter(e.target.value)}
                        className={`h-10 px-3 rounded-xl text-xs font-bold uppercase tracking-tight border outline-none min-w-[140px] ${
                          isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <option value="all">Stock: All</option>
                        <option value="ok">Stock: Healthy</option>
                        <option value="low">Stock: Low</option>
                        <option value="out">Stock: Out</option>
                      </select>
                    )}
                  </div>
                  
                  {/* Right: Actions */}
                  <div className="flex items-center gap-2">
                    {merchTab === 'catalog' && (
                      <div className={`p-1 flex rounded-xl border mr-2 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 shadow-sm'}`}>
                        <button 
                          onClick={() => setCatalogViewMode('grid')}
                          className={`p-1.5 rounded-lg transition-all ${catalogViewMode === 'grid' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm') : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                          title="Grid View"
                        >
                          <LayoutGrid size={16} />
                        </button>
                        <button 
                          onClick={() => setCatalogViewMode('table')}
                          className={`p-1.5 rounded-lg transition-all ${catalogViewMode === 'table' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm') : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
                          title="Data Table View"
                        >
                          <TableIcon size={16} />
                        </button>
                      </div>
                    )}
                    {merchTab === 'catalog' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { 
                        setEditingItem(null); 
                        setMerchSupplierId('');
                        setMerchItems([{name: '', type: 'kit', wholesalePrice: 0, price: 0}]);
                        setShowAddMerch(true); 
                      }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> Add Product
                      </button>
                    )}
                    {merchTab === 'orders' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setOrderJerseyNumber(''); setOrderPlayerId(''); setOrderPlayerSearch(''); setShowAddOrder(true); }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> New Player Order
                      </button>
                    )}
                    {merchTab === 'purchases' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setShowAddPurchase(true); }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> Log Purchase
                      </button>
                    )}
                    {merchTab === 'suppliers' && hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setSupplierItems([]); setShowAddSupplier(true); }} className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20">
                        <Plus size={16} strokeWidth={3} /> Add Supplier
                      </button>
                    )}
                  </div>
                </div>

                {/* Grid Row */}
                {merchTab === 'catalog' && catalogViewMode === 'grid' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-2">
                    {merchandise.map(item => {
                      const totalQty = item.inventory ? (Object.values(item.inventory).reduce((acc: number, colors: any) => acc + (Object.values(colors).reduce((acc2: number, qty: any) => acc2 + Number(qty), 0) as number), 0) as number) : 0;
                      const supplier = suppliers.find(s => s.id === item.supplierId);

                      return (
                        <div key={item.id} className={`group p-4 rounded-xl border transition-all hover:shadow-lg ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} flex flex-col h-full`}>
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1 min-w-0 pr-2">
                              <h3 className="font-black text-xs uppercase tracking-widest truncate">{item.name}</h3>
                              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight truncate leading-none mt-1">
                                {item.type} • {supplier?.firstName || 'Private Brand'}
                              </p>
                            </div>
                            {hasPermission(activeTab, 'edit') && (
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                <button onClick={() => { setEditingItem(item); setMerchSupplierId(item.supplierId || ''); setMerchItems([{name: item.name, type: item.type, wholesalePrice: getEffectiveCost(item), price: item.price}]); setShowAddMerch(true); }} className="p-1 hover:bg-zinc-500/10 rounded text-zinc-400 hover:text-blue-500 transition-all font-bold" title="Edit Catalog Item"><Edit2 size={12} /></button>
                                <button onClick={() => deleteDocHandler('academyMerchandise', item.id)} className="p-1 hover:bg-zinc-500/10 rounded text-zinc-400 hover:text-red-500 transition-all" title="Delete Catalog Item"><Trash2 size={12} /></button>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2 mb-3 mt-auto">
                            <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-zinc-950/50' : 'bg-zinc-50'}`}>
                              <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Retail</p>
                              <p className="text-sm font-black text-emerald-500 leading-none">{item.price} {userData?.currency || 'USD'}</p>
                            </div>
                            <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-zinc-950/50' : 'bg-zinc-50'}`}>
                              <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Cost</p>
                              <p className="text-sm font-black text-zinc-400 leading-none">{getEffectiveCost(item) || '0'} {userData?.currency || 'USD'}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between pt-3 border-t border-zinc-500/20">
                            <div className="flex items-center gap-1.5">
                              <div className={`w-1.5 h-1.5 rounded-full ${totalQty === 0 ? 'bg-red-500' : totalQty < 10 ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                              <span className={`text-[10px] font-black uppercase tracking-widest ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : 'text-zinc-500'}`}>{totalQty} Units</span>
                            </div>
                            <button onClick={() => { setEditingItem(null); setPurchaseMerchId(item.id); setPurchaseSupplierId(item.supplierId || ''); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: getEffectiveCost(item) || 0 }]); setShowAddPurchase(true); }} className="text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-orange-500 flex items-center gap-1 transition-colors"><Plus size={10} strokeWidth={3} /> Stock</button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

              </div>

              {merchTab === 'inventory' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  {/* Critical Stock Banner */}
                  {(() => {
                    const lowStockItems: any[] = [];
                    allMerchandise.forEach(item => {
                      if (item.inventory) {
                        Object.entries(item.inventory).forEach(([size, colors]: [string, any]) => {
                          Object.entries(colors).forEach(([color, qty]: [string, any]) => {
                            if (qty === 0) lowStockItems.push({ name: item.name, size, color, status: 'OUT' });
                            else if (qty < 5) lowStockItems.push({ name: item.name, size, color, status: 'LOW' });
                          });
                        });
                      }
                    });
                    
                    if (lowStockItems.length === 0) return null;
                    
                    return (
                      <div className={`p-4 rounded-[2rem] border-2 bg-gradient-to-r from-red-500/5 to-orange-500/5 ${isDarkMode ? 'border-red-500/20' : 'border-red-100 shadow-sm'} flex flex-col md:flex-row items-center justify-between gap-6`}>
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-3xl bg-red-500 flex items-center justify-center text-white shadow-xl shadow-red-500/30">
                            <AlertCircle size={28} />
                          </div>
                          <div>
                            <h3 className="text-xl font-black tracking-tight leading-none">Restock Required</h3>
                            <p className="text-xs font-bold text-red-500/70 uppercase tracking-widest mt-1">Found {lowStockItems.length} items below critical threshold</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 justify-center md:justify-end">
                           {lowStockItems.slice(0, 3).map((item, idx) => (
                             <div key={idx} className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                               <span className={item.status === 'OUT' ? 'text-red-500' : 'text-orange-500'}>{item.status}</span>
                               <span className="text-zinc-500 truncate max-w-[100px]">{item.name}</span>
                               <span className="text-zinc-400">({item.size})</span>
                             </div>
                           ))}
                           {lowStockItems.length > 3 && (
                             <div className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 text-zinc-400'}`}>
                               +{lowStockItems.length - 3} More
                             </div>
                           )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Summary Dashboard - Compact */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {(() => {
                      let totalStock = 0;
                      let lowStockCount = 0;
                      let outOfStockCount = 0;
                      const lowStockItems: any[] = [];
                      
                      allMerchandise.forEach(item => {
                        if (item.inventory) {
                          Object.entries(item.inventory).forEach(([size, colors]: [string, any]) => {
                            Object.entries(colors).forEach(([color, qty]: [string, any]) => {
                              totalStock += qty;
                              if (qty === 0) {
                                outOfStockCount++;
                                lowStockItems.push({ item: item.name, size, color, qty, status: 'Out of Stock' });
                              } else if (qty < 5) {
                                lowStockCount++;
                                lowStockItems.push({ item: item.name, size, color, qty, status: 'Low Stock' });
                              }
                            });
                          });
                        }
                      });

                      return (
                        <>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                              <Box size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Stock</p>
                              <p className="text-lg font-black leading-none">{totalStock}</p>
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                              <AlertTriangle size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Low</p>
                              <p className="text-lg font-black leading-none">{lowStockCount}</p>
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
                              <Zap size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Out</p>
                              <p className="text-lg font-black leading-none">{outOfStockCount}</p>
                            </div>
                          </div>
                          <div className={`p-3 rounded-xl border flex items-center gap-3 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
                            <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500">
                              <TrendingUp size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Healthy</p>
                              <p className="text-lg font-black leading-none">{totalStock > 0 ? 'Optimal' : '--'}</p>
                            </div>
                          </div>

                          {lowStockItems.length > 0 && (
                            <div className="col-span-full">
                              <div className={`p-1.5 rounded-xl border flex items-center gap-2 overflow-hidden ${isDarkMode ? 'bg-red-500/5 border-red-500/20' : 'bg-red-50 border-red-200'}`}>
                                <div className="px-3 py-1 bg-red-500 text-white rounded-lg flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shrink-0">
                                  <AlertCircle size={14} /> Alerts
                                </div>
                                <div className="flex gap-2 p-1 overflow-x-auto no-scrollbar">
                                  {lowStockItems.slice(0, 10).map((alert, idx) => (
                                    <div key={idx} className={`px-3 py-1.5 rounded-lg border text-[10px] flex gap-3 items-center whitespace-nowrap ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100 shadow-sm'}`}>
                                      <span className="font-black text-zinc-400">{alert.item}</span>
                                      <span className="text-zinc-500 font-bold">{alert.size}/{alert.color}</span>
                                      <span className={`font-black ${alert.qty === 0 ? 'text-red-500' : 'text-orange-500'}`}>
                                        {alert.qty} left
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {/* Detailed Stock Table */}
                  <div className={`rounded-xl border overflow-hidden ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'}`}>
                    <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                      <thead>
                        <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                          <th className="p-3 pl-5">Product Details</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Variation</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Supplier</th>
                          <th className="p-3 text-center">Status</th>
                          <th className="p-3 text-right">Qty</th>
                          <th className="p-3 text-right pr-5">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-500/10">
                        {(() => {
                          const tableData = merchandise.flatMap(item => {
                            const variations: any[] = [];
                            if (item.inventory) {
                              Object.entries(item.inventory).forEach(([size, colors]: [string, any]) => {
                                Object.entries(colors).forEach(([color, qty]: [string, any]) => {
                                  variations.push({ 
                                    id: item.id,
                                    item: item, 
                                    name: item.name,
                                    size, 
                                    color, 
                                    qty,
                                    supplier: suppliers.find(s => s.id === item.supplierId)
                                  });
                                });
                              });
                            }
                            return variations;
                          });

                          if (tableData.length === 0) {
                            return (
                              <tr>
                                <td colSpan={6} className="p-12 text-center">
                                  <div className="flex flex-col items-center gap-2 opacity-30">
                                    <Box size={40} />
                                    <p className="text-xs font-bold uppercase tracking-widest">No inventory records found</p>
                                  </div>
                                </td>
                              </tr>
                            );
                          }

                          return tableData.map((v, idx, arr) => (
                            <tr key={`${idx}-${v.size}-${v.color}`} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                              <td className="p-3 pl-5 font-black uppercase tracking-tight">
                                {(idx === 0 || v.name !== arr[idx-1].name) ? v.name : <span className="opacity-0">"</span>}
                              </td>
                              <td className="p-3">
                                <span className="px-2 py-1 bg-zinc-500/10 rounded font-bold text-zinc-500 uppercase tracking-tighter">
                                  {v.size} / {v.color}
                                </span>
                              </td>
                              <td className="p-3 text-zinc-400 font-bold uppercase text-[10px]">
                                {v.supplier?.firstName || '—'}
                              </td>
                              <td className="p-3 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <div className={`w-1.5 h-1.5 rounded-full ${
                                    v.qty === 0 ? 'bg-red-500' :
                                    v.qty < 5 ? 'bg-orange-500' :
                                    'bg-emerald-500'
                                  }`} />
                                  <span className={`font-black uppercase tracking-widest text-[9px] ${
                                    v.qty === 0 ? 'text-red-500' :
                                    v.qty < 5 ? 'text-orange-500' :
                                    'text-emerald-500'
                                  }`}>
                                    {v.qty === 0 ? 'Out' : v.qty < 5 ? 'Low' : 'Health'}
                                  </span>
                                </div>
                              </td>
                              <td className={`p-3 text-right font-mono font-black ${v.qty === 0 ? 'text-red-500' : v.qty < 5 ? 'text-orange-500' : 'text-zinc-600 dark:text-zinc-300'}`}>
                                {v.qty}
                              </td>
                              <td className="p-3 text-right pr-5">
                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => { 
                                      setEditingItem(v.item); 
                                      setShowAddMerch(true); 
                                    }}
                                    className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all"
                                    title="Edit Product"
                                  >
                                    <Settings2 size={14} />
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setEditingItem(null);
                                      setPurchaseMerchId(v.id);
                                      setPurchaseSupplierId(v.item.supplierId || '');
                                      setPurchaseItems([{ size: v.size, color: v.color, quantity: 1, cost: getEffectiveCost(v.item) || 0 }]);
                                      setShowAddPurchase(true);
                                    }}
                                    className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-green-500 transition-all"
                                    title="Add Stock"
                                  >
                                    <PlusCircle size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {merchTab === 'catalog' && catalogViewMode === 'list' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2">
                  {merchandise.map(item => {
                    const totalQty = item.inventory ? (Object.values(item.inventory).reduce((acc: number, colors: any) => acc + (Object.values(colors).reduce((acc2: number, qty: any) => acc2 + Number(qty), 0) as number), 0) as number) : 0;
                    const supplier = suppliers.find(s => s.id === item.supplierId);

                    return (
                      <div key={item.id} className={`group p-3 rounded-xl border flex items-center gap-4 transition-all hover:shadow-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-500/5' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
                        <div className="flex-1 min-w-0 pr-4">
                          <h3 className="font-black text-xs uppercase tracking-widest truncate">{item.name}</h3>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight truncate leading-none mt-1">
                            {item.type} • {supplier?.firstName || 'Private Brand'}
                          </p>
                        </div>
                        <div className="hidden sm:flex items-center gap-4 px-4 border-x border-zinc-500/20">
                          <div className="text-right">
                            <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Retail</p>
                            <p className="text-xs font-black text-emerald-500 leading-none">{item.price} {userData?.currency || 'USD'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Cost</p>
                            <p className="text-xs font-black text-zinc-400 leading-none">{getEffectiveCost(item) || '0'} {userData?.currency || 'USD'}</p>
                          </div>
                        </div>
                        <div className="w-20 sm:w-24 shrink-0 flex items-center justify-end sm:justify-start gap-1.5">
                          <div className={`w-1.5 h-1.5 rounded-full ${totalQty === 0 ? 'bg-red-500' : totalQty < 10 ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                          <span className={`text-[10px] font-black uppercase tracking-widest ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : 'text-zinc-500'}`}>{totalQty} <span className="hidden sm:inline">Units</span></span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => { setEditingItem(null); setPurchaseMerchId(item.id); setPurchaseSupplierId(item.supplierId || ''); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: getEffectiveCost(item) || 0 }]); setShowAddPurchase(true); }} className="p-1.5 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg text-orange-500 transition-all font-bold" title="Add Stock"><Plus size={14} /></button>
                          {hasPermission(activeTab, 'edit') && (
                            <>
                              <button onClick={() => { setEditingItem(item); setMerchSupplierId(item.supplierId || ''); setMerchItems([{name: item.name, type: item.type, wholesalePrice: getEffectiveCost(item), price: item.price}]); setShowAddMerch(true); }} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all font-bold opacity-0 group-hover:opacity-100" title="Edit Item"><Edit2 size={14} /></button>
                              <button onClick={() => deleteDocHandler('academyMerchandise', item.id)} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100" title="Delete Item"><Trash2 size={14} /></button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {merchTab === 'catalog' && catalogViewMode === 'table' && (
                <div className={`rounded-xl border overflow-hidden animate-in fade-in slide-in-from-bottom-2 ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'}`}>
                  <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                    <thead>
                      <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                        <th className="p-3 pl-5">Item Name</th>
                        <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Supplier</th>
                        <th className="p-3 text-right">Retail</th>
                        <th className="p-3 text-right">Cost</th>
                        <th className="p-3 text-center">Stock</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-right pr-5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-500/10">
                      {merchandise.map(item => {
                        const totalQty = item.inventory ? (Object.values(item.inventory).reduce((acc: number, colors: any) => acc + (Object.values(colors).reduce((acc2: number, qty: any) => acc2 + Number(qty), 0) as number), 0) as number) : 0;
                        const supplier = suppliers.find(s => s.id === item.supplierId);

                        return (
                          <tr key={item.id} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                            <td className="p-3 pl-5">
                              <div className="flex flex-col gap-0.5">
                                <span className="font-black uppercase tracking-tight text-sm">{item.name}</span>
                                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{item.type}</span>
                              </div>
                            </td>
                            <td className="p-3">
                              <span className="text-zinc-500 font-medium">{supplier?.firstName || 'Private Brand'}</span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="font-black text-emerald-500">{item.price} {userData?.currency || 'USD'}</span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="font-bold text-zinc-400">{getEffectiveCost(item) || '0'} {userData?.currency || 'USD'}</span>
                            </td>
                            <td className="p-3 text-center">
                              <span className={`font-mono font-black ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : isDarkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
                                {totalQty}
                              </span>
                            </td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${totalQty === 0 ? 'bg-red-500' : totalQty < 10 ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                                <span className={`font-black uppercase tracking-widest text-[9px] ${totalQty === 0 ? 'text-red-500' : totalQty < 10 ? 'text-orange-500' : 'text-zinc-500'}`}>
                                  {totalQty === 0 ? 'Out' : totalQty < 10 ? 'Low' : 'OK'}
                                </span>
                              </div>
                            </td>
                            <td className="p-3 text-right pr-5">
                              <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingItem(null); setPurchaseMerchId(item.id); setPurchaseSupplierId(item.supplierId || ''); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: getEffectiveCost(item) || 0 }]); setShowAddPurchase(true); }} className="p-1.5 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg text-orange-500 transition-all font-bold mr-1" title="Add Stock"><Plus size={14} /></button>
                                {hasPermission(activeTab, 'edit') && (
                                  <>
                                    <button onClick={() => { setEditingItem(item); setMerchSupplierId(item.supplierId || ''); setMerchItems([{name: item.name, type: item.type, wholesalePrice: getEffectiveCost(item), price: item.price}]); setShowAddMerch(true); }} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all" title="Edit Catalog Item"><Edit2 size={14} /></button>
                                    <button onClick={() => deleteDocHandler('academyMerchandise', item.id)} className="p-1.5 hover:bg-zinc-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all" title="Delete Catalog Item"><Trash2 size={14} /></button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {merchTab === 'suppliers' && (
                <div className={`rounded-xl border overflow-hidden ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'} animate-in fade-in slide-in-from-bottom-2`}>
                  <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                    <thead>
                      <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                        <th className="p-3 pl-5">Supplier Name</th>
                        <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Location & Contact</th>
                        <th className="p-3 text-center">Active Products</th>
                        <th className="p-3 text-right pr-5">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-500/10">
                      {suppliers.map(supplier => (
                        <tr key={supplier.id} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                          <td className="p-3 pl-5 font-black uppercase tracking-tight text-sm">
                            {supplier.firstName} {supplier.lastName}
                          </td>
                          <td className="p-3">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-zinc-500 uppercase text-[10px]">{supplier.address || 'No Address'}</span>
                              <span className="text-zinc-400 italic font-medium">{supplier.phone}</span>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            <span className="px-2 py-1 bg-zinc-500/10 rounded font-black text-[10px] uppercase tracking-widest">
                              {merchandise.filter(m => m.supplierId === supplier.id).length} Items
                            </span>
                          </td>
                          <td className="p-3 text-right pr-5">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => { setEditingItem(supplier); setSupplierItems(supplier.itemTypes || []); setShowAddSupplier(true); }} className="p-1.5 hover:bg-blue-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all font-bold"><Edit2 size={12} /></button>
                              <button onClick={() => deleteDocHandler('academySuppliers', supplier.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all"><Trash2 size={12} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {merchTab === 'orders' && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-xl border flex flex-wrap items-center gap-4 ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                      <input 
                        value={merchOrderSearch}
                        onChange={e => setMerchOrderSearch(e.target.value)}
                        placeholder="Search player, item, size..." 
                        className={`w-full pl-10 pr-4 py-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                      />
                    </div>
                    <select 
                      value={merchOrderStatusFilter}
                      onChange={e => setMerchOrderStatusFilter(e.target.value)}
                      className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="all">Status: All</option>
                      <option value="pending">Unpaid</option>
                      <option value="paid">Paid</option>
                      <option value="partially paid">Partially Paid</option>
                      <option value="ordered">Ordered</option>
                      <option value="received">Received / Delivered</option>
                      <option value="not_received">Not Received</option>
                    </select>
                    <select 
                      value={merchOrderDeliveryFilter}
                      onChange={e => setMerchOrderDeliveryFilter(e.target.value)}
                      className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="all">Delivery: All</option>
                      <option value="delivered">Delivered</option>
                      <option value="not_delivered">Not Delivered</option>
                    </select>
                    <div className="flex items-center gap-2">
                       <span className="text-xs font-bold text-zinc-500 uppercase">From</span>
                       <input type="date" value={merchOrderDateStart} onChange={e => setMerchOrderDateStart(e.target.value)} className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                       <span className="text-xs font-bold text-zinc-500 uppercase">To</span>
                       <input type="date" value={merchOrderDateEnd} onChange={e => setMerchOrderDateEnd(e.target.value)} className={`p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                    </div>
                  </div>

                  <div className={`rounded-xl border overflow-hidden ${isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-200 bg-white shadow-sm'} animate-in fade-in slide-in-from-bottom-2`}>
                    <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
                      <thead>
                        <tr className={`text-[10px] font-black uppercase tracking-widest border-b ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-zinc-50/50 border-zinc-200 text-zinc-400'}`}>
                          <th className="p-3 pl-5">Player</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Order Details</th>
                          <th className="p-3 font-semibold text-zinc-500 uppercase text-xs tracking-wider bg-inherit">Total Amount</th>
                          <th className="p-3 text-center">Status</th>
                          <th className="p-3 text-center">Delivery</th>
                          <th className="p-3 text-right pr-5">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-500/10">
                        {filteredMerchOrders.map(order => {
                          const player = allPlayers.find(p => p.id === order.playerId);
                          const orderItemsList = (order.items && Array.isArray(order.items)) ? order.items : [{
                            merchandiseId: order.merchandiseId,
                            size: order.size,
                            color: order.color,
                            quantity: order.quantity,
                            cost: order.price,
                            isPrinting: order.printing,
                            printingCost: order.printingFees,
                            printingDetails: order.printingDetails,
                            jerseyNumber: order.jerseyNumber
                          }];
                          return (
                            <tr key={order.id} className={`group text-xs transition-colors ${isDarkMode ? 'hover:bg-zinc-500/5' : 'hover:bg-zinc-50'}`}>
                              <td className="p-3 pl-5">
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-black uppercase tracking-tight text-sm">{player ? `${player.firstName} ${player.lastName}` : 'Unknown Player'}</span>
                                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-none">{player?.branchId && branches.find((b:any) => b.id === player.branchId)?.name || 'General'}</span>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-col gap-1.5">
                                  {orderItemsList.map((item: any, idx: number) => {
                                    const merchItem = merchandise.find(m => m.id === item.merchandiseId);
                                    return (
                                      <div key={idx} className="flex flex-col gap-0.5 border-l-2 border-zinc-200 dark:border-zinc-800 pl-2">
                                        <span className="font-bold text-zinc-400 uppercase text-[9px] tracking-widest">{merchItem?.name || 'Deleted Item'}</span>
                                        <span className="text-zinc-500 font-medium italic">Size: {item.size} • Color: {item.color} • Qty: {item.quantity}</span>
                                        {(item.isPrinting || item.printing) && <span className="text-[9px] text-orange-500 font-bold uppercase tracking-widest leading-none">Print: {item.printingDetails} {item.jerseyNumber ? `(#${item.jerseyNumber})` : ''}</span>}
                                      </div>
                                    );
                                  })}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-black font-mono text-emerald-500">{order.totalAmount || 0} {userData?.currency || 'USD'}</span>
                                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">Paid: ${order.amountPaid || 0}</span>
                                </div>
                              </td>
                              <td className="p-3 text-center">
                                <div className="flex flex-col gap-1.5 items-center">
                                  <button 
                                    onClick={() => {
                                      const newStatus = order.status === 'paid' ? 'pending' : 'paid';
                                      const newAmountPaid = newStatus === 'paid' ? (order.totalAmount || 0) : 0;
                                      updateDoc(doc(db, 'academyMerchandiseOrders', order.id), { 
                                        status: newStatus,
                                        amountPaid: newAmountPaid
                                      });
                                    }}
                                    className={`w-28 px-2 py-1 rounded font-black text-[9px] uppercase tracking-widest transition-colors ${
                                      order.status === 'paid' ? 'bg-emerald-500/10 text-emerald-500' :
                                      order.status === 'partially paid' ? 'bg-orange-500/10 text-orange-500' :
                                      'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                                    }`}
                                  >
                                    {order.status === 'pending' ? 'UNPAID' : order.status}
                                  </button>
                                  <button 
                                    onClick={() => updateDoc(doc(db, 'academyMerchandiseOrders', order.id), { delivered: !order.delivered })}
                                    className={`w-28 px-2 py-1 rounded font-black text-[9px] uppercase tracking-widest transition-colors ${
                                      order.delivered ? 'bg-blue-500/10 text-blue-500' : 'bg-zinc-500/10 text-zinc-500 hover:bg-zinc-500/20'
                                    }`}
                                  >
                                    {order.delivered ? 'RECEIVED' : 'MARK RECEIVED'}
                                  </button>
                                </div>
                              </td>
                              <td className="p-3 text-center">
                                <button 
                                  onClick={() => updateDoc(doc(db, 'academyMerchandiseOrders', order.id), { delivered: !order.delivered })}
                                  className={`px-2 py-1 rounded font-black text-[9px] uppercase tracking-widest transition-colors ${
                                    order.delivered ? 'bg-blue-500/10 text-blue-500' : 'bg-zinc-500/10 text-zinc-500 hover:bg-zinc-500/20'
                                  }`}
                                >
                                  {order.delivered ? 'Delivered' : 'Pending'}
                                </button>
                              </td>
                              <td className="p-3 text-right pr-5">
                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {features['invoices'] && (
                                    <button 
                                      onClick={() => {
                                        setPrefilledInvoice({
                                          type: 'merchandise',
                                          recipientName: player ? `${player.firstName} ${player.lastName}` : '',
                                          amount: order.totalAmount || 0,
                                          date: order.date || new Date().toISOString().split('T')[0],
                                          notes: `Merchandise Order`,
                                          status: order.status === 'paid' ? 'paid' : 'draft',
                                          documentType: 'receipt',
                                          relatedDoc: { id: order.id, collection: 'academyMerchandiseOrders' }
                                        });
                                        setFinanceTab('invoices');
                                        setActiveTab('accounting');
                                      }}
                                      title="Generate Invoice/Receipt"
                                      className="p-1.5 hover:bg-emerald-500/10 rounded-lg text-emerald-500 transition-all font-bold"
                                    >
                                      <FileText size={12} />
                                    </button>
                                  )}
                                  <button onClick={() => handleEditOrder(order)} className="p-1.5 hover:bg-blue-500/10 rounded-lg text-zinc-400 hover:text-blue-500 transition-all font-bold">
                                    <Edit2 size={12} />
                                  </button>
                                  <button onClick={() => deleteDocHandler('academyMerchandiseOrders', order.id)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-zinc-400 hover:text-red-500 transition-all">
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                  </table>
                </div>
              </div>
            )}

            {merchTab === 'purchases' && (
                <div>
                  <div className="space-y-4">
                    {merchPurchases.map(purchase => {
                      const supplier = suppliers.find(s => s.id === purchase.supplierId);
                      const item = merchandise.find(m => m.id === purchase.merchandiseId);
                      return (
                        <div key={purchase.id} className={`p-4 rounded-xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-500/5' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}>
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-bold">{item ? item.name : 'Unknown Item'}</h3>
                              <p className="text-sm text-zinc-500">Supplier: {supplier ? `${supplier.firstName} ${supplier.lastName}` : 'Unknown'}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2 text-right">
                              <p className="font-bold text-green-500">{purchase.totalCost?.toFixed(2) || 0} {userData?.currency || 'USD'}</p>
                              <p className="text-xs text-zinc-500">{new Date(purchase.date).toLocaleDateString()}</p>
                              {hasPermission(activeTab, 'edit') && (
                                <div className="flex gap-1 mt-2">
                                  <button onClick={() => {
                                    setEditingItem(purchase);
                                    setPurchaseSupplierId(purchase.supplierId || '');
                                    setPurchaseMerchId(purchase.merchandiseId || '');
                                    setPurchaseItems(purchase.items || [{ size: '', color: '', quantity: 1, cost: 0 }]);
                                    setShowAddPurchase(true);
                                    setPurchaseAmountPaid(purchase.amountPaid || 0);
                                  }} className="p-1 text-blue-500 hover:bg-blue-500/10 rounded transition-colors"><Edit2 size={14} /></button>
                                  <button onClick={() => deleteDocHandler('academyMerchandisePurchases', purchase.id)} className="p-1 text-red-500 hover:bg-red-500/10 rounded transition-colors"><Trash2 size={14} /></button>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="mt-4 pt-4 border-t border-zinc-500/20">
                            <h4 className="text-sm font-bold mb-2">Items Received</h4>
                            <div className="space-y-2">
                              {purchase.items?.map((pi: any, idx: number) => (
                                <div key={idx} className="flex justify-between text-sm">
                                  <span>{pi.size} - {pi.color}</span>
                                  <span className="font-medium">Qty: {pi.quantity} (@ ${pi.cost}/ea)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
              <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                <ShoppingBag size={48} className="mx-auto mb-4 text-zinc-400" />
                <h3 className="text-xl font-bold mb-2">Feature not included in your plan</h3>
                <p className="text-zinc-500 max-w-xs mx-auto">Please contact your system administrator to enable the Merchandise module.</p>
              </div>
            </div>
          )
        )}

          {activeTab === 'staff' && (
            <div className="flex flex-col gap-4 mb-6 mt-2">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Staff Management</h2>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Administration & Personnel</p>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                  {/* Left: Search */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search staff..." 
                      value={staffSearch}
                      onChange={(e) => setStaffSearch(e.target.value)}
                      className={`w-full h-9 pl-10 pr-4 rounded-lg text-sm border shadow-sm transition-all focus:ring-2 outline-none focus:ring-opacity-20 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 focus:border-orange-500'}`}
                    />
                  </div>
                  
                  {/* Right: Actions */}
                  <div className="flex items-center gap-2">
                    {hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setShowAddStaff(true); }} className={`h-9 px-4 rounded-lg flex items-center gap-2 font-bold text-xs transition-all shadow-sm whitespace-nowrap text-white ${colorMap?.[activeButtonColor] || "bg-orange-500 hover:bg-orange-600"}`}>
                        <Plus size={16} strokeWidth={3} /> Add Staff
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {staff.map(s => (
                  <div key={s.id} className={`p-5 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} shadow-sm`}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{s.firstName} {s.lastName}</h3>
                        <p className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'} capitalize`}>
                          {(s.roles && s.roles.length > 0) ? s.roles.map((r: string) => r.replace('_', ' ')).join(', ') : (s.role ? s.role.replace('_', ' ') : 'Staff')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {hasPermission(activeTab, 'edit') && (
                          <button onClick={() => { setEditingItem(s); setShowAddStaff(true); }} className="p-1.5 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors">
                            <Edit2 size={16} />
                          </button>
                        )}
                        {hasPermission(activeTab, 'delete') && (
                          <button onClick={() => deleteDocHandler('staff', s.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 size={16} /></button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p><span className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}>Phone:</span> {s.phone}</p>
                      <p><span className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}>Email:</span> {s.email}</p>
                      <p className="text-sm font-medium mb-1 drop-shadow-sm flex flex-wrap gap-x-2">
                        {(s.branchIds && s.branchIds.length > 0) ? 
                          s.branchIds.map((id: string) => <span key={id} className="bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-sm mb-1">{allBranches.find(b => b.id === id)?.name || 'Unknown Branch'}</span>) : 
                          (s.branchId ? 
                            <span className="bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-sm mb-1">{allBranches.find(b => b.id === s.branchId)?.name || 'Unknown Branch'}</span> : 
                            <span className="bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-sm mb-1">All Branches / Main Office</span>
                          )
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'technical' && (
            <div className="flex flex-col gap-4 mb-6 mt-2">
              {technicalView === 'menu' && (
                <>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4">
                    <div>
                      <h2 className="text-2xl font-black tracking-tight">Technical Hub</h2>
                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Resources & Tooling</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <button onClick={() => setTechnicalView('age_categories')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                        <Users size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Age Categories</h3>
                      <p className="text-sm text-zinc-500">Define U14, U16 etc based on birth years.</p>
                    </button>
                  {hasPermission('tech_shared_folder', 'view') && (
                    <button onClick={() => setTechnicalView('shared_folder')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                        <FolderOpen size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Shared Folder</h3>
                      <p className="text-sm text-zinc-500">Manage documents, images, and videos in a nested folder structure.</p>
                    </button>
                  )}
                  
                  {hasPermission('tech_practical_file', 'view') && (
                    <button onClick={() => setTechnicalView('practical_file')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center mb-4">
                        <FileText size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Practical File</h3>
                      <p className="text-sm text-zinc-500">Create forms, tests, and organize practical resources.</p>
                    </button>
                  )}

                  {hasPermission('tech_online_meeting', 'view') && (
                    <button onClick={() => setTechnicalView('online_meeting')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4">
                        <Video size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Online Meeting</h3>
                      <p className="text-sm text-zinc-500">Set up and share Google Meet links quickly.</p>
                    </button>
                  )}

                  {hasPermission('tech_seminar_setup', 'view') && (
                    <button onClick={() => setTechnicalView('seminar_setup')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                        <Presentation size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Seminar Setup</h3>
                      <p className="text-sm text-zinc-500">Schedule seminars and generate presence confirmation links.</p>
                    </button>
                  )}

                  {hasPermission('tech_practice_plans', 'view') && (
                    <button 
                      onClick={() => features.practicePlans ? setTechnicalView('practice_plans') : null} 
                      className={`p-4 rounded-xl shadow-sm border text-left transition-all relative ${!features.practicePlans ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'} ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} ${features.practicePlans ? 'hover:border-orange-500' : ''}`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4">
                        <ClipboardList size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Practice Plans</h3>
                      <p className="text-sm text-zinc-500">Review, approve, and manage coach practice plans.</p>
                      {!features.practicePlans && (
                        <div className="absolute top-4 right-4 text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded-full font-bold uppercase tracking-wider">
                          Disabled
                        </div>
                      )}
                    </button>
                  )}

                  {hasPermission('tech_game_approval', 'view') && (
                    <button onClick={() => setTechnicalView('game_approval')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center mb-4">
                        <CheckCircle size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Game Approval</h3>
                      <p className="text-sm text-zinc-500">Review and approve or reject newly created games.</p>
                    </button>
                  )}

                  {hasPermission('tech_completed_games', 'view') && (
                    <button onClick={() => setTechnicalView('completed_games')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                        <Trophy size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Completed Games</h3>
                      <p className="text-sm text-zinc-500">Browse and search through finished game reports and scores.</p>
                    </button>
                  )}
                  
                  {['bam_super_admin', 'bam_support', 'Admin'].includes(userData?.role || '') && (
                    <button onClick={() => setTechnicalView('data_export')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                        <Package size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Export Academy Data</h3>
                      <p className="text-sm text-zinc-500">Select formats and specific sections to export your academy records.</p>
                    </button>
                  )}
                </div>
                </>
              )}

              {technicalView !== 'menu' && (
                <div>
                  <button onClick={() => setTechnicalView('menu')} className="mb-6 flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 font-bold uppercase tracking-widest">
                    <ArrowLeft size={16} /> Back to Technical Menu
                  </button>
                  
                  {technicalView === 'age_categories' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading age categories...</div>}>
                      <AgeCategories 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor} 
                      />
                    </Suspense>
                  )}
                  
                  {technicalView === 'shared_folder' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading shared folder module...</div>}>
                      <SharedFolder 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor} 
                        onDelete={(id: string) => deleteDocHandler('technicalFiles', id)}
                        onBroadcast={(msg: string) => generateWhatsAppBroadcast('New Technical Resource', msg)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'practical_file' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading practical file module...</div>}>
                      <PracticalFile 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor} 
                        sport={sport}
                        onDelete={(id: string) => deleteDocHandler('technicalFiles', id)}
                        onBroadcast={(msg: string) => generateWhatsAppBroadcast('Practical File Shared', msg)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'online_meeting' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading online meeting module...</div>}>
                      <OnlineMeeting 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor}
                        meetings={academyMeetings}
                        onAdd={() => setShowAddMeeting(true)}
                        onEdit={(m: any) => { setEditingItem(m); setShowAddMeeting(true); }}
                        onDelete={(id: string) => deleteDocHandler('academyMeetings', id)}
                        onBroadcast={(msg: string, link: string) => generateWhatsAppBroadcast('Meeting Link Shared', msg, link)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'seminar_setup' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading seminar setup module...</div>}>
                      <SeminarSetup 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor}
                        seminars={academySeminars}
                        coaches={activeCoaches}
                        onAdd={() => { setSelectedSeminarCoachIds([]); setShowAddSeminar(true); }}
                        onEdit={(s: any) => { setEditingItem(s); setSelectedSeminarCoachIds(s.coachIds || []); setShowAddSeminar(true); }}
                        onDelete={(id: string) => deleteDocHandler('academySeminars', id)}
                        onBroadcast={(msg: string, link: string) => generateWhatsAppBroadcast('New Seminar Scheduled', msg, link)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'game_approval' && (
                    <div className="space-y-8">
                      <div className="space-y-6">
                        <h2 className="text-2xl font-bold mb-4">Pending Tech Approval</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {academyGames.filter(g => g.status === 'pending').length === 0 ? (
                            <div className={`col-span-full p-12 text-center rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                              <p className="text-zinc-500">No games pending technical approval.</p>
                            </div>
                          ) : (
                            academyGames.filter(g => g.status === 'pending').map(game => {
                              const team = allTeams.find(t => t.id === game.teamId);
                              const creator = staff.find(s => s.uid === game.uid) || coaches.find(c => c.uid === game.uid);
                              return (
                                <div key={game.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                                  <div className="flex justify-between items-start mb-4">
                                    <div>
                                      <h3 className="text-lg font-bold">{team?.name || 'Unknown Team'} vs {game.opponentTeam}</h3>
                                      <p className="text-sm text-zinc-500">{game.gameType} - {game.date} at {game.time}</p>
                                      <p className="text-sm text-zinc-500">{game.location}</p>
                                      {creator && (
                                        <p className="text-xs font-medium text-blue-500 mt-2 flex items-center gap-1">
                                          <User size={12} /> Requested by: {creator.firstName} {creator.lastName}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => handleApproveGame(game.id)}
                                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                      <Check size={16} /> Approve
                                    </button>
                                    <button 
                                      onClick={() => handleRejectGame(game.id)}
                                      className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                      <X size={16} /> Reject
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h2 className="text-2xl font-bold mb-4">Pending Parents Approval</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {academyGames.filter(g => g.status === 'approved' && !g.parentsApproved).length === 0 ? (
                            <div className={`col-span-full p-12 text-center rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                              <p className="text-zinc-500">No games pending parents approval.</p>
                            </div>
                          ) : (
                            academyGames.filter(g => g.status === 'approved' && !g.parentsApproved).map(game => {
                              const team = allTeams.find(t => t.id === game.teamId);
                              return (
                                <div key={game.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                                  <div className="flex justify-between items-start mb-4">
                                    <div>
                                      <h3 className="text-lg font-bold">{team?.name || 'Unknown Team'} vs {game.opponentTeam}</h3>
                                      <p className="text-sm text-zinc-500">{game.gameType} - {game.date} at {game.time}</p>
                                      <p className="text-sm text-zinc-500 text-orange-500 mt-1">Status: Waiting on parents confirmation.</p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={async () => {
                                        try {
                                          await updateDoc(doc(db, 'academyGames', game.id), { parentsApproved: true });
                                          toast.success('Approved for parents!');
                                        } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
                                      }}
                                      className="w-full bg-orange-100 hover:bg-orange-200 text-orange-700 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                      <Check size={16} /> Confirm Parents Approved
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {technicalView === 'completed_games' && (
                    <div className="space-y-6">
                      <div className="flex flex-col gap-4 mb-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <h2 className="text-2xl font-bold">Completed Games</h2>
                          <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative">
                              <input 
                                type="text" 
                                placeholder="Search opponent or location..."
                                value={completedGamesSearch}
                                onChange={(e) => setCompletedGamesSearch(e.target.value)}
                                className={`pl-4 pr-4 py-2 rounded-xl border w-full md:w-64 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                              />
                            </div>
                            <select 
                              value={completedGamesTeamFilter}
                              onChange={(e) => setCompletedGamesTeamFilter(e.target.value)}
                              className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                            >
                              <option value="all">All Teams</option>
                              {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                              ))}
                            </select>
                            <select 
                              value={completedGamesCoachFilter}
                              onChange={(e) => setCompletedGamesCoachFilter(e.target.value)}
                              className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                            >
                              <option value="all">All Coaches</option>
                              {coaches.map(coach => (
                                <option key={coach.id} value={coach.id}>{coach.firstName} {coach.lastName}</option>
                              ))}
                            </select>
                            <select 
                              value={completedGamesOpponentFilter}
                              onChange={(e) => setCompletedGamesOpponentFilter(e.target.value)}
                              className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                            >
                              <option value="all">All Opponents</option>
                              {sortedOpponents.map(opponent => (
                                <option key={opponent} value={opponent}>{opponent}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4 items-end bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-black opacity-50">From Date</label>
                            <input type="date" value={completedGamesStartDate} onChange={(e) => setCompletedGamesStartDate(e.target.value)} className={`block p-2 rounded-lg border text-xs ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-black opacity-50">To Date</label>
                            <input type="date" value={completedGamesEndDate} onChange={(e) => setCompletedGamesEndDate(e.target.value)} className={`block p-2 rounded-lg border text-xs ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                          </div>
                          <button 
                            onClick={() => { setCompletedGamesStartDate(''); setCompletedGamesEndDate(''); setCompletedGamesSearch(''); setCompletedGamesTeamFilter('all'); setCompletedGamesCoachFilter('all'); setCompletedGamesOpponentFilter('all'); }}
                            className="px-3 py-2 text-xs font-bold text-zinc-500 hover:text-red-500 transition-colors"
                          >
                            Clear Filters
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-6">
                        {(() => {
                          const filtered = (academyGames || [])
                            .filter(g => g.status === 'completed')
                            .filter(g => {
                              const teamMatch = !completedGamesTeamFilter || completedGamesTeamFilter === 'all' || g.teamId === completedGamesTeamFilter;
                              const coachMatch = !completedGamesCoachFilter || completedGamesCoachFilter === 'all' || g.coachAttendance?.some((a: any) => a.coachId === completedGamesCoachFilter);
                              const opponentMatch = !completedGamesOpponentFilter || completedGamesOpponentFilter === 'all' || g.opponentTeam === completedGamesOpponentFilter;
                              const searchMatch = !completedGamesSearch || (g.opponentTeam?.toLowerCase().includes(completedGamesSearch.toLowerCase()) || 
                                               g.location?.toLowerCase().includes(completedGamesSearch.toLowerCase()));
                              
                              let dateMatch = true;
                              if (g.date) {
                                const startMatch = !completedGamesStartDate || g.date >= completedGamesStartDate;
                                const endMatch = !completedGamesEndDate || g.date <= completedGamesEndDate;
                                dateMatch = startMatch && endMatch;
                              }
                              
                              return teamMatch && coachMatch && opponentMatch && searchMatch && dateMatch;
                            })
                            .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

                          if (filtered.length === 0) {
                            return (
                              <div className={`p-12 text-center rounded-2xl border-2 border-dashed ${isDarkMode ? 'border-zinc-800 bg-zinc-900/20' : 'border-zinc-100 bg-zinc-50/50'}`}>
                                <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4 text-zinc-400">
                                  <Trophy size={32} />
                                </div>
                                <h3 className="text-lg font-bold mb-1">No Completed Games</h3>
                                <p className="text-sm text-zinc-500">No games match your current filter criteria.</p>
                              </div>
                            );
                          }

                          return filtered.map(game => {
                            const team = allTeams.find(t => t.id === game.teamId);
                            return (
                              <div key={game.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                      <span className="px-2 py-1 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-500">
                                        {game.gameType}
                                      </span>
                                      <span className="text-sm text-zinc-500">{game.date}</span>
                                    </div>
                                    <h3 className="text-xl font-bold mb-1">
                                      {team?.name || 'Unknown Team'} <span className="text-zinc-400 font-normal mx-2">vs</span> {game.opponentTeam}
                                    </h3>
                                    <p className="text-sm text-zinc-500 mb-4">{game.location}</p>
                                    
                                    {game.report && (
                                      <div className={`p-4 rounded-xl text-sm ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-50 text-zinc-600'}`}>
                                        <p className="font-bold mb-2 text-xs uppercase tracking-wider opacity-50">Game Report</p>
                                        {game.report}
                                      </div>
                                    )}
                                  </div>
                                  
                                  <div className="flex flex-col items-center justify-center px-8 border-l border-zinc-800/10 dark:border-zinc-800">
                                    <p className="text-xs uppercase font-bold text-zinc-500 mb-2">Final Score</p>
                                    <div className="flex items-center gap-4">
                                      <div className="text-center">
                                        <p className="text-3xl font-black">{game.score?.our || 0}</p>
                                        <p className="text-[10px] uppercase text-zinc-500">Our Team</p>
                                      </div>
                                      <div className="text-xl font-bold text-zinc-300">-</div>
                                      <div className="text-center">
                                        <p className="text-3xl font-black">{game.score?.opponent || 0}</p>
                                        <p className="text-[10px] uppercase text-zinc-500">Opponent</p>
                                      </div>
                                    </div>
                                    <div className={`mt-4 px-3 py-1 rounded-full text-xs font-bold ${
                                      (game.score?.our || 0) > (game.score?.opponent || 0) 
                                        ? 'bg-green-500/10 text-green-500' 
                                        : (game.score?.our || 0) < (game.score?.opponent || 0)
                                          ? 'bg-red-500/10 text-red-500'
                                          : 'bg-zinc-500/10 text-zinc-500'
                                    }`}>
                                      {(game.score?.our || 0) > (game.score?.opponent || 0) ? 'WIN' : (game.score?.our || 0) < (game.score?.opponent || 0) ? 'LOSS' : 'DRAW'}
                                    </div>
                                    <div className="flex gap-2 mt-4">
                                         <button 
                                           onClick={() => {
                                             setEditingItem(game);
                                             setGameType(game.gameType || 'friendly');
                                             setShowAddGame(true);
                                           }} 
                                           className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                                         >
                                           <Edit2 size={16} />
                                         </button>
                                         <button 
                                           onClick={() => deleteDocHandler('academyGames', game.id)} 
                                           className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                         >
                                           <Trash2 size={16} />
                                         </button>
                                         <button 
                                           onClick={() => handleSendGameNotification(game)}
                                           className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
                                         >
                                           <Share2 size={16} />
                                         </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        })()}
                      </div>
                    </div>
                  )}
                  {technicalView === 'practice_plans' && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => setTechnicalView('menu')} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}>
                          <ArrowLeft size={20} />
                        </button>
                        <div>
                          <h2 className="text-2xl font-black tracking-tight">Practice Plans Review</h2>
                          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Workflow Oversight</p>
                        </div>
                      </div>
                      <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading practice plans review module...</div>}>
                        <PracticePlansReview isDarkMode={isDarkMode} />
                      </Suspense>
                    </div>
                  )}

                  {technicalView === 'data_export' && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => setTechnicalView('menu')} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}>
                          <ArrowLeft size={20} />
                        </button>
                        <div>
                          <h2 className="text-2xl font-black tracking-tight">Data Export</h2>
                          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Choose sections and download formats</p>
                        </div>
                      </div>
                      <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                          {[{ id: 'players', title: 'Players', icon: <Users size={16}/>, data: allPlayers },
                           { id: 'teams', title: 'Teams', icon: <Shield size={16}/>, data: allTeams },
                           { id: 'coaches', title: 'Coaches', icon: <User size={16}/>, data: allCoaches },
                           { id: 'accounting', title: 'Accounting', icon: <DollarSign size={16}/>, data: allPayments },
                           { id: 'branches', title: 'Branches', icon: <MapPin size={16}/>, data: allBranches },
                           { id: 'classes', title: 'Sessions', icon: <Activity size={16}/>, data: classes }].map(section => (
                            <div key={section.id} className={`p-4 rounded-xl border flex flex-col gap-4 ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-zinc-50'}`}>
                               <div className="flex items-center gap-3">
                                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-zinc-800 text-orange-500' : 'bg-orange-100 text-orange-600'}`}>
                                   {section.icon}
                                 </div>
                                 <div className="flex-1">
                                   <p className="font-bold">{section.title}</p>
                                   <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">{section.data.length} records</p>
                                 </div>
                               </div>
                               <div className="grid grid-cols-3 gap-2">
                                 <button onClick={() => {
                                   if (!section.data.length) return toast.error(`No ${section.title.toLowerCase()} to export`);
                                   generateCSV(section.data, `academy_export_${section.id}_${new Date().toISOString().split('T')[0]}`);
                                   toast.success(`Exported ${section.title} to CSV`);
                                 }} className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 rounded text-[10px] font-bold transition-all hover:bg-orange-500 hover:text-white">
                                   CSV
                                 </button>
                                 <button onClick={() => {
                                   if (!section.data.length) return toast.error(`No ${section.title.toLowerCase()} to export`);
                                   generateXLS(section.data, `academy_export_${section.id}_${new Date().toISOString().split('T')[0]}`);
                                   toast.success(`Exported ${section.title} to XLS`);
                                 }} className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 rounded text-[10px] font-bold transition-all hover:bg-orange-500 hover:text-white">
                                   XLS
                                 </button>
                                 <button onClick={() => {
                                   if (!section.data.length) return toast.error(`No ${section.title.toLowerCase()} to export`);
                                   generatePDF(section.data, `Academy ${section.title} Export`, `academy_export_${section.id}_${new Date().toISOString().split('T')[0]}`);
                                   toast.success(`Exported ${section.title} to PDF`);
                                 }} className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 rounded text-[10px] font-bold transition-all hover:bg-orange-500 hover:text-white">
                                   PDF
                                 </button>
                               </div>
                            </div>
                          ))}
                        </div>
                         <div className="flex flex-wrap gap-4 items-center justify-start mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                           <button onClick={() => {
                              if (!clientCustomer) return toast.error('Could not find academy configuration for export.');
                              toast.loading('Generating full export (CSV)...');
                              try {
                                generateCSV([...allPlayers, ...allTeams, ...allCoaches, ...classes, ...allPayments], `academy_full_export_${new Date().toISOString().split('T')[0]}`);
                                addDoc(collection(db, 'bamExports'), { academyId: clientCustomer?.id || 'unknown', createdAt: serverTimestamp(), createdBy: currentUser?.uid || 'system', type: 'full_export' });
                                toast.success('Academy export generated successfully!');
                              } catch(e: any) { toast.error(e.message); }
                           }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20">
                             <FileText size={16} /> FULL EXPORT (CSV)
                           </button>
                           <button onClick={() => {
                              if (!clientCustomer) return toast.error('Could not find academy configuration for export.');
                              toast.loading('Generating full export (XLS)...');
                              try {
                                generateXLS([...allPlayers, ...allTeams, ...allCoaches, ...classes, ...allPayments], `academy_full_export_${new Date().toISOString().split('T')[0]}`);
                                addDoc(collection(db, 'bamExports'), { academyId: clientCustomer?.id || 'unknown', createdAt: serverTimestamp(), createdBy: currentUser?.uid || 'system', type: 'full_export' });
                                toast.success('Academy export generated successfully!');
                              } catch(e: any) { toast.error(e.message); }
                           }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20">
                             <FileSpreadsheet size={16} /> FULL EXPORT (XLS)
                           </button>
                           <button onClick={() => {
                              if (!clientCustomer) return toast.error('Could not find academy configuration for export.');
                              toast.loading('Generating full export (PDF)...');
                              try {
                                generatePDF([...allPlayers, ...allTeams, ...allCoaches, ...classes, ...allPayments], 'Academy Full Export', `academy_full_export_${new Date().toISOString().split('T')[0]}`);
                                addDoc(collection(db, 'bamExports'), { academyId: clientCustomer?.id || 'unknown', createdAt: serverTimestamp(), createdBy: currentUser?.uid || 'system', type: 'full_export' });
                                toast.success('Academy export generated successfully!');
                              } catch(e: any) { toast.error(e.message); }
                           }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20">
                             <Download size={16} /> FULL EXPORT (PDF)
                           </button>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'featureFlags' && (
            <div className="flex flex-col gap-6 max-w-5xl mx-auto py-8">
              <div className="flex items-center gap-4 border-b border-zinc-500/10 pb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-100 text-purple-600'}`}>
                  <ToggleLeft size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Feature Flags & Rollouts</h2>
                  <p className="text-sm text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Platform Capabilities</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                  <h3 className="font-bold text-lg mb-4">Active Features</h3>
                  <div className="space-y-3">
                    {Object.entries(features).map(([key, enabled]) => (
                      <div key={key} className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl">
                        <div className="flex items-center gap-3">
                           <div className={`w-2 h-2 rounded-full ${enabled ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-zinc-300'}`} />
                           <span className="text-sm font-bold capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-200 text-zinc-500'}`}>
                          {enabled ? 'Active' : 'Missing'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-purple-900/10 border-purple-500/20' : 'bg-purple-50 border-purple-200'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <ShieldCheck className="text-purple-500" size={20} />
                      <h3 className="font-bold text-lg text-purple-900 dark:text-purple-300">Package Status</h3>
                    </div>
                    <p className="text-sm text-purple-700 dark:text-purple-400/80 mb-6">
                      You are currently on the <strong className="text-purple-900 dark:text-purple-200 uppercase">{clientPackage?.name || 'Standard'}</strong> plan. 
                      Feature availability is determined by your subscription and global platform flags.
                    </p>
                    <div className="space-y-2">
                       <div className="flex justify-between text-xs">
                          <span className="text-purple-600 dark:text-purple-400">Player Limit</span>
                          <span className="font-bold">{totalPlayers} / {clientPackage?.maxPlayers || '∞'}</span>
                       </div>
                       <div className="w-full h-1.5 bg-purple-200 dark:bg-purple-900/50 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500" style={{ width: `${clientPackage?.maxPlayers ? (totalPlayers / clientPackage.maxPlayers) * 100 : 100}%` }} />
                       </div>
                    </div>
                  </div>

                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                     <h3 className="font-bold text-zinc-400 uppercase text-[10px] tracking-widest mb-4">Platform Updates</h3>
                     <div className="space-y-4">
                        {featureFlags.slice(0, 3).map(flag => (
                          <div key={flag.id} className="flex gap-3">
                             <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                               <Zap size={16} />
                             </div>
                             <div>
                               <p className="text-xs font-bold leading-none mb-1">{flag.name}</p>
                               <p className="text-[10px] text-zinc-500 line-clamp-1">{flag.description}</p>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            features.events ? (
              <div className="flex flex-col gap-4 mb-6 mt-2">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Academy Events</h2>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Special Programs</p>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                  <div className="flex-1"></div>
                  <div className="flex items-center gap-2">
                    {hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setShowAddEvent(true); }} className={`h-9 px-4 rounded-lg flex items-center gap-2 font-bold text-xs transition-all shadow-sm whitespace-nowrap text-white ${colorMap?.[activeButtonColor] || "bg-orange-500 hover:bg-orange-600"}`}>
                        <Plus size={16} strokeWidth={3} /> Create Event
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map(event => (
                  <div key={event.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                        <PartyPopper size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg leading-tight mb-1">{event.title}</h3>
                        <p className="text-sm text-zinc-500 line-clamp-2">{event.description}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-zinc-500 mb-6">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} /> {event.date}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} /> {event.time}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} /> {event.location}
                      </div>
                    </div>
                    <div className="space-y-4 pt-4 border-t border-zinc-500/10">
                      <div className="flex gap-2">
                        {hasPermission(activeTab, 'edit') && (
                          <button 
                            onClick={() => { 
                              setEditingItem(event); 
                              setEventFormType(event.type); 
                              setSelectedEventTeams(event.teamIds || []); 
                              setSelectedEventBranches(event.branchIds || []); 
                              setSelectedEventStaff(event.staffIds || []); 
                              setSelectedEventCoaches(event.coachIds || []); 
                              setEventCustomFields(event.customFields || []); 
                              setEventAttendanceEnabled(event.attendanceEnabled || false); 
                              setEventIsPaid(event.isPaid || false); 
                              setShowAddEvent(true); 
                            }} 
                            className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-bold transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}
                          >
                            <Edit2 size={14} /> Edit
                          </button>
                        )}
                        {hasPermission(activeTab, 'delete') && (
                          <button onClick={() => deleteDocHandler('academyEvents', event.id)} className={`flex items-center justify-center p-2 rounded-lg text-red-500 transition-colors ${isDarkMode ? 'bg-red-500/10 hover:bg-red-500/20' : 'bg-red-50 hover:bg-red-100'}`}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <button 
                        onClick={() => handleSendEventNotification(event)}
                        className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-bold transition-colors ${isDarkMode ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600'}`}
                      >
                        <Send size={14} /> Broadcast to WhatsApp
                      </button>
                      {event.whatsappLink && (
                        <a 
                          href={event.whatsappLink.startsWith('http') 
                            ? event.whatsappLink 
                            : (event.whatsappLink.includes('chat.whatsapp.com') 
                              ? `https://${event.whatsappLink}` 
                              : `https://wa.me/${event.whatsappLink.replace(/\\D/g, '')}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-bold transition-colors ${isDarkMode ? 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-500' : 'bg-blue-50 hover:bg-blue-100 text-blue-600'}`}
                        >
                          <MessageSquare size={14} /> Join WhatsApp Group
                        </a>
                      )}
                    </div>
                  </div>
                ))}
                {events.length === 0 && (
                  <div className="col-span-full py-12 text-center text-zinc-500">
                    No events scheduled yet.
                  </div>
                )}
                </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                    <PartyPopper size={48} className="mx-auto mb-4 text-zinc-400" />
                    <h3 className="text-xl font-bold mb-2">Feature not included in your plan</h3>
                    <p className="text-zinc-500 max-w-xs mx-auto">Please contact your system administrator to enable the Events module.</p>
                  </div>
                </div>
              )
            )}

            </div>
          </div>
        </main>
      </div>
    )}
    {showAddEvent && (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>

            <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Create'} Academy Event</h2>
            <button type="button" onClick={() => { 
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
            }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
              <ArrowLeft size={16} /> Back
            </button>
          
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddEvent} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Event Title</label>
      <input name="title" defaultValue={editingItem?.title} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Event Type</label>
      <select name="type" value={eventFormType} onChange={(e) => setEventFormType(e.target.value)} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Type</option>
        {academyMetadata?.eventTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Location</label>
      <input name="location" defaultValue={editingItem?.location} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">WhatsApp Link (Optional)</label>
      <input name="whatsappLink" type="url" defaultValue={editingItem?.whatsappLink} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Start Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">End Date (Optional)</label>
      <input type="date" name="endDate" defaultValue={editingItem?.endDate} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Time</label>
      <input type="time" name="time" defaultValue={editingItem?.time} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Fees ({userData?.currency || 'USD'})</label>
      <input name="fees" type="number" step="0.01" defaultValue={editingItem?.fees} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Discount / Offers</label>
      <input name="discountRange" defaultValue={editingItem?.discountRange} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2 md:col-span-2 lg:col-span-3">
      <label className="text-sm font-medium">Description</label>
      <textarea name="description" rows={3} defaultValue={editingItem?.description} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddEvent(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Event</button>
  </div>
</form>
            </div>
          </div>
        </div>
    )}
      {showAddBranch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Branch</h2>
              <button type="button" onClick={() => { setEditingItem(null); setBranchCourts([]); setShowAddBranch(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddBranch} className="space-y-6">
  <div className="grid grid-cols-1 gap-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Branch Name</label>
        <input name="name" defaultValue={editingItem?.name} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
      <div className="space-y-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>City</label>
        <input name="city" defaultValue={editingItem?.city} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Full Address</label>
        <input name="address" defaultValue={editingItem?.address} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Google Map Link (Optional)</label>
        <input name="googleMapLink" value={branchGoogleMapLink} onChange={(e) => setBranchGoogleMapLink(e.target.value)} placeholder="https://maps.google.com/..." className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
        <p className="text-xs text-zinc-500">Used for Coach Portal geofence check-in.</p>
      </div>
      <div className="space-y-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Branch Manager</label>
        <select value={branchManagerId} onChange={(e) => setBranchManagerId(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
          <option value="">None / General Admin</option>
          {staff.map(m => (
             <option key={m.id} value={m.uid}>{m.firstName} {m.lastName}</option>
          ))}
        </select>
      </div>
    </div>
    
    <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-bold flex items-center gap-2"><MapPin size={16} className="text-blue-500" /> Branch Courts</h4>
        <button type="button" onClick={() => setBranchCourts([...branchCourts, { id: crypto.randomUUID(), name: '', schedule: [] }])} className="text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg">
           + Add Court
        </button>
      </div>
      
      {branchCourts.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-dashed dark:border-zinc-700 mb-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Main Contact Person</label>
            <input name="contactPerson" defaultValue={editingItem?.contactPerson} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Main Contact Phone</label>
            <input name="phone" defaultValue={editingItem?.phone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
          </div>
          <div className="md:col-span-2 mt-4">
            <div className="flex justify-between items-center mb-2">
               <label className="text-sm font-medium">Branch Schedule</label>
               <button type="button" onClick={() => setBranchSchedule([...branchSchedule, { day: 'Monday', startTime: '09:00', endTime: '17:00' }])} className="text-xs bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 px-2 py-1 rounded">Add Time</button>
            </div>
            {branchSchedule.map((sch, i) => (
               <div key={i} className="flex gap-2 mb-2 items-center">
                 <select value={sch.day} onChange={e => { const ns = [...branchSchedule]; ns[i].day = e.target.value; setBranchSchedule(ns); }} className="p-2 text-sm rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 flex-1">
                    {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
                 </select>
                 <input type="time" value={sch.startTime} onChange={e => { const ns = [...branchSchedule]; ns[i].startTime = e.target.value; setBranchSchedule(ns); }} className="p-2 text-sm rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 w-24" />
                 <span>-</span>
                 <input type="time" value={sch.endTime} onChange={e => { const ns = [...branchSchedule]; ns[i].endTime = e.target.value; setBranchSchedule(ns); }} className="p-2 text-sm rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 w-24" />
                 <button type="button" onClick={() => setBranchSchedule(branchSchedule.filter((_, idx) => idx !== i))} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 size={14}/></button>
               </div>
            ))}
            {branchSchedule.length === 0 && <p className="text-xs text-zinc-500 italic">No schedule defined.</p>}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
           {branchCourts.map((court, i) => (
              <div key={court.id || i} className={`p-4 rounded-lg border relative ${isDarkMode ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-200 bg-white'}`}>
                 <button type="button" onClick={() => setBranchCourts(branchCourts.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 text-red-500 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded">
                    <Trash2 size={14} />
                 </button>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Court Name</label>
                      <input value={court.name} onChange={e => { const nc = [...branchCourts]; nc[i].name = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" placeholder="e.g. Court A" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Court Manager</label>
                      <select value={court.managerId || ''} onChange={e => { const nc = [...branchCourts]; nc[i].managerId = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200">
                        <option value="">Inherit from Branch</option>
                        {staff.map(m => (
                           <option key={m.id} value={m.uid}>{m.firstName} {m.lastName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Contact Person</label>
                      <input value={court.contactPerson || ''} onChange={e => { const nc = [...branchCourts]; nc[i].contactPerson = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Contact Phone</label>
                      <input value={court.phone || ''} onChange={e => { const nc = [...branchCourts]; nc[i].phone = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" required />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-medium text-zinc-500">Google Map Link (Optional)</label>
                      <input value={court.googleMapLink || ''} onChange={e => { const nc = [...branchCourts]; nc[i].googleMapLink = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" placeholder="https://maps.google.com/..." />
                    </div>
                    <div className="md:col-span-2 mt-2 pt-2 border-t dark:border-zinc-800">
                      <div className="flex justify-between items-center mb-2">
                         <label className="text-xs font-medium text-zinc-500">Court Schedule</label>
                         <button type="button" onClick={() => { const nc = [...branchCourts]; if(!nc[i].schedule) nc[i].schedule = []; nc[i].schedule!.push({ day: 'Monday', startTime: '09:00', endTime: '17:00' }); setBranchCourts(nc); }} className="text-[10px] bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 px-2 py-1 rounded">Add Time</button>
                      </div>
                      {(court.schedule || []).map((sch, sIdx) => (
                         <div key={sIdx} className="flex gap-2 mb-2 items-center">
                           <select value={sch.day} onChange={e => { const nc = [...branchCourts]; nc[i].schedule![sIdx].day = e.target.value; setBranchCourts(nc); }} className="p-1.5 text-xs rounded-md border dark:bg-zinc-950 dark:border-zinc-800 flex-1">
                              {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
                           </select>
                           <input type="time" value={sch.startTime} onChange={e => { const nc = [...branchCourts]; nc[i].schedule![sIdx].startTime = e.target.value; setBranchCourts(nc); }} className="p-1.5 text-xs rounded-md border dark:bg-zinc-950 dark:border-zinc-800 w-20" />
                           <span className="text-xs">-</span>
                           <input type="time" value={sch.endTime} onChange={e => { const nc = [...branchCourts]; nc[i].schedule![sIdx].endTime = e.target.value; setBranchCourts(nc); }} className="p-1.5 text-xs rounded-md border dark:bg-zinc-950 dark:border-zinc-800 w-20" />
                           <button type="button" onClick={() => { const nc = [...branchCourts]; nc[i].schedule = nc[i].schedule!.filter((_, xIdx) => xIdx !== sIdx); setBranchCourts(nc); }} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md"><Trash2 size={12}/></button>
                         </div>
                      ))}
                      {(!court.schedule || court.schedule.length === 0) && <p className="text-[10px] text-zinc-400 italic">No specific schedule.</p>}
                    </div>
                 </div>
              </div>
           ))}
        </div>
      )}
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddBranch(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Branch</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {selectedBranchForDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <div>
                <h2 className="text-2xl font-bold">{selectedBranchForDetails.name}</h2>
                <p className="text-zinc-500">{selectedBranchForDetails.city}</p>
              </div>
              <button type="button" onClick={() => setSelectedBranchForDetails(null)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="space-y-6">
              <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <h3 className="font-bold mb-4 flex items-center gap-2"><MapPin size={18} className="text-orange-500" /> Branch Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-zinc-500 mb-1">Address</p>
                    <p className="font-medium">{selectedBranchForDetails.address}</p>
                  </div>
                  {(!Array.isArray(selectedBranchForDetails.courts) || selectedBranchForDetails.courts.length === 0) ? (
                    <>
                      <div>
                        <p className="text-zinc-500 mb-1">Branch Representative</p>
                        <p className="font-medium">{selectedBranchForDetails.contactPerson || 'None'}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 mb-1">Phone</p>
                        <p className="font-medium">{selectedBranchForDetails.phone}</p>
                      </div>
                    </>
                  ) : (
                    <div className="col-span-1 md:col-span-2 mt-4 space-y-4">
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">Courts & Contacts</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Array.isArray(selectedBranchForDetails.courts) && selectedBranchForDetails.courts.map((c: any, i: number) => (
                           <div key={i} className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-sm">
                             <p className="font-medium mb-1 text-zinc-900 dark:text-white">{c.name}</p>
                             <p className="text-zinc-500">Contact: {c.contactPerson || selectedBranchForDetails.contactPerson || 'None'}</p>
                             <p className="text-zinc-500">Phone: {c.phone || selectedBranchForDetails.phone}</p>
                           </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-zinc-500 mb-1">Manager</p>
                    <p className="font-medium">{staff.find(s => s.id === selectedBranchForDetails.managerId)?.firstName || 'None'} {staff.find(s => s.id === selectedBranchForDetails.managerId)?.lastName || ''}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <h3 className="font-bold mb-4 flex items-center gap-2"><Activity size={18} className="text-blue-500" /> Team Sessions (All Time)</h3>
                <div className="space-y-3">
                  {teams.filter(t => t.primaryBranchId === selectedBranchForDetails.id || t.branchIds?.includes(selectedBranchForDetails.id)).map(team => {
                    const teamClasses = classes.filter(c => c.teamId === team.id && c.branchId === selectedBranchForDetails.id).length;
                    const teamGames = academyGames.filter(g => g.teamId === team.id && g.status === 'completed').length; // Assuming games don't have branchId, or we just count all games for the team
                    return (
                      <div key={team.id} className="flex justify-between items-center p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800">
                        <span className="font-medium">{team.name}</span>
                        <div className="flex gap-4 text-sm">
                          <span className="text-blue-600 dark:text-blue-400 font-bold">{teamClasses} Trainings</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{teamGames} Games</span>
                        </div>
                      </div>
                    );
                  })}
                  {teams.filter(t => t.primaryBranchId === selectedBranchForDetails.id || t.branchIds?.includes(selectedBranchForDetails.id)).length === 0 && (
                    <p className="text-sm text-zinc-500 italic">No teams assigned to this branch.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

      {selectedCoachForDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-5xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <div>
                <h2 className="text-2xl font-bold">{selectedCoachForDetails.firstName} {selectedCoachForDetails.lastName}</h2>
                <p className="text-zinc-500">{selectedCoachForDetails.role}</p>
              </div>
              <button type="button" onClick={() => setSelectedCoachForDetails(null)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">

            <div className="mb-6 flex items-end gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">Start Date</label>
                <input type="date" value={coachDetailsStartDate} onChange={(e) => setCoachDetailsStartDate(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">End Date</label>
                <input type="date" value={coachDetailsEndDate} onChange={(e) => setCoachDetailsEndDate(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() - d.getDay());
                  setCoachDetailsStartDate(d.toISOString().split('T')[0]);
                  const d2 = new Date();
                  d2.setDate(d2.getDate() - d2.getDay() + 6);
                  setCoachDetailsEndDate(d2.toISOString().split('T')[0]);
                }} className="px-4 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-medium">This Week</button>
                <button onClick={() => {
                  const d = new Date();
                  setCoachDetailsStartDate(new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0]);
                  setCoachDetailsEndDate(new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0]);
                }} className="px-4 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-medium">This Month</button>
              </div>
            </div>

            {(() => {
              const start = new Date(coachDetailsStartDate);
              const end = new Date(coachDetailsEndDate);
              end.setHours(23, 59, 59, 999);

              const coachClasses = classes.filter(c => {
                const cDate = new Date(c.date);
                return cDate >= start && cDate <= end && c.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid);
              });

              const coachGames = academyGames.filter(g => {
                const gDate = new Date(g.date);
                return gDate >= start && gDate <= end && g.status === 'completed' && g.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid);
              });

              const totalSessions = coachClasses.length;
              const totalGames = coachGames.length;
              const totalCount = totalSessions + totalGames;
              const estimatedBalance = totalCount * (selectedCoachForDetails.feePerSession || 0);

              let headCoachCount = 0;
              let assistantCoachCount = 0;
              
              [...coachClasses, ...coachGames].forEach(session => {
                const team = teams.find(t => t.id === session.teamId);
                if (team?.headCoachId === selectedCoachForDetails.id) headCoachCount++;
                else if (team?.assistantCoachId === selectedCoachForDetails.id) assistantCoachCount++;
              });

              let wins = 0;
              let losses = 0;
              let draws = 0;
              coachGames.forEach(g => {
                if (g.score) {
                  if (g.score.our > g.score.opponent) wins++;
                  else if (g.score.our < g.score.opponent) losses++;
                  else draws++;
                }
              });

              const totalPaid = coachPayments.filter(p => p.coachId === selectedCoachForDetails.id).reduce((sum, p) => sum + p.amount, 0);
              const allTimeClasses = classes.filter(c => c.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid)).length;
              const allTimeGames = academyGames.filter(g => g.status === 'completed' && g.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid)).length;
              const allTimeEarned = (allTimeClasses + allTimeGames) * (selectedCoachForDetails.feePerSession || 0);
              const currentBalance = allTimeEarned - totalPaid;

              return (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                      <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">Training Sessions</p>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{totalSessions}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
                      <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">Games</p>
                      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{totalGames}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20">
                      <p className="text-sm text-purple-600 dark:text-purple-400 font-medium mb-1">As Head Coach</p>
                      <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{headCoachCount}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20">
                      <p className="text-sm text-orange-600 dark:text-orange-400 font-medium mb-1">As Assistant</p>
                      <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{assistantCoachCount}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                      <h3 className="font-bold mb-4 flex items-center gap-2"><Trophy size={18} className="text-amber-500" /> Game Record (Selected Period)</h3>
                      <div className="flex justify-around text-center">
                        <div>
                          <p className="text-3xl font-black text-green-500">{wins}</p>
                          <p className="text-xs font-bold text-zinc-500 uppercase mt-1">Wins</p>
                        </div>
                        <div>
                          <p className="text-3xl font-black text-red-500">{losses}</p>
                          <p className="text-xs font-bold text-zinc-500 uppercase mt-1">Losses</p>
                        </div>
                        <div>
                          <p className="text-3xl font-black text-zinc-400">{draws}</p>
                          <p className="text-xs font-bold text-zinc-500 uppercase mt-1">Draws</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                      <h3 className="font-bold mb-4 flex items-center gap-2"><DollarSign size={18} className="text-emerald-500" /> Financials</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
                          <span className="text-zinc-500">Fee per Session/Game</span>
                          <span className="font-bold">{selectedCoachForDetails.feePerSession || 0} {userData?.currency || 'USD'}</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
                          <span className="text-zinc-500">Estimated Earnings (Selected Period)</span>
                          <span className="font-bold text-emerald-600">{estimatedBalance} {userData?.currency || 'USD'}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                          <span className="text-zinc-500 font-medium">Current Outstanding Balance</span>
                          <span className="font-black text-xl text-red-500">{currentBalance > 0 ? currentBalance : 0} {userData?.currency || 'USD'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {hasPermission('personnel', 'edit') && (
                    <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                      <h3 className="font-bold mb-4">Record Payment</h3>
                      <div className="flex gap-4 items-end">
                        <div className="flex-1 space-y-1">
                          <label className="text-xs font-medium text-zinc-500">Amount to Pay</label>
                          <input 
                            type="number" 
                            value={coachPaymentAmount} 
                            onChange={(e) => setCoachPaymentAmount(e.target.value)} 
                            placeholder={`e.g. ${currentBalance > 0 ? currentBalance : 100}`}
                            className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} 
                          />
                        </div>
                        <button 
                          onClick={async () => {
                            if (!coachPaymentAmount || isNaN(Number(coachPaymentAmount)) || Number(coachPaymentAmount) <= 0) {
                              toast.error('Please enter a valid amount');
                              return;
                            }
                            try {
                              await addDoc(collection(db, 'coachPayments'), {
                                coachId: selectedCoachForDetails.id,
                                amount: Number(coachPaymentAmount),
                                date: new Date().toISOString(),
                                uid: currentUser.uid
                              });
                              toast.success('Payment recorded successfully');
                              setCoachPaymentAmount('');
                            } catch (error) {
                              console.error("Error recording payment", error);
                              toast.error('Failed to record payment');
                            }
                          }}
                          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors"
                        >
                          Confirm Payment
                        </button>
                      </div>
                      <p className="text-xs text-zinc-500 mt-2">You can pay the full balance or a partial amount. The remaining balance will be kept on account.</p>
                      
                      {coachPayments.filter(p => p.coachId === selectedCoachForDetails.id).length > 0 && (
                        <div className="mt-6">
                          <h4 className="text-sm font-bold mb-3 text-zinc-500 uppercase">Payment History</h4>
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {coachPayments.filter(p => p.coachId === selectedCoachForDetails.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(payment => (
                              <div key={payment.id} className="flex justify-between items-center p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800">
                                <div className="flex items-center gap-2">
                                  <Check className="text-emerald-500" size={16} />
                                  <span className="text-sm font-medium">{new Date(payment.date).toLocaleString()}</span>
                                </div>
                                <span className="font-bold text-emerald-600">{payment.amount} {userData?.currency || 'USD'}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    )}

      {showAddCoach && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Coach</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddCoach(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddCoach} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Phone</label>
      <input name="phone" defaultValue={editingItem?.phone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Role</label>
      <select name="role" defaultValue={editingItem?.role || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Role</option>
        {academyMetadata?.coachRoles?.map((r: string) => <option key={r} value={r}>{r}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Fee Per Session ({userData?.currency || 'USD'})</label>
      <input type="number" step="0.01" name="feePerSession" defaultValue={editingItem?.feePerSession} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Level</label>
      <input name="level" defaultValue={editingItem?.level} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Experience (Years)</label>
      <input name="experience" defaultValue={editingItem?.experience} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">CV File (PDF/Doc)</label>
      <input type="file" name="cvFile" className={`w-full p-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2 lg:col-span-2">
      <label className="text-sm font-medium">ID/Passport Files</label>
      <input type="file" name="idFiles" multiple className={`w-full p-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>

  <div className={`p-5 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
    <div className="flex justify-between items-center mb-4">
      <h3 className="font-semibold text-sm">Previous Academies</h3>
      <button type="button" onClick={() => setCoachPreviousAcademies([...coachPreviousAcademies, { name: '', role: '', years: '' }])} className="text-blue-500 hover:text-blue-600 text-xs font-bold flex items-center gap-1">
        <Plus size={14} /> Add Academy
      </button>
    </div>
    <div className="space-y-3">
      {coachPreviousAcademies.map((acad, idx) => (
        <div key={idx} className="flex gap-3">
          <input 
            placeholder="Academy Name"
            value={acad.name}
            onChange={e => {
              const newA = [...coachPreviousAcademies];
              newA[idx].name = e.target.value;
              setCoachPreviousAcademies(newA);
            }}
            required
            className={`flex-1 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
          />
          <input 
            placeholder="Role"
            value={acad.role || ''}
            onChange={e => {
              const newA = [...coachPreviousAcademies];
              newA[idx].role = e.target.value;
              setCoachPreviousAcademies(newA);
            }}
            className={`w-1/3 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
          />
          <input 
            placeholder="Years (e.g. 2)"
            value={acad.years || ''}
            onChange={e => {
              const newA = [...coachPreviousAcademies];
              newA[idx].years = e.target.value;
              setCoachPreviousAcademies(newA);
            }}
            className={`w-24 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
          />
          <button type="button" onClick={() => {
            const newA = [...coachPreviousAcademies];
            newA.splice(idx, 1);
            setCoachPreviousAcademies(newA);
          }} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg">
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      {coachPreviousAcademies.length === 0 && <p className="text-xs text-zinc-500">No previous academies added.</p>}
    </div>
  </div>

  <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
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
            <input name="portalUsername" placeholder="Username" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
            <input name="portalPassword" type="password" placeholder="Password (min 6 chars)" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
          </div>
        ) : (
          <input name="portalGmail" placeholder="Gmail Address" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
        )}
      </div>
    )}
  </div>

  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddCoach(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Coach</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddTeam && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Team</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddTeam(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddTeam} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team Name</label>
      <input name="name" defaultValue={editingItem?.name} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Age Category</label>
      <select name="ageCategory" value={teamFormAgeCategory} onChange={(e) => setTeamFormAgeCategory(e.target.value)} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Age Category</option>
        {ageCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Head Coach</label>
      <select name="headCoachId" defaultValue={editingItem?.headCoachId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Head Coach</option>
        {activeCoaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Assistant Coach (Optional)</label>
      <select name="assistantCoachId" defaultValue={editingItem?.assistantCoachId || ""} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="">None</option>
        {activeCoaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Manager (Optional)</label>
      <select name="managerId" defaultValue={editingItem?.managerId || ""} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="">None</option>
        {activeStaff.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-4 md:col-span-2">
      <label className="text-sm font-medium">Branch Assignments</label>
      <div className="flex flex-wrap gap-2">
        {activeBranches.map(b => (
          <label key={b.id} className="flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
            <input type="checkbox" name="branchIds" value={b.id} checked={teamBranchIds.includes(b.id)} onChange={(e) => {
              if (e.target.checked) setTeamBranchIds(prev => [...prev, b.id]);
              else setTeamBranchIds(prev => prev.filter(id => id !== b.id));
            }} className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
            <span>{b.name}</span>
          </label>
        ))}
      </div>
      {teamBranchIds.length > 1 && (
        <div className="mt-2 text-sm text-amber-600 dark:text-amber-400 font-medium">
          Select primary branch for location rendering
          <select name="branchId" value={teamPrimaryBranchId} onChange={e => setTeamPrimaryBranchId(e.target.value)} className="ml-2 p-1 rounded-md border bg-white dark:bg-zinc-950 dark:border-zinc-800 text-black dark:text-white">
            <option value="">No Primary</option>
            {activeBranches.filter(b => teamBranchIds.includes(b.id)).map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      )}
      {teamBranchIds.length === 1 && (
        <input type="hidden" name="branchId" value={teamBranchIds[0]} />
      )}
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Type</label>
      <select name="genderFilter" value={teamFormGender} onChange={(e) => setTeamFormGender(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="boys">Boys</option>
        <option value="girls">Girls</option>
        <option value="mixed">Mixed</option>
      </select>
    </div>
    <div className="space-y-4 md:col-span-2">
      <label className="text-sm font-medium">Assign Players from Members</label>
      
      <div className={`p-4 rounded-xl border min-h-[60px] flex flex-wrap gap-2 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
        {teamPlayerIds.length === 0 && <p className="text-sm text-zinc-500 my-auto">No players selected.</p>}
        {teamPlayerIds.map(id => {
          const p = allPlayers.find(p => p.id === id);
          if (!p) return null;
          return (
            <div key={id} className="flex items-center gap-1 bg-blue-500 text-white px-3 py-1.5 rounded-full text-xs font-bold font-sans">
              {p.firstName} {p.lastName}
              <button type="button" onClick={() => setTeamPlayerIds(prev => prev.filter(pid => pid !== id))} className="ml-1 text-white hover:text-blue-200 transition-colors"><X size={12}/></button>
            </div>
          )
        })}
      </div>

      <div className="relative">      
        <input 
          type="text" 
          placeholder="Search to add players..." 
          value={teamFormPlayerSearch} 
          onChange={e => setTeamFormPlayerSearch(e.target.value)} 
          className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
        />
        {teamFormPlayerSearch.length > 0 && (
          <div className={`absolute top-full mt-2 w-full max-h-48 overflow-y-auto p-2 gap-1 rounded-xl border shadow-lg z-10 ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'}`}>
             {activePlayers.filter(p => {
               if (teamPlayerIds.includes(p.id)) return false;
               const matchSearch = (p.firstName + ' ' + p.lastName).toLowerCase().includes(teamFormPlayerSearch.toLowerCase());
               if(!matchSearch) return false;
               if (teamFormGender === 'boys' && p.gender !== 'male') return false;
               if (teamFormGender === 'girls' && p.gender !== 'female') return false;
               if (teamFormAgeCategory && p.dob) {
                 const selectedCat = ageCategories.find(c => c.name === teamFormAgeCategory);
                 if (selectedCat && new Date(p.dob).getFullYear() < selectedCat.startYear) return false;
               }
               return true;
             }).map(p => (
                <button
                  type="button"
                  key={p.id} 
                  onClick={() => {
                     setTeamPlayerIds(prev => [...prev, p.id]);
                     setTeamFormPlayerSearch('');
                  }}
                  className="w-full text-left flex items-center gap-2 text-sm cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 p-2 rounded-lg"
                >
                   <span className="truncate flex-1">{p.firstName} {p.lastName} {p.gender === 'male' ? '(B)' : p.gender === 'female' ? '(G)' : ''}</span>
                   {p.dob && <span className="text-xs text-zinc-500 font-medium">({new Date(p.dob).getFullYear()})</span>}
                </button>
             ))}
             {allPlayers.filter(p => !teamPlayerIds.includes(p.id) && (p.firstName + ' ' + p.lastName).toLowerCase().includes(teamFormPlayerSearch.toLowerCase())).length === 0 && (
                <p className="text-zinc-500 text-sm py-2 px-2 text-center">No matching unassigned players.</p>
             )}
          </div>
        )}
      </div>
      <p className="text-xs text-zinc-500 mt-1">Showing players matching Age Category ({teamFormAgeCategory || 'Any'}) and Type ({teamFormGender}).</p>
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddTeam(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Team</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddPlayer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Player</h2>
              <button type="button" onClick={() => { setEditingItem(null); setSelectedPlayerMerch([]); setShowAddPlayer(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddPlayer} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Gender</label>
      <select name="gender" defaultValue={editingItem?.gender || "male"} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="male">Male (Boy)</option>
        <option value="female">Female (Girl)</option>
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date of Birth</label>
      <input type="date" name="dob" defaultValue={editingItem?.dob} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Age Category</label>
      <select name="ageCategory" defaultValue={editingItem?.ageCategory || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Age Category</option>
        {ageCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Team</option>
        {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Branch</label>
      <select name="branchId" defaultValue={editingItem?.branchId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Branch</option>
        {activeBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Height (cm)</label>
      <input name="height" defaultValue={editingItem?.height} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Weight (kg)</label>
      <input name="weight" defaultValue={editingItem?.weight} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Primary Contact (Parent Name)</label>
      <input name="primaryContact" defaultValue={editingItem?.primaryContact} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Primary Phone</label>
      <input name="primaryPhone" defaultValue={editingItem?.primaryPhone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Secondary Contact (Optional)</label>
      <input name="secondaryContact" defaultValue={editingItem?.secondaryContact} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Secondary Phone (Optional)</label>
      <input name="secondaryPhone" defaultValue={editingItem?.secondaryPhone} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">School</label>
      <input name="school" defaultValue={editingItem?.school} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="space-y-2">
    <label className="text-sm font-medium">Address</label>
    <input name="address" defaultValue={editingItem?.address} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
  </div>
  <div className={`flex gap-6 items-center p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
    <label className="flex items-center gap-3 cursor-pointer">
      <input type="checkbox" name="monthlyFeeEnabled" defaultChecked={editingItem?.monthlyFeeEnabled ?? true} className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
      <span className="text-sm font-medium">Enable Monthly Fee</span>
    </label>
    <div className="flex items-center gap-3 flex-1 max-w-xs">
      <label className="text-sm font-medium whitespace-nowrap">Fee Amount: {userData?.currency || 'USD'}</label>
      <input type="number" step="0.01" name="monthlyFeeAmount" defaultValue={editingItem?.monthlyFeeAmount ?? 0} className={`w-full p-2 rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddPlayer(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Player</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddClass && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Schedule Class</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddClass(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddClass} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Team</option>
        {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Branch</label>
      <select 
        name="branchId" 
        value={sessionBranchId} 
        onChange={(e) => {
          setSessionBranchId(e.target.value);
          setSessionCourtId(''); // Reset court when branch changes
        }}
        required 
        className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
      >
        <option value="" disabled>Select Branch</option>
        {activeBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    </div>
    {sessionBranchId && (() => {
      const b = activeBranches.find(b => b.id === sessionBranchId);
      return Array.isArray(b?.courts) && b.courts.length > 0;
    })() && (
      <div className="space-y-2">
        <label className="text-sm font-medium">Court / Field</label>
        <select 
          name="courtId" 
          value={sessionCourtId} 
          onChange={(e) => setSessionCourtId(e.target.value)}
          required 
          className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
        >
          <option value="" disabled>Select Court</option>
          {(() => {
            const b = activeBranches.find(b => b.id === sessionBranchId);
            return Array.isArray(b?.courts) ? b.courts.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            )) : null;
          })()}
        </select>
      </div>
    )}
    {(!sessionBranchId || (() => {
      const b = activeBranches.find(b => b.id === sessionBranchId);
      return !Array.isArray(b?.courts) || b.courts.length === 0;
    })()) && (
      <div className="space-y-2">
        <label className="text-sm font-medium">Location / Field Name</label>
        <input 
          name="fieldId" 
          defaultValue={editingItem?.fieldId} 
          placeholder="Enter location"
          className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
        />
      </div>
    )}
    <div className="space-y-2">
      <label className="text-sm font-medium">Coaches</label>
      <select name="coachIds" multiple defaultValue={editingItem?.coachIds || []} required className={`w-full p-3 rounded-xl border min-h-[100px] ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        {activeCoaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
      <p className="text-[10px] text-zinc-500 mt-1">Hold Cmd/Ctrl to select multiple</p>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Start Time</label>
      <input type="time" name="startTime" defaultValue={editingItem?.startTime} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">End Time</label>
      <input type="time" name="endTime" defaultValue={editingItem?.endTime} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  
  <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/30 border-zinc-700/50' : 'bg-zinc-50 border-zinc-200'} space-y-4`}>
    <label className="flex items-center gap-3 cursor-pointer">
      <input 
        type="checkbox" 
        checked={isRecurrent} 
        onChange={(e) => setIsRecurrent(e.target.checked)} 
        className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500" 
      />
      <span className="text-sm font-bold uppercase tracking-tight">Set as Recurrent Training</span>
    </label>
    
    {isRecurrent && (
      <div className="flex items-center gap-4 animate-in fade-in slide-in-from-left-2 transition-all">
        <div className="flex-1">
          <label className="text-[10px] font-black uppercase text-zinc-500 block mb-1">Repeat for (Weeks)</label>
          <input 
            type="number" 
            min="1" 
            max="52" 
            value={recurrenceWeeks} 
            onChange={(e) => setRecurrenceWeeks(Number(e.target.value))} 
            className={`w-full p-2.5 rounded-lg border font-bold text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
          />
        </div>
        <div className="flex-1 text-xs text-zinc-500 italic pt-4">
          This will schedule identical sessions every 7 days from the start date.
        </div>
      </div>
    )}
  </div>

  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddClass(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Class</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddGame && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Schedule Game</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddGame(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddGame} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Team</option>
        {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Opponent Team</label>
      <input name="opponentTeam" defaultValue={editingItem?.opponentTeam} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Location / Court</label>
      <input name="location" defaultValue={editingItem?.location} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Time</label>
      <input type="time" name="time" defaultValue={editingItem?.time} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Game Type</label>
      <select name="gameType" value={gameType} onChange={e => setGameType(e.target.value)} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Type</option>
        {academyMetadata?.gameTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
    {gameType.toLowerCase() === 'tournament' && (
      <div className="space-y-2 md:col-span-2 lg:col-span-2">
        <label className="text-sm font-medium">Tournament Name</label>
        <input name="tournamentName" defaultValue={editingItem?.tournamentName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
    )}
    {gameType.toLowerCase() === 'league' && (
      <div className="space-y-2 md:col-span-2 lg:col-span-2">
        <label className="text-sm font-medium">League Name</label>
        <input name="leagueName" defaultValue={editingItem?.leagueName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
    )}
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddGame(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Game</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddExpense && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-xl p-6 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'}`}>
            <h2 className="text-2xl font-bold mb-6">{editingItem ? 'Edit' : 'Record'} Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <input name="title" defaultValue={editingItem?.title} placeholder="Expense Title (e.g. Rent, Electricity)" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Category</label>
                  <select name="category" defaultValue={editingItem?.category} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    {academyMetadata.expenseCategories?.map((cat: string) => (
                      <option key={cat} value={cat}>{cat.replace('_', ' ').charAt(0).toUpperCase() + cat.replace('_', ' ').slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Branch</label>
                  <select name="branchId" defaultValue={editingItem?.branchId} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">Select Branch</option>
                    {activeBranches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Relates to Team (Optional)</label>
                  <select name="teamId" defaultValue={editingItem?.teamId} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">N/A</option>
                    {activeTeams.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Relates to Coach (Optional)</label>
                  <select name="coachId" defaultValue={editingItem?.coachId} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">N/A</option>
                    {activeCoaches.map(c => (
                      <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Pay out to Supplier (Optional)</label>
                  <select name="supplierId" defaultValue={editingItem?.supplierId} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">N/A</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.firstName} {s.lastName} {(s as any).companyName ? `(${(s as any).companyName})` : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Amount ($)</label>
                  <input name="amount" defaultValue={editingItem?.amount} type="number" step="0.01" placeholder="0.00" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Date</label>
                  <input name="date" defaultValue={editingItem?.date || new Date().toISOString().split('T')[0]} type="date" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                </div>
              </div>
              <textarea name="description" defaultValue={editingItem?.description} placeholder="Notes or description..." rows={3} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} resize-none`} />
              <div className="flex gap-4 pt-2">
                <button type="button" onClick={() => { setEditingItem(null); setShowAddExpense(false); }} className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
                <button type="submit" className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold`}>{editingItem ? 'Update' : 'Confirm'} Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddPayment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Record Payment</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddPayment(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddPayment} className="space-y-6">
                {!editingItem && (
                  <div className="space-y-2 relative" style={{ zIndex: 60 }}>
                    <label className="text-sm font-medium">Select Player</label>
                    <input 
                      type="text" 
                      placeholder="Search player name..." 
                      value={paymentPlayerSearch}
                      onChange={(e) => {
                        setPaymentPlayerSearch(e.target.value);
                        setPaymentPlayerId('');
                      }}
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    />
                    {paymentPlayerSearch && !paymentPlayerId && (
                      <div className={`absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-xl border shadow-xl z-50 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                        {activePlayers.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(paymentPlayerSearch.toLowerCase())).slice(0, 5).map(p => (
                          <div 
                            key={p.id}
                            onClick={() => {
                              setPaymentPlayerId(p.id);
                              setPaymentPlayerSearch(`${p.firstName} ${p.lastName}`);
                            }}
                            className={`p-3 cursor-pointer transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-50'}`}
                          >
                            <div className="font-medium">{p.firstName} {p.lastName}</div>
                            <div className="text-xs text-zinc-500">{p.primaryPhone}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Payment Type</label>
      <select name="type" defaultValue={editingItem?.type || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Type</option>
        {academyMetadata?.paymentTypes?.map((t: string) => <option key={t} value={t}>{t.replace('-', ' ').toUpperCase()}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Amount ({userData?.currency || 'USD'})</label>
      <input name="amount" type="number" step="0.01" defaultValue={editingItem?.amount || (paymentPlayerId ? players.find(p => p.id === paymentPlayerId)?.monthlyFeeAmount : '')} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input name="date" type="date" defaultValue={editingItem?.date || new Date().toISOString().split("T")[0]} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Status</label>
      <select name="status" defaultValue={editingItem?.status || "paid"} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        {academyMetadata?.orderStatuses?.map((s: string) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Months to Pay</label>
      <input name="monthsToPay" type="number" defaultValue="1" min="1" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Sessions Included</label>
      <input name="sessionsIncluded" type="number" defaultValue={editingItem?.sessionsIncluded || ""} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setPaymentPlayerId(''); setPaymentPlayerSearch(''); setShowAddPayment(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Payment</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddSupplier && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Supplier</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddSupplier(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddSupplier} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input name="firstName" defaultValue={editingItem?.firstName} placeholder="First Name" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                  <input name="lastName" defaultValue={editingItem?.lastName} placeholder="Last Name" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input name="phone" defaultValue={editingItem?.phone} placeholder="Phone" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                  <select 
                    name="type" 
                    defaultValue={editingItem?.type} 
                    required 
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                  >
                    <option value="" disabled>Supplier Type</option>
                    {academyMetadata?.supplierTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <input name="address" defaultValue={editingItem?.address} placeholder="Address" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                
                <div className="space-y-2">
                  <label className="text-sm font-bold flex items-center justify-between">
                    Item Types Provided
                    <p className="text-[10px] text-zinc-500 normal-case font-normal">Add types like Jerseys, Balls, etc.</p>
                  </label>
                  <div className="flex gap-2">
                    <select 
                      id="newItemType"
                      className={`flex-1 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="" disabled selected>Select from Merch Types</option>
                      {academyMetadata?.merchTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <button 
                      type="button"
                      onClick={() => {
                        const val = (document.getElementById('newItemType') as HTMLSelectElement).value;
                        if(val && !supplierItems.includes(val)) {
                          setSupplierItems([...supplierItems, val]);
                        }
                      }}
                      className="p-3 bg-zinc-800 text-white rounded-xl"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {supplierItems.map(item => (
                      <div key={item} className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 text-blue-500 rounded-lg text-sm font-bold">
                        {item}
                        <button type="button" onClick={() => setSupplierItems(supplierItems.filter(i => i !== item))}><X size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>

                <button type="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl">Save Supplier</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddMerch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Add Merchandise Products</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddMerch(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="mb-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-widest text-zinc-500">Main Supplier</label>
                  <select 
                    value={merchSupplierId}
                    onChange={(e) => setMerchSupplierId(e.target.value)}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                  >
                    <option value="">Select Supplier...</option>
                    {activeSuppliers.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                  </select>
                </div>
              </div>

              <form onSubmit={handleAddMerch} className="space-y-6">
                 <div className="flex justify-between items-center">
                   <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500">Product List</h3>
                   <button 
                     type="button" 
                     onClick={() => setMerchItems([...merchItems, {name: '', type: 'kit', wholesalePrice: 0, price: 0}])}
                     className="text-xs font-bold text-orange-500 flex items-center gap-1"
                   >
                     <Plus size={14} /> Add Product
                   </button>
                 </div>

                 {merchItems.map((item, index) => (
                    <div key={index} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700' : 'bg-zinc-50 border-zinc-200'} space-y-4 relative`}>
                       {merchItems.length > 1 && (
                         <button 
                           type="button" 
                           onClick={() => setMerchItems(merchItems.filter((_, i) => i !== index))}
                           className="absolute top-2 right-2 p-1 text-zinc-400 hover:text-red-500"
                         >
                           <Trash2 size={16} />
                         </button>
                       )}
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Product Name</label>
                            <input 
                              placeholder="e.g. Home Jersey 2024" 
                              value={item.name} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].name = e.target.value;
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Category / Type</label>
                            <select 
                              value={item.type} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].type = e.target.value;
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            >
                               {academyMetadata?.merchTypes?.map((t: string) => (
                                 <option key={t} value={t}>{t}</option>
                               ))}
                            </select>
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Wholesale Cost</label>
                            <input 
                              type="number"
                              value={item.wholesalePrice} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].wholesalePrice = Number(e.target.value);
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Selling Price</label>
                            <input 
                              type="number"
                              value={item.price} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].price = Number(e.target.value);
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                       </div>
                    </div>
                 ))}
                 <button type="submit" disabled={!merchSupplierId} className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all">Save Products</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddPurchase && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Record'} Purchase</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddPurchase(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddPurchase} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Supplier</label>
                    <select 
                      name="supplierId" 
                      value={purchaseSupplierId} 
                      onChange={(e) => setPurchaseSupplierId(e.target.value)}
                      required 
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="">Select Supplier...</option>
                    {activeSuppliers.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Merchandise Item</label>
                    <select 
                      name="merchandiseId" 
                      value={purchaseMerchId}
                      onChange={(e) => setPurchaseMerchId(e.target.value)}
                      required 
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="">Select Item...</option>
                      {merchandise.filter(m => (purchaseSupplierId ? m.supplierId === purchaseSupplierId : true)).map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date</label>
                    <input 
                      name="purchaseDate" 
                      type="date" 
                      defaultValue={new Date().toISOString().split('T')[0]} 
                      required 
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500">Purchase Items</h3>
                    <button type="button" onClick={() => setPurchaseItems([...purchaseItems, { size: '', color: '', quantity: 1, cost: 0 }])} className="text-xs font-bold text-orange-500 flex items-center gap-1"><Plus size={14} /> Add Line</button>
                  </div>
                  
                  <div className="space-y-3">
                    {purchaseItems.map((item, index) => (
                      <div key={index} className="flex gap-3">
                        <input 
                          placeholder="Size (e.g., S, M, L)" 
                          value={item.size} 
                          required
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].size = e.target.value;
                            setPurchaseItems(newItems);
                          }}
                          className={`flex-1 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        <input 
                          placeholder="Color (Optional)" 
                          value={item.color} 
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].color = e.target.value;
                            setPurchaseItems(newItems);
                          }}
                          className={`flex-1 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        <input 
                          type="number" 
                          placeholder="Qty" 
                          required
                          value={item.quantity} 
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].quantity = Number(e.target.value);
                            setPurchaseItems(newItems);
                          }}
                          className={`w-24 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        <input 
                          type="number" 
                          step="0.01"
                          placeholder="Cost per item" 
                          required
                          value={item.cost} 
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].cost = Number(e.target.value);
                            setPurchaseItems(newItems);
                          }}
                          className={`w-32 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        {purchaseItems.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => {
                              const newItems = [...purchaseItems];
                              newItems.splice(index, 1);
                              setPurchaseItems(newItems);
                            }}
                            className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                          >
                            <Trash2 size={20} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 mt-4 pt-4 border-t dark:border-zinc-800">
                  <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border dark:border-zinc-800">
                    <div className="flex flex-col">
                      <label className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-1">Amount Paid to Supplier</label>
                      <input 
                        type="number" 
                        step="0.01"
                        value={purchaseAmountPaid} 
                        onChange={(e) => setPurchaseAmountPaid(Number(e.target.value))}
                        className={`w-40 p-3 text-lg font-black rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Po Cost</p>
                      <p className="text-2xl font-black text-emerald-500">
                        {userData?.currency || '$'} {purchaseItems.reduce((sum, item) => sum + (item.quantity * item.cost), 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
                  <button type="button" onClick={() => { setEditingItem(null); setShowAddPurchase(false); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: 0 }]); setPurchaseSupplierId(''); setPurchaseMerchId(''); setPurchaseAmountPaid(0); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
                  <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Purchase</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Record'} Player Order</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddOrder(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddOrder} className="space-y-6">
                {/* Player Search Section */}
                <div className="space-y-2">
                  <label className="text-sm font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Player Search</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search size={18} className="text-zinc-400" />
                    </div>
                    <input 
                      type="text"
                      placeholder="Search player name..."
                      value={orderPlayerSearch}
                      onChange={(e) => setOrderPlayerSearch(e.target.value)}
                      className={`w-full pl-10 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    />
                    {orderPlayerSearch && !orderPlayerId && (
                      <div className={`absolute z-10 w-full mt-1 border rounded-xl shadow-xl overflow-hidden ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                        {activePlayers.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(orderPlayerSearch.toLowerCase())).slice(0, 5).map(p => (
                          <div 
                            key={p.id}
                            onClick={() => {
                              setOrderPlayerId(p.id);
                              setOrderPlayerSearch(`${p.firstName} ${p.lastName}`);
                            }}
                            className={`p-3 cursor-pointer hover:bg-blue-500 hover:text-white transition-colors flex justify-between items-center`}
                          >
                            <span className="font-bold">{p.firstName} {p.lastName}</span>
                            <span className="text-[10px] uppercase font-black opacity-60">{p.ageCategory}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Order Items</h3>
                    <button 
                      type="button" 
                      onClick={() => setOrderItems([...orderItems, { merchandiseId: '', size: '', color: '', quantity: 1, cost: 0, isPrinting: false, printingCost: 0, printingDetails: '' }])}
                      className="text-xs font-bold text-orange-500 flex items-center gap-1"
                    >
                      <Plus size={14} /> Add Product
                    </button>
                  </div>

                  {orderItems.map((item, index) => {
                    const merch = merchandise.find(m => m.id === item.merchandiseId);
                    const sizes = merch?.inventory ? Object.keys(merch.inventory) : [];
                    const colors = (merch?.inventory && item.size) ? Object.keys(merch.inventory[item.size] || {}) : [];
                    
                    return (
                      <div key={index} className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-800/30 border-zinc-700/50' : 'bg-zinc-50 border-zinc-200'} space-y-4 relative`}>
                        {orderItems.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => setOrderItems(orderItems.filter((_, i) => i !== index))}
                            className="absolute top-4 right-4 text-zinc-400 hover:text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Product</label>
                            <select 
                              value={item.merchandiseId}
                              onChange={(e) => {
                                const newId = e.target.value;
                                const m = merchandise.find(i => i.id === newId);
                                const newItems = [...orderItems];
                                newItems[index] = { ...newItems[index], merchandiseId: newId, cost: m?.price || 0, size: '', color: '' };
                                setOrderItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            >
                              <option value="">Select Item...</option>
                              {merchandise.map(m => <option key={m.id} value={m.id}>{m.name} - {m.price} {userData?.currency}</option>)}
                            </select>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold uppercase text-zinc-500">Size</label>
                              <select 
                                value={item.size}
                                onChange={(e) => {
                                  const newItems = [...orderItems];
                                  newItems[index].size = e.target.value;
                                  newItems[index].color = ''; // reset color when size changes
                                  setOrderItems(newItems);
                                }}
                                className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                              >
                                <option value="">Size...</option>
                                {sizes.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold uppercase text-zinc-500">Color</label>
                              <select 
                                value={item.color}
                                onChange={(e) => {
                                  const newItems = [...orderItems];
                                  newItems[index].color = e.target.value;
                                  setOrderItems(newItems);
                                }}
                                className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                              >
                                <option value="">Color...</option>
                                {colors.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Quantity</label>
                            <input 
                              type="number"
                              value={item.quantity}
                              min="1"
                              onChange={(e) => {
                                const newItems = [...orderItems];
                                newItems[index].quantity = Math.max(1, Number(e.target.value));
                                setOrderItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Unit Price</label>
                            <input 
                              type="number"
                              value={item.cost}
                              onChange={(e) => {
                                const newItems = [...orderItems];
                                newItems[index].cost = Number(e.target.value);
                                setOrderItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Total</label>
                            <div className={`w-full p-2.5 rounded-lg border text-sm font-bold flex items-center ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-100 border-zinc-200'}`}>
                              {(item.cost * item.quantity + (item.isPrinting ? item.printingCost : 0)).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-500/10">
                          <label className="flex items-center gap-2 cursor-pointer mb-2">
                            <input 
                              type="checkbox"
                              checked={item.isPrinting}
                              onChange={(e) => {
                                const newItems = [...orderItems];
                                newItems[index].isPrinting = e.target.checked;
                                setOrderItems(newItems);
                              }}
                              className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-600">Enable Printing</span>
                          </label>

                          {item.isPrinting && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 animate-in fade-in duration-200">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase text-zinc-400">Jersey Number</label>
                                <div className="flex flex-col gap-1">
                                  <input 
                                    placeholder="#"
                                    value={item.jerseyNumber}
                                    onChange={(e) => {
                                      const newItems = [...orderItems];
                                      newItems[index].jerseyNumber = e.target.value;
                                      setOrderItems(newItems);
                                    }}
                                    className={`w-full p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                                  />
                                  {orderPlayerId && (
                                    <div className="text-[8px] text-zinc-500 leading-tight">
                                      {(() => {
                                        const player = allPlayers.find(p => p.id === orderPlayerId);
                                        const teamPlayers = allPlayers.filter(p => player && p.teamId === player.teamId && p.id !== player.id);
                                        const takenNumbers = teamPlayers.map(p => (p as any).jerseyNumber).filter(Boolean);
                                        return takenNumbers.length > 0 ? `Taken in team: ${[...new Set(takenNumbers)].join(', ')}` : 'No numbers taken in team';
                                      })()}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase text-zinc-400">Printing Cost</label>
                                <input 
                                  type="number"
                                  value={item.printingCost}
                                  onChange={(e) => {
                                    const newItems = [...orderItems];
                                    newItems[index].printingCost = Number(e.target.value);
                                    setOrderItems(newItems);
                                  }}
                                  className={`w-full p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase text-zinc-400">Printing Details</label>
                                <textarea 
                                  placeholder="Name, Family name, etc..."
                                  value={item.printingDetails}
                                  onChange={(e) => {
                                    const newItems = [...orderItems];
                                    newItems[index].printingDetails = e.target.value;
                                    setOrderItems(newItems);
                                  }}
                                  className={`w-full p-2 rounded-lg border text-sm font-medium ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} h-9 resize-none`}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-6 border-t border-zinc-500/20">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-sm font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Order Total</span>
                    <span className="text-2xl font-black text-orange-500">
                      {orderItems.reduce((acc, item) => acc + (item.cost * item.quantity + (item.isPrinting ? item.printingCost : 0)), 0).toFixed(2)} {userData?.currency}
                    </span>
                  </div>
                  <button 
                    type="submit" 
                    disabled={!orderPlayerId || isFormSaving} 
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    {isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                    Record Order
                  </button>
                </div>
              </form> 
            </div>
          </div>
        </div>
      )}

      {showAddStaff && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Staff</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddStaff(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddStaff} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date of Birth</label>
      <input type="date" name="dob" defaultValue={editingItem?.dob} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Phone</label>
      <input name="phone" defaultValue={editingItem?.phone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2 lg:col-span-3">
      <label className="text-sm font-medium">Roles</label>
      <div className="flex flex-wrap gap-2">
        {academyMetadata?.staffRoles?.map((r: string) => (
          <label key={r} className="flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
            <input type="checkbox" name="roles" value={r} defaultChecked={editingItem?.roles?.includes(r) || editingItem?.role === r} className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
            <span>{r}</span>
          </label>
        ))}
      </div>
    </div>
    <div className="space-y-2 lg:col-span-3">
      <label className="text-sm font-medium">Branch Assignments (Leave empty for all branches)</label>
      <div className="flex flex-wrap gap-2">
        {activeBranches.map(b => (
          <label key={b.id} className="flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
            <input type="checkbox" name="branchIds" value={b.id} defaultChecked={editingItem?.branchIds?.includes(b.id) || editingItem?.branchId === b.id} className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
            <span>{b.name}</span>
          </label>
        ))}
      </div>
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddStaff(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Staff</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddMeeting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md rounded-xl p-6 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'}`}>
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Online Meeting' : 'Schedule Online Meeting'}</h2>
            <form onSubmit={handleAddMeeting} className="space-y-4">
              <input 
                name="title" 
                placeholder="Meeting Title" 
                required 
                defaultValue={editingItem?.title}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  name="date" 
                  type="date" 
                  required 
                  defaultValue={editingItem?.date}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
                <input 
                  name="time" 
                  type="time" 
                  required 
                  defaultValue={editingItem?.time}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
              </div>
              <input 
                name="link" 
                type="url" 
                placeholder="Google Meet / Zoom Link" 
                required 
                defaultValue={editingItem?.link}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              
              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => { setShowAddMeeting(false); setEditingItem(null); }} 
                  className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold`}
                >
                  {editingItem ? 'Save Changes' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddSeminar && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md rounded-xl p-6 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'}`}>
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Seminar' : 'Schedule Seminar'}</h2>
            <form onSubmit={handleAddSeminar} className="space-y-4">
              <input 
                name="title" 
                placeholder="Seminar Title" 
                required 
                defaultValue={editingItem?.title}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              <textarea 
                name="description" 
                placeholder="Seminar Description" 
                required 
                defaultValue={editingItem?.description}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} h-24`} 
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  name="date" 
                  type="date" 
                  required 
                  defaultValue={editingItem?.date}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
                <input 
                  name="time" 
                  type="time" 
                  required 
                  defaultValue={editingItem?.time}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
              </div>
              <input 
                name="location" 
                placeholder="Location" 
                required 
                defaultValue={editingItem?.location}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              
              <div className="space-y-2">
                <label className="block text-sm font-medium opacity-70">Add Coaches</label>
                <input 
                  type="text" 
                  placeholder="Search coaches..." 
                  value={seminarCoachSearch}
                  onChange={e => setSeminarCoachSearch(e.target.value)}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
                {seminarCoachSearch && (
                  <div className={`max-h-40 overflow-y-auto rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}>
                    {activeCoaches.filter(c => 
                      !selectedSeminarCoachIds.includes(c.id) && 
                      (`${c.firstName} ${c.lastName}`.toLowerCase().includes(seminarCoachSearch.toLowerCase()))
                    ).map(c => (
                      <div key={c.id} className="flex justify-between items-center p-2 hover:bg-zinc-500/10 cursor-pointer" onClick={() => {
                        setSelectedSeminarCoachIds([...selectedSeminarCoachIds, c.id]);
                        setSeminarCoachSearch('');
                      }}>
                        <span>{c.firstName} {c.lastName}</span>
                        <Plus size={16} />
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedSeminarCoachIds.map(id => {
                    const c = activeCoaches.find(coach => coach.id === id);
                    if (!c) return null;
                    return (
                      <div key={id} className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
                        {c.firstName} {c.lastName}
                        <button type="button" onClick={() => setSelectedSeminarCoachIds(selectedSeminarCoachIds.filter(pid => pid !== id))}><X size={12} /></button>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => { setShowAddSeminar(false); setEditingItem(null); setSelectedSeminarCoachIds([]); setSeminarCoachSearch(''); }} 
                  className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold`}
                >
                  {editingItem ? 'Save Changes' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddWhatsAppGroup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`w-full max-w-lg rounded-3xl p-6 ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white shadow-2xl overflow-hidden'}`}>
            <h2 className="text-2xl font-black mb-1">{editingItem ? 'Edit' : 'New'} WhatsApp Group</h2>
            <p className="text-xs text-zinc-500 uppercase font-black mb-6 tracking-widest">Broadcasting Management</p>
            <form onSubmit={handleAddWhatsAppGroup} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Group Name</label>
                <input name="name" defaultValue={editingItem?.name} placeholder="e.g. U14 WhatsApp Group" required className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Invite Link</label>
                <input name="link" defaultValue={editingItem?.link} placeholder="https://chat.whatsapp.com/..." required className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Description (Internal)</label>
                <input name="description" defaultValue={editingItem?.description} placeholder="Group purpose..." className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Link to Branches</label>
                  <div className={`p-4 rounded-xl border max-h-32 overflow-y-auto ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                    {activeBranches.map(b => (
                      <label key={b.id} className="flex items-center gap-2 py-1 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={teamBranchIds?.includes(b.id)} 
                          onChange={e => setTeamBranchIds(prev => e.target.checked ? [...(prev || []), b.id] : (prev || []).filter(id => id !== b.id))}
                          className="rounded border-zinc-300 bg-zinc-900 text-orange-500 focus:ring-orange-500"
                        />
                        <span className="text-xs font-bold">{b.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Link to Teams</label>
                  <div className={`p-4 rounded-xl border max-h-32 overflow-y-auto ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                    {activeTeams.map(t => (
                      <label key={t.id} className="flex items-center gap-2 py-1 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={teamPlayerIds?.includes(t.id)} 
                          onChange={e => setTeamPlayerIds(prev => e.target.checked ? [...(prev || []), t.id] : (prev || []).filter(id => id !== t.id))}
                          className="rounded border-zinc-300 bg-zinc-900 text-blue-500 focus:ring-blue-500"
                        />
                        <span className="text-xs font-bold">{t.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button type="button" onClick={() => { setShowAddWhatsAppGroup(false); setEditingItem(null); setTeamBranchIds([]); setTeamPlayerIds([]); }} className={`flex-1 p-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500'}`}>Cancel</button>
                <button type="submit" className={`flex-1 p-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all text-white ${colorMap[activeButtonColor]}`}>Save Group</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {broadcastTarget && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-lg flex items-center justify-center z-[100] p-4">
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className={`w-full max-w-md rounded-[40px] p-6 ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white shadow-2xl'}`}>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-2xl font-black tracking-tight">WhatsApp Broadcast</h3>
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Notification Preview</p>
                </div>
                <button onClick={() => setBroadcastTarget(null)} className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-red-500 transition-colors"><X size={20} /></button>
              </div>

              <div className="space-y-6">
                <div className={`p-6 rounded-3xl border-2 border-dashed ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                   <p className="text-xs text-zinc-400 font-bold uppercase mb-4 tracking-tighter">Message Content</p>
                   <div className="space-y-2">
                     <p className="font-black text-lg text-green-500">{broadcastTarget.title}</p>
                     <p className="text-sm dark:text-zinc-300 font-medium whitespace-pre-wrap">{broadcastTarget.details}</p>
                     {broadcastTarget.link && <p className="text-xs text-blue-500 font-black italic break-all mt-3">🔗 {broadcastTarget.link}</p>}
                   </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest ml-1 mb-2">Filters</p>
                  <div className="flex items-center justify-between px-1 mb-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        onChange={(e) => setBroadcastShowAll(e.target.checked)}
                        checked={broadcastShowAll}
                        className="rounded border-zinc-800 bg-zinc-900"
                      />
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Show all groups</span>
                    </label>
                    <button 
                      onClick={() => {
                        const filtered = allWhatsAppGroups.filter(g => {
                          if (broadcastShowAll) return true;
                          if (broadcastTarget.branchIds?.length || broadcastTarget.teamIds?.length) {
                             const matchBranch = (g.linkedBranches || []).some(id => broadcastTarget.branchIds?.includes(id));
                             const matchTeam = (g.linkedTeams || []).some(id => broadcastTarget.teamIds?.length && (broadcastTarget.teamIds || []).includes(id));
                             return matchBranch || matchTeam;
                          }
                          return true;
                        });
                        setSelectedBroadcastGroups(filtered.map(g => g.id));
                      }}
                      className="text-[10px] font-black uppercase text-blue-500 hover:underline"
                    >
                      Select All
                    </button>
                  </div>

                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">Select Active Channels</p>
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-2 mt-2">
                    {allWhatsAppGroups
                      .filter(g => {
                        if (broadcastShowAll) return true;
                        // If broadcast has specific targets, match them
                        if (broadcastTarget.branchIds?.length || broadcastTarget.teamIds?.length) {
                           const matchBranch = (g.linkedBranches || []).some(id => broadcastTarget.branchIds?.includes(id));
                           const matchTeam = (g.linkedTeams || []).some(id => broadcastTarget.teamIds?.length && (broadcastTarget.teamIds || []).includes(id));
                           // Note: teamIds might be a single string or array depend on where it comes from
                           // In our handlers we pass arrays.
                           return matchBranch || matchTeam;
                        }
                        return true; 
                      })
                      .map(group => (
                        <div 
                          key={group.id}
                          className={`w-full p-3 rounded-xl flex items-center justify-between transition-all group border ${selectedBroadcastGroups.includes(group.id) ? 'border-green-500/50 bg-green-500/5' : isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}
                        >
                          <div className="flex items-center gap-3">
                            <input 
                              type="checkbox" 
                              checked={selectedBroadcastGroups.includes(group.id)}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedBroadcastGroups([...selectedBroadcastGroups, group.id]);
                                else setSelectedBroadcastGroups(selectedBroadcastGroups.filter(id => id !== group.id));
                              }}
                              className="rounded border-zinc-800 bg-zinc-900 text-green-500"
                            />
                            <div className="flex flex-col">
                              <span className="font-bold text-sm tracking-tight">{group.name}</span>
                              {group.description && <span className="text-[10px] opacity-50 truncate max-w-[150px]">{group.description}</span>}
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              const message = `${broadcastTarget.title}\n\n${broadcastTarget.details}${broadcastTarget.link ? `\n\nLink: ${broadcastTarget.link}` : ''}`;
                              navigator.clipboard.writeText(message);
                              
                              let waLink = group.link;
                              if (!waLink) {
                                waLink = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
                                toast.success('Select the target group(s) in WhatsApp to share the pre-filled message!');
                              } else if (waLink.includes('chat.whatsapp.com')) {
                                // For group invite links, directly open the group chat. WhatsApp cannot pre-fill text for groups.
                                toast.success('Copied to clipboard! Paste the message inside the group chat.');
                                if (!waLink.startsWith('http')) waLink = 'https://' + waLink;
                              } else {
                                toast.success('Copied to clipboard! Paste it inside the chat.');
                                if (!waLink.includes('text=')) {
                                  waLink = `${waLink}${waLink.includes('?') ? '&' : '?'}text=${encodeURIComponent(message)}`;
                                }
                              }
                              window.open(waLink, '_blank');
                            }}
                            className="p-2 rounded-xl hover:bg-green-500/10 text-zinc-500 hover:text-green-500"
                          >
                            <ExternalLink size={16} />
                          </button>
                        </div>
                      ))}
                      {allWhatsAppGroups.length === 0 && (
                        <div className="text-center py-6">
                           <p className="text-sm text-zinc-500 italic">No groups found for these targets.</p>
                        </div>
                      )}
                  </div>

                  {selectedBroadcastGroups.length > 0 && (
                    <button 
                      onClick={() => {
                        const message = `${broadcastTarget.title}\n\n${broadcastTarget.details}${broadcastTarget.link ? `\n\nLink: ${broadcastTarget.link}` : ''}`;
                        navigator.clipboard.writeText(message);
                        toast.success(`Select the groups in WhatsApp to forward this message to!`);
                        
                        // Because opening multiple tabs gets blocked, and we can pre-fill the message
                        // using whatsapp's forward intent, we just open it once!
                        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
                      }}
                      className="w-full py-4 mt-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 active:scale-95 transition-all"
                    >
                      <Send size={16} /> Open WhatsApp to Broadcast
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      
      {showAddAlert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} border p-6 rounded-3xl max-w-sm w-full shadow-2xl`}
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                  <Bell size={24} />
                </div>
                <h2 className="text-xl font-bold tracking-tight">Send Push Alert</h2>
                <p className="text-sm text-zinc-500 mt-1">Broadcast an instant notification</p>
              </div>
              <button type="button" onClick={() => setShowAddAlert(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSendAlert} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Alert Type</label>
                <select value={alertForm.type} onChange={(e) => setAlertForm({...alertForm, type: e.target.value})} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                  <option value="info">General Info</option>
                  <option value="urgent">Urgent / Rained Out</option>
                  <option value="billing">Billing / Due</option>
                  <option value="system">System Notification</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Title</label>
                <input required value={alertForm.title} onChange={(e) => setAlertForm({...alertForm, title: e.target.value})} placeholder="E.g. Training Canceled" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Message</label>
                <textarea required value={alertForm.message} onChange={(e) => setAlertForm({...alertForm, message: e.target.value})} placeholder="Provide details..." rows={3} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
              </div>
              
              <button type="submit" className="w-full py-3 px-4 rounded-xl text-white font-bold transition-all relative overflow-hidden group" style={{ backgroundColor: activeButtonColor }}>
                <span className="relative z-10 flex items-center justify-center gap-2">Broadcast Alert</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
</AnimatePresence>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-sm rounded-xl shadow-xl overflow-hidden ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}>
            <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-lg font-bold text-red-500">Confirm Delete</h2>
              <button onClick={() => { setShowDeleteConfirm(false); setDeleteTarget(null); }} className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}><X size={16} /></button>
            </div>
            <div className="p-6">
              <p className="text-sm opacity-80 mb-6">Are you sure you want to delete this item? This action cannot be undone.</p>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => { setShowDeleteConfirm(false); setDeleteTarget(null); }} className={`px-4 py-2 rounded-lg text-sm font-medium ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}>Cancel</button>
                <button type="button" onClick={executeDelete} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isUpgradeModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}>
            <div className={`p-6 border-b flex justify-between items-center ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
              <h2 className="text-xl font-black tracking-tight">Upgrade Your Plan</h2>
              <button onClick={() => setIsUpgradeModalOpen(false)} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-200'}`}><X size={20} /></button>
            </div>
            <div className="p-8 overflow-y-auto space-y-6">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 rotate-3"><Rocket size={32} /></div>
                <h3 className="text-2xl font-black mb-2">Ready to take the next step?</h3>
                <p className="text-zinc-500 text-sm max-w-sm mx-auto">Your trial allows you to experience the full scale of BAM. Upgrade to a paid plan today so you never miss a beat.</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className={`p-6 rounded-2xl border-2 transition-all cursor-pointer ${isDarkMode ? 'border-zinc-800 hover:border-zinc-700 bg-zinc-950' : 'border-zinc-200 hover:border-blue-500 bg-white'}`}>
                   <h4 className="font-bold text-lg mb-1">Pro Plan</h4>
                   <p className="text-sm text-zinc-500 mb-4">£249 / month</p>
                   <ul className="text-xs space-y-2 mb-6">
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Up to 500 Players</li>
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Advanced Reports</li>
                   </ul>
                   <button type="button" className="block text-center w-full py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700">Select Pro</button>
                 </div>
                 <div className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative ${isDarkMode ? 'border-zinc-800 border-zinc-700 bg-zinc-950' : 'border-zinc-200 hover:border-zinc-300 bg-zinc-50'}`}>
                   <h4 className="font-bold text-lg mb-1">Elite Plan</h4>
                   <p className="text-sm text-zinc-500 mb-4">£499 / month</p>
                   <ul className="text-xs space-y-2 mb-6">
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Unlimited Players</li>
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Priority Support</li>
                   </ul>
                   <button type="button" className="block text-center w-full py-2 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-zinc-800">Contact Sales</button>
                 </div>
              </div>
            </div>
            <div className={`p-4 border-t text-center ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-100 bg-zinc-50'}`}>
               <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Secure checkout via Stripe</p>
            </div>
          </div>
        </div>
      )}

      {showDemoDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-sm rounded-xl shadow-xl overflow-hidden ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}>
            <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-lg font-bold text-red-500">Remove Demo Data</h2>
              <button onClick={() => setShowDemoDeleteConfirm(false)} className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}><X size={16} /></button>
            </div>
            <div className="p-6">
              <p className="text-sm opacity-80 mb-6">Are you sure you want to remove all demo data? This will delete all records in your academy.</p>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowDemoDeleteConfirm(false)} className={`px-4 py-2 rounded-lg text-sm font-medium ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}>Cancel</button>
                <button type="button" onClick={() => { removeDemoData(); setShowDemoDeleteConfirm(false); }} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium">Remove All</button>
              </div>
            </div>
          </div>
        </div>
      )}
</>
);
}