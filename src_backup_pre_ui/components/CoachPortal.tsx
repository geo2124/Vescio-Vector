import React, { useState, useEffect, lazy, Suspense } from 'react';
import { useFirebase } from '../contexts/FirebaseContext';
import { collection, query, onSnapshot, doc, where, getDoc, limit, getDocs, serverTimestamp, setDoc as firestoreSetDoc, updateDoc as firestoreUpdateDoc, addDoc as firestoreAddDoc, deleteDoc as firestoreDeleteDoc } from 'firebase/firestore';
import { db, auth, storage } from '../firebase';
import { signOut, updatePassword } from 'firebase/auth';
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { MapPin, Calendar, Users, Clock, ArrowLeft, Check, X, AlertCircle, Trophy, User, Plus, FileText, ChevronRight, LogOut, DollarSign, ChevronDown, Award, TrendingUp, CheckCircle2, Settings, ClipboardList, Send, Save, Trash, Search, Filter, Youtube, ExternalLink, Phone, Shield, FileCheck, Edit2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { PracticePlanService } from '../services/practicePlanService';
import { setDoc, updateDoc, addDoc, deleteDoc } from '../utils/audit';
import { AcademyPracticePlan, PracticePlanSection } from '../types';

const AcademyCalendar = lazy(() => import('./AcademyCalendar').then(m => ({ default: m.AcademyCalendar })));
const TacticalBoard = lazy(() => import('./TacticalBoard').then(m => ({ default: m.TacticalBoard })));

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
  authInfo: any;
}

const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {},
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  // We don't always want to throw in partial views, but for AIS debugging we should
  throw new Error(JSON.stringify(errInfo));
};

import { useNavigate } from 'react-router-dom';
import { BAM_VERSION } from './BAMLogo';
import { useAcademyData } from '../contexts/AcademyDataContext';

import { Coach, Team, Player, ClassSession, AcademyGame, Attendance, Payment } from '../types/academy';

export const CoachPortal: React.FC = () => {
  const { userData, isAuthReady } = useFirebase();
  const navigate = useNavigate();
  const { 
    allClasses, 
    academyGames, 
    allTeams, 
    allBranches, 
    allPlayers, 
    attendances: globalAttendances, 
    allPayments, 
    coachPayments: globalCoachPayments 
  } = useAcademyData();

  const isCoach = userData?.role === 'coach' || userData?.role === 'assistant_coach';
  
  const classes = isCoach ? allClasses.filter(c => userData?.teamIds?.includes(c.teamId)) : allClasses;
  const games = isCoach ? academyGames.filter(g => userData?.teamIds?.includes(g.teamId)) : academyGames;
  const teams = isCoach ? allTeams.filter(t => userData?.teamIds?.includes(t.id)) : allTeams;
  const branches = allBranches.filter(b => !b.isArchived);
  const players = isCoach ? allPlayers.filter(p => userData?.teamIds?.includes(p.teamId)) : allPlayers;
  const attendances = globalAttendances;
  const payments = allPayments;
  const coachPayments = globalCoachPayments.filter(p => p.coachId === coachDetails?.id);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [coachDetails, setCoachDetails] = useState<any>(null);
  const [branding, setBranding] = useState<any>(null);
  const [appearance, setAppearance] = useState<any>(null);
  const [sport, setSport] = useState<'football' | 'basketball' | 'martial_arts'>('football');
  const [academyMetadata, setAcademyMetadata] = useState<any>({});
  const [activeTab, setActiveTab] = useState<'schedule' | 'calendar' | 'games' | 'docs' | 'practice_plans' | 'profile'>('calendar');
  const [isFormSaving, setIsFormSaving] = useState(false);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [practicePlans, setPracticePlans] = useState<AcademyPracticePlan[]>([]);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AcademyPracticePlan | null>(null);
  const [planForm, setPlanForm] = useState<{
    teamId: string;
    sessionDate: string;
    objective: string;
    duration: number;
    sections: PracticePlanSection[];
    notes: string;
  }>({
    teamId: '',
    sessionDate: new Date().toISOString().split('T')[0],
    objective: '',
    duration: 60,
    sections: [{ title: 'Warm-up', content: '' }],
    notes: ''
  });
  
  // Filters for Practice Plans
  const [planFilterTeam, setPlanFilterTeam] = useState('');
  const [planFilterStatus, setPlanFilterStatus] = useState('');
  const [planFilterDate, setPlanFilterDate] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [selectedSession, setSelectedSession] = useState<ClassSession | AcademyGame | null>(null);
  const [selectedGame, setSelectedGame] = useState<AcademyGame | null>(null);
  const [showAddGame, setShowAddGame] = useState(false);
  const [gameType, setGameType] = useState('Friendly');
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [technicalFiles, setTechnicalFiles] = useState<any[]>([]);
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Pagination states
  const [gamesPage, setGamesPage] = useState(1);
  const [plansPage, setPlansPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const ITEMS_PER_PAGE = 20;

  useEffect(() => {
    if (coachDetails && coachDetails.portalAccess && !coachDetails.isGmailAuth && !coachDetails.passwordChanged) {
      setShowPasswordChangeModal(true);
    }
  }, [coachDetails]);

  const handleMandatoryPasswordChange = async () => {
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsChangingPassword(true);
    try {
      // 1. Update Firebase Auth password
      // Since the coach is already logged in, we can update the user directly
      const user = auth.currentUser;
      if (user) {
        await updatePassword(user, newPassword);
      } else {
        throw new Error('No authenticated user found');
      }

      // 2. Update coachDetails in Firestore
      await updateDoc(doc(db, 'academyCoaches', coachDetails.id), {
        password: newPassword,
        passwordChanged: true,
        updatedAt: serverTimestamp()
      });

      toast.success('Password updated successfully');
      setShowPasswordChangeModal(false);
    } catch (error: any) {
      console.error('Password change error:', error);
      toast.error(error.message || 'Failed to update password');
    } finally {
      setIsChangingPassword(false);
    }
  };
  
  // Tab variants
  const tabVariants: any = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
  };

  // Card variants
  const containerVariants = {
    animate: { transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 }
  };
  
  // Analytics state
  const [analyticsStartDate, setAnalyticsStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay()); // start of week
    return d.toISOString().split('T')[0];
  });
  const [analyticsEndDate, setAnalyticsEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + 6); // end of week
    return d.toISOString().split('T')[0];
  });

  useEffect(() => {
    if (!appearance) return;

    let style = document.getElementById('academy-theme-vars-coach');
    if (!style) {
      style = document.createElement('style');
      style.id = 'academy-theme-vars-coach';
      document.head.appendChild(style);
    }
    
    // Provide defaults similar to AcademyPage
    const theme = {
      primary: '#2563eb',
      accent: '#d97706',
    };

    const radiusMap: Record<string, string> = {
      'none': '0',
      'sm': '0.25rem',
      'md': '0.5rem',
      'lg': '1rem',
      'xl': '1.5rem',
      '2xl': '2rem',
    };

    const pxMap: Record<string, string> = {
      'compact': '0.75rem',
      'comfortable': '1rem',
      'spacious': '1.5rem',
    };

    const pyMap: Record<string, string> = {
      'compact': '0.5rem',
      'comfortable': '1rem',
      'spacious': '1.5rem',
    };

    style.innerHTML = `
      :root {
        --academy-primary: ${appearance.primaryColorLight || theme.primary};
        --academy-primary-dark: ${appearance.primaryColorDark || theme.primary};
        --academy-accent: ${appearance.accentColorLight || theme.accent};
        --academy-accent-dark: ${appearance.accentColorDark || theme.accent};
        
        --radius-card: ${radiusMap[appearance.cardRadius] || '0.75rem'};
        --density-px: ${pxMap[appearance.density] || '1rem'};
        --density-py: ${pyMap[appearance.density] || '1rem'};
      }
    `;
  }, [appearance]);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    console.log('CoachPortal: Checking auth setup', { isAuthReady, userData });
    if (!isAuthReady) {
      console.log('CoachPortal: firebase auth not ready, skipping fetch');
      return;
    }
    if (!userData) {
      console.log('CoachPortal: userData not available, skipping fetch');
      return;
    }
    
    console.log('CoachPortal: auth ready, initializing queries', { uid: userData.uid, role: userData.role });
    const isCoach = userData.role === 'coach';

    // Query by email to support legacy coaches whose document ID is not their email
    const unsubCoachDetails = onSnapshot(query(collection(db, 'academyCoaches'), where('customerId', '==', userData?.customerId || 'none'), where('email', '==', userData.email || userData.uid)), (snap) => {
      if (!snap.empty) {
        setCoachDetails({ ...snap.docs[0].data(), id: snap.docs[0].id });
      } else {
        // Fallback: try by document ID just in case
        getDoc(doc(db, 'academyCoaches', userData.uid)).then(docSnap => {
          if (docSnap.exists()) {
            setCoachDetails({ ...docSnap.data(), id: docSnap.id });
          }
        });
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academyCoaches'));

    // Fetch metadata for settings (try doc ID first then query)
    const settingsDocRef = doc(db, 'academySettings', userData.customerId);
    const unsubSettings = onSnapshot(settingsDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const settings = docSnap.data();
        setAcademyMetadata(settings);
        setBranding(settings.branding);
        setAppearance(settings.appearance);
        if (settings.sport) setSport(settings.sport);
      } else {
        // Fallback to query
        const qSettings = query(collection(db, 'academySettings'), where('customerId', '==', userData.customerId));
        getDocs(qSettings).then(snap => {
          if (!snap.empty) {
            const settings = snap.docs[0].data();
            setAcademyMetadata(settings);
            setBranding(settings.branding);
            setAppearance(settings.appearance);
            if (settings.sport) setSport(settings.sport);
          }
        });
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academySettings'));

    // Fetch Technical Files for curriculum usage
    const qTechFiles = query(collection(db, 'technicalFiles'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubTechFiles = onSnapshot(qTechFiles, (snap) => {
      setTechnicalFiles(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'technicalFiles'));

    // Fetch practice plans
    console.log('CoachPortal: initializing practice plans query', { coachId: userData.uid });
    const qPracticePlans = query(collection(db, 'academyPracticePlans'), where('customerId', '==', userData?.customerId || 'none'), where('coachId', '==', userData.uid));
    const unsubPracticePlans = onSnapshot(qPracticePlans, (snap) => {
      console.log('CoachPortal: practice plans updated', snap.size);
      setPracticePlans(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyPracticePlan)));
    }, (error) => {
      console.error('CoachPortal: practice plans query error', error);
      handleFirestoreError(error, OperationType.GET, 'academyPracticePlans');
    });

    const qNotifications = query(collection(db, 'academyNotifications'), where('customerId', '==', userData?.customerId || 'none'), where('userId', '==', userData.uid));
    const unsubNotifications = onSnapshot(qNotifications, (snap) => {
      setNotifications(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academyNotifications'));

    return () => {
      unsubCoachDetails();
      unsubSettings();
      unsubTechFiles();
      unsubPracticePlans();
      unsubNotifications();
    };
  }, [userData]);

  useEffect(() => {
    if (!userData?.customerId) return;

    // We need a separate effect for submissions to react to coachDetails
    if (coachDetails?.id) {
      console.log('CoachPortal: fetching submissions for coach', coachDetails.id);
      const qSubmissions = query(
        collection(db, 'academySubmissions'), 
        where('customerId', '==', userData.customerId), 
        where('coachId', '==', coachDetails.id)
      );
      const unsub = onSnapshot(qSubmissions, (snap) => {
        setSubmissions(snap.docs.map(d => ({ ...d.data(), id: d.id })));
      }, (error) => handleFirestoreError(error, OperationType.GET, 'academySubmissions'));
      return () => unsub();
    }
  }, [userData?.customerId, coachDetails?.id]);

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

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission || !replyContent.trim()) return;

    try {
      await updateDoc(doc(db, 'academySubmissions', selectedSubmission.id), {
        status: 'completed',
        reply: replyContent,
        content: selectedSubmission.content,
        replyDate: new Date().toISOString()
      });
      
      toast.success('Reply submitted successfully');
      setSelectedSubmission(null);
      setShowReplyForm(false);
      setReplyContent('');
    } catch (error) {
      console.error("Error submitting reply", error);
      toast.error('Failed to submit reply');
    }
  };

  const handleSavePlan = async (isSubmit: boolean) => {
    if (!userData) return;
    if (!planForm.teamId || !planForm.sessionDate || !planForm.objective) {
      toast.error('Please fill in team, date, and objective.');
      return;
    }

    setIsFormSaving(true);
    try {
      if (editingPlan) {
        // Update existing
        const planRef = doc(db, 'academyPracticePlans', editingPlan.id);
        const updateData: any = {
          ...planForm,
          updatedAt: new Date().toISOString()
        };
        if (isSubmit) {
          updateData.status = 'submitted';
        }
        await updateDoc(planRef, updateData);
        toast.success(isSubmit ? 'Plan submitted successfully' : 'Draft updated successfully');
      } else {
        // Create new
        const newPlanId = await PracticePlanService.createPlan({
          customerId: userData?.customerId || 'none',
          coachId: userData.uid,
          ...planForm
        }, userData.uid);
        
        if (isSubmit) {
          await PracticePlanService.submitPlan(newPlanId, 'draft');
          toast.success('Plan submitted successfully');
        } else {
          toast.success('Draft saved successfully');
        }
      }
      
      setShowAddPlan(false);
      setEditingPlan(null);
      setPlanForm({
        teamId: '',
        sessionDate: new Date().toISOString().split('T')[0],
        objective: '',
        duration: 60,
        sections: [{ title: 'Warm-up', content: '' }],
        notes: ''
      });
    } catch (error) {
      console.error('Error saving plan:', error);
      toast.error('Failed to save plan');
    } finally { setIsFormSaving(false); }
  };

  const deleteDraftPlan = async (id: string, status: string) => {
    if (!window.confirm('Are you sure you want to delete this draft?')) return;
    try {
      await PracticePlanService.deletePlan(id, status);
      toast.success('Draft deleted');
    } catch (error) {
      toast.error('Cannot delete: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const handleDuplicatePlan = async (plan: AcademyPracticePlan) => {
    if (!userData) return;
    try {
      await PracticePlanService.duplicatePlan(plan, userData.uid);
      toast.success('Plan duplicated as draft');
    } catch (error) {
      toast.error('Failed to duplicate plan');
    }
  };

  const openPlanForm = (plan?: AcademyPracticePlan) => {
    if (plan) {
      setEditingPlan(plan);
      setPlanForm({
        teamId: plan.teamId,
        sessionDate: plan.sessionDate,
        objective: plan.objective,
        duration: plan.duration,
        sections: plan.sections,
        notes: plan.notes
      });
    } else {
      setEditingPlan(null);
      setPlanForm({
        teamId: teams[0]?.id || '',
        sessionDate: new Date().toISOString().split('T')[0],
        objective: '',
        duration: 60,
        sections: [{ title: 'Warm-up', content: '' }],
        notes: ''
      });
    }
    setShowAddPlan(true);
  };

  const filteredPracticePlans = practicePlans.filter(plan => {
    if (planFilterTeam && plan.teamId !== planFilterTeam) return false;
    if (planFilterStatus && plan.status !== planFilterStatus) return false;
    if (planFilterDate && plan.sessionDate !== planFilterDate) return false;
    return true;
  }).sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));

  const markAttendance = async (classId: string, playerId: string, status: 'present' | 'absent' | 'excused') => {
    if (!userData) return;
    
    const existing = attendances.find(a => a.classId === classId && a.playerId === playerId);

    if (status === 'present' && existing?.status !== 'present') {
      const paymentStatus = getPlayerPaymentStatus(playerId);
      if (paymentStatus.isExpired) {
        toast.error('Monthly payment overdue. Cannot mark attendance.');
        return;
      }
    }

    try {
      if (existing) {
        if (existing.status === status) {
          await deleteDoc(doc(db, 'academyAttendance', existing.id));
        } else {
          await updateDoc(doc(db, 'academyAttendance', existing.id), { status });
        }
      } else {
        await addDoc(collection(db, 'academyAttendance'), { customerId: userData?.customerId || 'none',  classId, playerId, status, uid: userData.uid });
      }
    } catch (error) { 
      console.error("Error marking attendance", error);
      toast.error('Failed to mark attendance');
    }
  };

  const handleAddGame = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userData) return;
    setIsFormSaving(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      const data: any = {
        customerId: userData?.customerId || 'none',
        teamId: formData.get('teamId'),
        opponentTeam: formData.get('opponentTeam'),
        gameType: formData.get('gameType') || 'Friendly',
        tournamentName: formData.get('gameType') === 'Tournament' ? formData.get('tournamentName') : '',
        location: formData.get('location'),
        date: formData.get('date'),
        time: formData.get('time'),
        status: 'pending',
        parentsApproved: false,
        uid: userData.uid
      };

      await addDoc(collection(db, 'academyGames'), data);
      setShowAddGame(false);
      toast.success('Your game proposal has been submitted successfully to the Technical Director.');
    } catch (error) {
      console.error("Error adding game", error);
      toast.error('Failed to add game');
    } finally { setIsFormSaving(false); }
  };

  const handleGameReport = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedGame) return;
    setIsFormSaving(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await updateDoc(doc(db, 'academyGames', selectedGame.id), {
        score: {
          our: Number(formData.get('ourScore')),
          opponent: Number(formData.get('opponentScore'))
        },
        report: formData.get('report'),
        status: 'completed'
      });
      setSelectedGame(null);
      toast.success('Game report submitted successfully');
    } catch (error) {
      console.error("Error submitting report", error);
      toast.error('Failed to submit game report');
    } finally { setIsFormSaving(false); }
  };

  const getDistanceInMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getSessionCoordinates = async (session: ClassSession | AcademyGame) => {
    const team = teams.find(t => t.id === session.teamId);
    let coords: {lat: number, lng: number} | null = null;
    
    const applyCoords = async (item: any) => {
      if (!item) return false;
      if (typeof item.lat === 'number' && typeof item.lng === 'number') {
        coords = { lat: item.lat, lng: item.lng };
        return true;
      }
      if (typeof item.latitude === 'number' && typeof item.longitude === 'number') {
        coords = { lat: item.latitude, lng: item.longitude };
        return true;
      }
      if (item.coordinates && typeof item.coordinates.lat === 'number' && typeof item.coordinates.lng === 'number') {
        coords = item.coordinates;
        return true;
      }
      const mapLink = item.googleMapLink || item.mapLink || item.location;
      if (typeof mapLink === 'string') {
        // Look for explicit marker location first (highest accuracy)
        const dataMatch = mapLink.match(/!3d(-?\d+\.\d+).*?!4d(-?\d+\.\d+)/);
        if (dataMatch) {
          coords = { lat: parseFloat(dataMatch[1]), lng: parseFloat(dataMatch[2]) };
          return true;
        }

        // Look for pb= embed URLs which use !2d(lng)!3d(lat) or similar
        const pbMatch = mapLink.match(/pb=.*?!(?:2d|3d)(-?\d+\.\d+).*?!(?:2d|3d)(-?\d+\.\d+)/);
        if (pbMatch) {
          // pb= format typically uses !2d(Long)!3d(Lat). Let's extract based on the identifier if possible.
          const lngMatch = mapLink.match(/!2d(-?\d+\.\d+)/);
          const latMatch = mapLink.match(/!3d(-?\d+\.\d+)/);
          if (latMatch && lngMatch) {
            coords = { lat: parseFloat(latMatch[1]), lng: parseFloat(lngMatch[1]) };
            return true;
          }
        }

        // Look for URL query parameters like q=lat,lng
        const qMatch = mapLink.match(/[?&][q|query]=(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (qMatch) {
           coords = { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };
           return true; 
        }

        // Fallback to viewport bounds which might be slightly off from marker but close
        const match = mapLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (match) {
          coords = { lat: parseFloat(match[1]), lng: parseFloat(match[2]) };
          return true;
        }

        if (mapLink.includes('maps.app.goo.gl') || mapLink.includes('goo.gl/maps')) {
          try {
            const res = await fetch(`https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(mapLink)}`);
            const text = await res.text();
            let asyncMatch = text.match(/!3d(-?\d+\.\d+).*?!4d(-?\d+\.\d+)/);
            if (!asyncMatch) asyncMatch = text.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
            if (asyncMatch) {
               coords = { lat: parseFloat(asyncMatch[1]), lng: parseFloat(asyncMatch[2]) };
               return true;
            }
          } catch(e) {
            console.error('Failed to resolve short map link', e);
          }
        }
      }
      return false;
    };

    const branchId = team?.primaryBranchId || team?.branchId;
    if (branchId) {
      const branch = branches.find(b => b.id === branchId);
      if (branch) {
        if ((session as any).courtId && Array.isArray(branch.courts)) {
          const court = branch.courts.find((c: any) => c.name === (session as any).courtId || c.id === (session as any).courtId);
          if (await applyCoords(court)) return coords;
        }
        if (await applyCoords(branch)) return coords;
      }
    }
    
    if ('location' in session) {
      if (await applyCoords(session)) return coords;
    }
    
    return null;
  };

  const handleSessionCheckIn = async (session: ClassSession | AcademyGame, isGame: boolean) => {
    if (!userData) return;
    
    const existingAttendance = session.coachAttendance || [];
    
    if (existingAttendance.some(a => a.coachId === userData.uid)) {
      toast.error('Already checked in');
      return;
    }

    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    toast.loading('Resolving session location...', { id: 'geofence' });
    const sessionCoords = await getSessionCoordinates(session);
    if (!sessionCoords) {
      toast.error('Admin Configuration Error: No valid location coordinates found for this session. Check-in blocked.', { id: 'geofence' });
      return;
    }

    toast.loading('Acquiring your location...', { id: 'geofence' });

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
      });

      const distance = getDistanceInMeters(
        position.coords.latitude, 
        position.coords.longitude, 
        sessionCoords.lat, 
        sessionCoords.lng
      );

      if (distance > 200) {
        toast.error(`Check-in failed: You are ${Math.round(distance)}m away from the assigned location (Max 200m).`, { id: 'geofence' });
        return;
      }
      toast.success('Location verified!', { id: 'geofence' });
    } catch (error: any) {
      if (error.code === 1) {
        toast.error('Location permission denied. You must allow location access to check in.', { id: 'geofence' });
      } else {
        toast.error('Failed to get your location. Please try again.', { id: 'geofence' });
      }
      return;
    }

    const sessionTimeStr = isGame ? (session as AcademyGame).time : (session as ClassSession).startTime;
    const sessionDateStr = session.date;
    
    const sessionDateTime = new Date(`${sessionDateStr}T${sessionTimeStr}`);
    const now = new Date();
    
    const diffMs = now.getTime() - sessionDateTime.getTime();
    const diffMins = Math.round(diffMs / 60000);
    
    const status: 'late' | 'on time' = diffMins > 0 ? 'late' : 'on time';
    
    const newAttendance = {
      coachId: userData.uid,
      checkInTime: now.toISOString(),
      status,
      delayMinutes: diffMins
    };

    const collectionName = isGame ? 'academyGames' : 'academyClasses';
    
    try {
      await updateDoc(doc(db, collectionName, session.id), {
        coachAttendance: [...existingAttendance, newAttendance]
      });
      
      // Update local state for immediate feedback
      if (selectedSession && selectedSession.id === session.id) {
        setSelectedSession({
          ...selectedSession,
          coachAttendance: [...existingAttendance, newAttendance]
        } as any);
      }
      if (selectedGame && selectedGame.id === session.id) {
        setSelectedGame({
          ...selectedGame,
          coachAttendance: [...existingAttendance, newAttendance]
        });
      }

      toast.success(`Checked in successfully! ${diffMins > 0 ? `You are ${diffMins} mins late.` : diffMins < 0 ? `You are ${Math.abs(diffMins)} mins early.` : 'You are right on time.'}`);
    } catch (error) {
      console.error("Error checking in", error);
      toast.error('Failed to check in');
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans selection:bg-blue-500/30 overflow-hidden">
      {/* Header */}
      <div className="flex-none bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 px-4 py-4 z-30">
        <div className="flex justify-between items-center max-w-5xl w-full mx-auto px-2">
          <div className="flex items-center gap-3">
            {userData?.role !== 'coach' && (
              <button 
                onClick={() => navigate('/app')}
                className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <div className="flex items-center gap-3">
              {branding?.lightLogo || branding?.darkLogo ? (
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-800">
                  <img src={(isDarkMode && branding.darkLogo) ? branding.darkLogo : (branding.lightLogo || branding.darkLogo)} alt="Tenant Logo" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-600/20 shrink-0">
                  {branding?.title?.[0] || 'C'}
                </div>
              )}
              <div>
                <h1 className="text-xl font-black tracking-tight">{branding?.coachPortalTitle || "Coach Portal"}</h1>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mt-0.5">
                  {userData?.name} • {userData?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-xl transition-all relative ${showNotifications ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}
              >
                <div className="flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                </div>
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute max-w-[20px] top-0 right-0 -mr-1 -mt-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white dark:border-black text-[8px] font-black text-white flex items-center justify-center z-10 p-[1px]">
                    {notifications.filter(n => !n.read).length > 9 ? '9+' : notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-40 bg-transparent"
                      onClick={() => setShowNotifications(false)}
                    />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-80 max-h-[400px] overflow-y-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center sticky top-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md z-10">
                        <h3 className="font-bold text-sm">Notifications</h3>
                        {notifications.some(n => !n.read) && (
                          <button 
                            onClick={async () => {
                              const unread = notifications.filter(n => !n.read);
                              for (const n of unread) {
                                await updateDoc(doc(db, 'academyNotifications', n.id), { read: true });
                              }
                            }}
                            className="text-[10px] uppercase font-bold text-blue-500 tracking-widest hover:text-blue-600 transition-colors"
                          >
                            Mark All Read
                          </button>
                        )}
                      </div>
                      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {notifications.length === 0 ? (
                          <div className="p-8 flex flex-col items-center justify-center text-zinc-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-2 opacity-50"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                            <span className="text-xs font-medium">All caught up!</span>
                          </div>
                        ) : (
                          notifications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(n => (
                            <div 
                              key={n.id} 
                              onClick={async () => {
                                if (!n.read) await updateDoc(doc(db, 'academyNotifications', n.id), { read: true });
                                if (n.type === 'plan') setActiveTab('practice_plans');
                                setShowNotifications(false);
                              }}
                              className={`p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer relative ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                            >
                              {!n.read && <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-500" />}
                              <div className={`pl-2`}>
                                <div className="flex justify-between items-start mb-1">
                                  <span className={`text-[10px] font-black uppercase tracking-widest ${n.type === 'plan' ? 'text-emerald-500' : 'text-zinc-500'}`}>{n.type}</span>
                                  <span className="text-[10px] text-zinc-400">{new Date(n.date).toLocaleDateString()}</span>
                                </div>
                                <h4 className={`text-xs font-bold mb-1 ${!n.read ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-700 dark:text-zinc-300'}`}>{n.title}</h4>
                                <p className="text-xs text-zinc-500 leading-snug">{n.message}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={() => setActiveTab('profile')}
              className={`p-2 rounded-xl transition-all ${activeTab === 'profile' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto relative w-full p-4 pb-12">
        <div className="max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
          {activeTab === 'calendar' && (
            <motion.div 
              key="calendar"
              variants={tabVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-2xl font-black tracking-tight">Calendar</h2>
                <div className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-bold uppercase tracking-wider">
                  {classes.length + games.length} Items
                </div>
              </div>
              
              <div className="w-full">
                <Suspense fallback={<div className="flex justify-center p-8 animate-pulse text-zinc-400">Loading Calendar Component...</div>}>
                  <AcademyCalendar 
                    isDarkMode={isDarkMode}
                    events={[
                      ...classes.map(c => ({
                        id: c.id,
                        title: c.className || 'Training',
                        date: c.sessionDate,
                        startTime: c.time,
                        endTime: '', 
                        type: 'training',
                        location: branches.find(b => b.id === c.branchId)?.name || 'Unknown Branch'
                      })),
                      ...games.map(g => ({
                        id: g.id,
                        title: `vs ${g.opponentTeam}`,
                        date: g.date,
                        startTime: g.time,
                        endTime: '',
                        type: 'game',
                        location: g.location
                      }))
                    ]}
                    onEventClick={(event) => {
                      if (event.type === 'training') {
                        const session = classes.find(c => c.id === event.id);
                        if (session) {
                          setSelectedSession(session);
                          setActiveTab('schedule');
                        }
                      } else {
                        const game = games.find(g => g.id === event.id);
                        if (game) {
                          setSelectedGame(game);
                          setActiveTab('games');
                        }
                      }
                    }}
                  />
                </Suspense>
              </div>

              <div className="space-y-4 pt-6">
                <h3 className="text-lg font-bold flex items-center gap-2"><MapPin size={18} className="text-blue-500" /> Branch Contacts</h3>
                <div className="grid grid-cols-1 gap-4">
                  {branches.map(branch => (
                    <div key={branch.id} className={`p-5 rounded-3xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100 shadow-sm'}`}>
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="font-black text-sm uppercase tracking-wider text-blue-600">{branch.name}</h4>
                        <a href={`tel:${branch.phone}`} className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 hover:scale-105 transition-transform">
                          <Phone size={18} />
                        </a>
                      </div>
                      <p className="text-[11px] font-medium text-zinc-500 mb-4">{branch.address}</p>
                      {Array.isArray(branch.courts) && branch.courts.length > 0 && (
                        <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                          {branch.courts.map((court: any) => (
                            <div key={court.id || court.name} className="flex flex-col gap-1">
                              <span className="text-[10px] font-black uppercase text-zinc-400">{court.name}</span>
                              {court.contactPerson ? (
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold">{court.contactPerson}</span>
                                  <span className="text-xs font-medium text-zinc-500">{court.contactPhone}</span>
                                </div>
                              ) : (
                                <span className="text-xs text-zinc-400 italic">No direct contact listed</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {branches.length === 0 && (
                    <div className="p-10 text-center rounded-3xl border-2 border-dashed border-zinc-100 dark:border-zinc-800">
                      <Shield className="mx-auto mb-3 text-zinc-300" size={32} />
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">No branch data synchronized</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'schedule' && !selectedSession && (
            <motion.div 
              key="schedule"
              variants={tabVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              {/* Quick Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                <motion.div 
                  whileTap={{ scale: 0.95 }}
                  className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-2">
                    <Calendar size={20} className="text-blue-600" />
                  </div>
                  <p className="text-2xl font-black">{classes.length}</p>
                  <h3 className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Sessions</h3>
                </motion.div>
                
                <motion.div 
                  whileTap={{ scale: 0.95 }}
                  className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center mb-2">
                    <Trophy size={20} className="text-amber-600" />
                  </div>
                  <p className="text-2xl font-black">{games.length}</p>
                  <h3 className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Games</h3>
                </motion.div>

                <motion.div 
                  whileTap={{ scale: 0.95 }}
                  className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-2">
                    <TrendingUp size={20} className="text-emerald-600" />
                  </div>
                  <p className="text-2xl font-black">{players.length}</p>
                  <h3 className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">Players</h3>
                </motion.div>
              </div>

              {/* Today's Agenda */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xl font-bold tracking-tight">Today's Agenda</h2>
                  <div className="px-2 py-1 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-md text-[10px] font-black uppercase">
                    {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </div>
                </div>
                
                <motion.div 
                  variants={containerVariants}
                  initial="initial"
                  animate="animate"
                  className="space-y-3"
                >
                  {[...classes].sort((a,b) => {
                    return a.startTime.localeCompare(b.startTime);
                  }).map((item) => {
                    const isExpanded = expandedSessionId === item.id;

                    return (
                      <motion.div
                        key={item.id}
                        variants={itemVariants}
                        layout
                        className={`bg-white dark:bg-zinc-900 rounded-2xl border transition-all duration-300 shadow-sm overflow-hidden ${isExpanded ? 'ring-2 ring-blue-500 border-transparent' : 'border-zinc-200 dark:border-zinc-800'}`}
                      >
                        <div 
                          onClick={() => setExpandedSessionId(isExpanded ? null : item.id)}
                          className="p-4 flex items-center justify-between cursor-pointer active:bg-zinc-50 dark:active:bg-zinc-800/50"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-bold bg-blue-100 text-blue-600 dark:bg-blue-500/20">
                              <span className="text-xs leading-none uppercase">{item.startTime.split(':')[0]}</span>
                              <span className="text-[10px] opacity-70">{item.startTime.split(':')[1]}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold leading-tight">
                                  {item.title || 'Training Session'}
                                </h4>
                              </div>
                              <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide mt-0.5">
                                Team Practice • {teams.find(t => t.id === item.teamId)?.name}
                              </p>
                            </div>
                          </div>
                          <motion.div 
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            className="p-2 text-zinc-400"
                          >
                            <ChevronDown size={20} />
                          </motion.div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="px-4 pb-4 border-t border-zinc-100 dark:border-zinc-800 pt-4"
                            >
                              <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl">
                                  <p className="text-[9px] font-bold text-zinc-400 uppercase mb-1">Location</p>
                                  <p className="text-xs font-medium truncate">
                                    Training Ground
                                  </p>
                                </div>
                                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl">
                                  <p className="text-[9px] font-bold text-zinc-400 uppercase mb-1">Status</p>
                                  <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                    <p className="text-xs font-bold capitalize">
                                      Scheduled
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <button 
                                onClick={() => setSelectedSession(item)}
                                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                              >
                                <Users size={18} /> Open Attendance
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                  
                  {classes.length === 0 && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800"
                    >
                      <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 grayscale">
                        <Calendar size={32} className="text-zinc-400" />
                      </div>
                      <h3 className="font-bold text-zinc-600 dark:text-zinc-400">Rest Day</h3>
                      <p className="text-xs text-zinc-400 px-10">You have no training sessions scheduled for today.</p>
                    </motion.div>
                  )}
                </motion.div>
              </div>
            </motion.div>
          )}

        {activeTab === 'schedule' && selectedSession && (
          <motion.div 
            key="attendance"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="bg-white dark:bg-zinc-950 rounded-3xl min-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 relative">
              <button 
                onClick={() => setSelectedSession(null)}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-900 transition-all active:scale-90"
              >
                <ArrowLeft size={18} />
              </button>
              <div className="text-center px-8">
                <h2 className="text-lg font-black leading-tight truncate">
                  {(selectedSession as any).opponentTeam ? `vs ${(selectedSession as any).opponentTeam}` : (selectedSession as any).title || 'Practice Sessions'}
                </h2>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">
                  {selectedSession.date} • {(selectedSession as any).time || (selectedSession as any).startTime}
                </p>
              </div>
            </div>

            <div className="p-4 space-y-6 flex-1 bg-zinc-50/50 dark:bg-black/50 overflow-y-auto">
              {/* Check-in Card */}
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 -rotate-45 translate-x-10 -translate-y-10 rounded-full group-hover:scale-110 transition-transform duration-700" />
                
                <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <User size={14} className="text-emerald-500" /> My Attendance
                </h3>
                {(() => {
                  const myAttendance = selectedSession.coachAttendance?.find(a => a.coachId === userData?.uid);
                  if (myAttendance) {
                    return (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600">
                          <CheckCircle2 size={24} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold">In Active Status</p>
                          <p className="text-[10px] text-zinc-500 font-medium">Recorded at {new Date(myAttendance.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        <div className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${myAttendance.status === 'late' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                          {myAttendance.status === 'late' ? `${myAttendance.delayMinutes} min late` : 'On Time'}
                        </div>
                      </div>
                    );
                  }
                  return (
                    <motion.button 
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSessionCheckIn(selectedSession, 'opponentTeam' in selectedSession)} 
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-14 rounded-2xl font-black shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      <MapPin size={20} /> CHECK IN AS COACH
                    </motion.button>
                  );
                })()}
              </div>

              {/* Players Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <Users size={14} className="text-blue-500" /> Player Attendance
                  </h3>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-[9px] font-bold text-zinc-500">{attendances.filter(a => a.classId === selectedSession.id && a.status === 'present').length}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {players.filter(p => p.teamId === selectedSession.teamId).map((player, idx) => {
                    const attendance = attendances.find(a => a.classId === selectedSession.id && a.playerId === player.id);
                    const paymentStatus = getPlayerPaymentStatus(player.id);
                    
                    return (
                      <motion.div 
                        key={player.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0, transition: { delay: idx * 0.05 } }}
                        className={`bg-white dark:bg-zinc-900 rounded-2xl border transition-all ${attendance?.status === 'present' ? 'border-green-500 ring-4 ring-green-500/5' : 'border-zinc-200 dark:border-zinc-800'}`}
                      >
                        <div className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-zinc-400">
                                {player.firstName.charAt(0)}{player.lastName.charAt(0)}
                              </div>
                              <div>
                                <p className="font-black text-sm">{player.firstName} {player.lastName}</p>
                                {paymentStatus.isExpired ? (
                                  <span className="text-[9px] font-black text-red-500 uppercase tracking-tighter flex items-center gap-1">
                                    <X size={10} /> Monthly payment overdue
                                  </span>
                                ) : paymentStatus.isLate ? (
                                  <span className="text-[9px] font-black text-amber-500 uppercase tracking-tighter flex items-center gap-1">
                                    <AlertCircle size={10} /> Monthly payment pending
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-black text-emerald-500/60 uppercase tracking-widest">Paid</span>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex gap-1.5">
                              {['present', 'absent', 'excused'].map((status) => {
                                const isActive = attendance?.status === status;
                                const isLocked = status === 'present' && paymentStatus.isExpired && !isActive;
                                
                                const colors: Record<string, string> = {
                                  present: isActive ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-transparent text-zinc-400 hover:bg-green-500/10 hover:text-green-500 shadow-none',
                                  absent: isActive ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-transparent text-zinc-400 hover:bg-red-500/10 hover:text-red-500 shadow-none',
                                  excused: isActive ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' : 'bg-transparent text-zinc-400 hover:bg-amber-500/10 hover:text-amber-500 shadow-none'
                                };

                                return (
                                  <motion.button
                                    key={status}
                                    whileTap={!isLocked ? { scale: 0.9 } : {}}
                                    disabled={isLocked}
                                    onClick={() => markAttendance(selectedSession.id, player.id, status as any)}
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isLocked ? 'opacity-20 cursor-not-allowed' : colors[status]}`}
                                  >
                                    {status === 'present' && <Check size={18} strokeWidth={3} />}
                                    {status === 'absent' && <X size={18} strokeWidth={3} />}
                                    {status === 'excused' && <AlertCircle size={18} strokeWidth={3} />}
                                  </motion.button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Game Report Footer */}
              {'opponentTeam' in selectedSession && (selectedSession as any).status === 'approved' && (selectedSession as any).parentsApproved && (
                <div className="mt-8 bg-zinc-900 text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                  <h3 className="text-[10px] font-black uppercase tracking-widest mb-6 flex items-center gap-2 opacity-60">
                    <FileText size={16} /> Game Report Details
                  </h3>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    updateDoc(doc(db, 'academyGames', selectedSession.id), {
                      score: {
                        our: Number(formData.get('ourScore')),
                        opponent: Number(formData.get('opponentScore'))
                      },
                      report: formData.get('report'),
                      status: 'completed'
                    }).then(() => {
                      toast.success('Performance report archived successfully');
                      setSelectedSession(null);
                    }).catch(error => handleFirestoreError(error, OperationType.WRITE, 'academyGames'));
                  }} className="space-y-6">
                    <div className="flex items-center justify-center gap-8 px-4">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-bold uppercase opacity-50 tracking-tighter">OUR SCORE</span>
                        <input type="number" name="ourScore" required defaultValue={(selectedSession as any).score?.our} className="w-20 h-20 bg-white/10 rounded-2xl border border-white/10 text-center text-4xl font-black focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                      </div>
                      <div className="text-2xl font-black text-zinc-600">VS</div>
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-bold uppercase opacity-50 tracking-tighter">OPPONENT</span>
                        <input type="number" name="opponentScore" required defaultValue={(selectedSession as any).score?.opponent} className="w-20 h-20 bg-white/10 rounded-2xl border border-white/10 text-center text-4xl font-black focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold uppercase opacity-50 tracking-widest ml-1">Technical Recap</span>
                      <textarea name="report" required defaultValue={(selectedSession as any).report} rows={4} placeholder="Key performance indicators, individual notes..." className="w-full bg-white/10 border border-white/10 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none transition-all min-h-[140px]"></textarea>
                    </div>
                    <motion.button 
                      whileTap={{ scale: 0.98 }}
                      type="submit" 
                      className="w-full h-14 bg-white text-black font-black rounded-2xl shadow-xl active:scale-95 transition-all text-sm uppercase tracking-widest"
                    >
                      Archive Result
                    </motion.button>
                  </form>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'docs' && (
          <motion.div 
            key="docs"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Active Docs</h2>
              <div className="px-2 py-1 bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-md text-[10px] font-black uppercase">
                {submissions.filter(s => s.status === 'pending').length} Assigned
              </div>
            </div>

            <div className="space-y-4">
              {submissions.filter(s => s.status === 'pending').map((sub, idx) => (
                <motion.div 
                  key={sub.id} 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1, transition: { delay: idx * 0.1 } }}
                  className={`p-1 rounded-3xl border shadow-sm transition-all overflow-hidden ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100'}`}
                >
                  <div className="bg-zinc-50/50 dark:bg-black/50 p-4 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${sub.itemType === 'form' ? 'bg-orange-100 text-orange-500' : 'bg-blue-100 text-blue-500'}`}>
                          <FileText size={24} />
                        </div>
                        <div>
                          <h3 className="font-black text-sm leading-tight text-zinc-900 dark:text-white">{sub.itemName}</h3>
                          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">
                            {sub.itemType} Request • {new Date(sub.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="bg-amber-100 dark:bg-amber-500/20 px-2 py-1 rounded text-[9px] font-black text-amber-600 uppercase">
                        Action Required
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 mt-2">
                      <motion.button 
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setSelectedSubmission(sub);
                          setShowReplyForm(true);
                          setReplyContent('');
                        }}
                        className="w-full h-12 bg-zinc-900 dark:bg-white dark:text-black text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg dark:shadow-none"
                      >
                        Start Doc <ChevronRight size={14} />
                      </motion.button>
                      
                      {sub.url && (
                        <a 
                          href={sub.url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="w-full h-12 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 text-zinc-500"
                        >
                          View Reference <FileText size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {submissions.filter(s => s.status === 'pending').length === 0 && (
                <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                  <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-950 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 size={32} className="text-zinc-200" />
                  </div>
                  <h3 className="font-bold text-sm text-zinc-600 dark:text-zinc-300">Assignments Done!</h3>
                  <p className="text-[10px] text-zinc-400 px-12 mt-1">No pending assignments at the moment.</p>
                </div>
              )}
            </div>

            {/* History Section */}
            {submissions.some(s => s.status !== 'pending') && (
              <div className="pt-8 space-y-4">
                <div className="flex items-center gap-2 px-1 text-zinc-500">
                  <Clock size={16} />
                  <h3 className="text-sm font-bold uppercase tracking-wider">Doc History</h3>
                </div>
                <div className="space-y-3">
                  {submissions.filter(s => s.status !== 'pending').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(sub => (
                    <div key={sub.id} className="p-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-zinc-500">
                          <FileCheck size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold truncate max-w-[150px]">{sub.itemName}</h4>
                          <p className="text-[10px] text-zinc-400 font-medium">Completed on {new Date(sub.updatedAt || sub.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded text-[8px] font-black uppercase ring-1 ring-emerald-500/20">
                        {sub.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Curriculum Section */}
            <div className="pt-4 space-y-4">
              <div className="flex items-center gap-2 px-1">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <h3 className="text-sm font-bold uppercase tracking-wider opacity-60">Academy Curriculum</h3>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                {technicalFiles.filter(f => f.type !== 'folder').map((file, idx) => (
                  <motion.div 
                    key={file.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: idx * 0.05 } }}
                    className={`p-4 rounded-2xl border flex items-center justify-between ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100 shadow-sm'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        file.fileType === 'pdf' ? 'bg-red-50 text-red-500 dark:bg-red-500/10' :
                        file.fileType === 'youtube' ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/10' :
                        'bg-blue-50 text-blue-500 dark:bg-blue-500/10'
                      }`}>
                        {file.fileType === 'youtube' ? <Youtube size={20} /> : <FileText size={20} />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold leading-none">{file.name}</h4>
                        <p className="text-[10px] opacity-50 mt-1 uppercase tracking-tight">{file.fileType || 'Doc'} • curriculum</p>
                      </div>
                    </div>
                    {file.url && (
                      <a 
                        href={file.url === '#' ? undefined : file.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </motion.div>
                ))}
                {technicalFiles.filter(f => f.type !== 'folder').length === 0 && (
                  <div className="p-8 text-center bg-zinc-50/50 dark:bg-black/50 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">No curriculum files uploaded yet</p>
                  </div>
                )}
              </div>
            </div>

            <AnimatePresence>
              {showReplyForm && selectedSubmission && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center z-[100] p-0 sm:p-4"
                >
                  <motion.div 
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    className={`w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 sm:pb-8 flex flex-col max-h-[90vh] ${isDarkMode ? 'bg-zinc-900' : 'bg-white shadow-[0_-20px_60px_-15px_rgba(0,0,0,0.3)]'}`}
                  >
                    <div className="w-12 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full mx-auto mb-8 shadow-inner" />
                    
                    <div className="mb-8">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-3xl bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-blue-600">
                          <FileText size={28} />
                        </div>
                        <div>
                          <h2 className="text-2xl font-black leading-tight tracking-tight text-zinc-900 dark:text-white uppercase">{selectedSubmission.itemName}</h2>
                          <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mt-1">Technical Response Form</p>
                        </div>
                      </div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed italic border-l-4 border-blue-500 pl-4 py-1">
                        Please provide the requested technical assessment data accurately. This will be archived in the Academy's Master Practical File.
                      </p>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
                      {selectedSubmission.itemType === 'form' && selectedSubmission.content?.questions && (
                        <div className="space-y-4">
                          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Form Reference</p>
                          <div className="space-y-3">
                            {selectedSubmission.content.questions.map((q: any, i: number) => (
                              <div key={i} className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                                <p className="text-[10px] font-black text-blue-500/50 uppercase mb-1">Question {i + 1}</p>
                                <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{q.text}</p>
                                {q.mediaUrl && (
                                  <div className="mt-3 p-2 bg-white dark:bg-zinc-900 rounded-xl">
                                    {q.mediaType === 'image' && <img src={q.mediaUrl} alt="Form Media" className="max-h-48 rounded-lg" />}
                                    {q.mediaType === 'video' && <video src={q.mediaUrl} controls className="max-h-48 rounded-lg w-full" />}
                                    {q.mediaType === 'youtube' && (
                                      <iframe 
                                        src={q.mediaUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')} 
                                        className="w-full h-48 rounded-lg" 
                                        allowFullScreen
                                      />
                                    )}
                                  </div>
                                )}
                                {q.type === 'drawing' ? (
                                  <div className="mt-3">
                                    <Suspense fallback={<div className="h-48 w-full bg-zinc-100 dark:bg-zinc-900 rounded-xl animate-pulse flex items-center justify-center font-bold text-zinc-400 text-xs">Loading Tactical Board...</div>}>
                                      <TacticalBoard 
                                        key={`${selectedSubmission.id}-q-${i}`}
                                        sport={sport}
                                        isDarkMode={isDarkMode}
                                        initialLines={q.drawings || []}
                                        onChange={(lines) => {
                                          const newSub = {...selectedSubmission};
                                          newSub.content.questions[i].drawings = lines;
                                          setSelectedSubmission(newSub);
                                        }}
                                      />
                                    </Suspense>
                                  </div>
                                ) : (
                                  <div className="mt-2 text-[10px] font-bold text-zinc-400 bg-white dark:bg-zinc-800 inline-block px-2 py-1 rounded">Expected: {q.type}</div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-4">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] ml-1">Your Submission Content</p>
                        <textarea 
                          required
                          autoFocus
                          value={replyContent}
                          onChange={e => setReplyContent(e.target.value)}
                          placeholder="Type your response here... Be detailed and specific."
                          rows={6}
                          className={`w-full p-5 rounded-3xl border-2 text-sm leading-relaxed ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-white focus:border-blue-500' : 'bg-white border-zinc-100 text-zinc-900 focus:border-blue-500'} transition-all outline-none resize-none shadow-inner`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-8">
                      <button 
                        type="button" 
                        onClick={() => setShowReplyForm(false)} 
                        className={`h-14 rounded-2xl font-black text-xs uppercase tracking-widest transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500'}`}
                      >
                        Cancel
                      </button>
                      <motion.button 
                        whileTap={{ scale: 0.95 }}
                        onClick={handleReply}
                        className="h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/30 flex items-center justify-center gap-2"
                      >
                        Submit Final <CheckCircle2 size={16} />
                      </motion.button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === 'profile' && (
          <motion.div 
            key="profile"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6 pb-24"
          >
            <div className="bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xl shadow-zinc-200/20 dark:shadow-none">
              <div className="bg-zinc-950 dark:bg-zinc-900 p-10 text-white relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-600 rounded-full blur-[120px] opacity-20 animate-pulse" style={{ animationDelay: '1.5s' }}></div>
                
                <div className="relative z-10 flex flex-col items-center gap-8">
                  <div className="group relative">
                    {coachDetails?.photoUrl ? (
                      <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-5xl font-black shadow-2xl border-4 border-white/10 group-hover:scale-105 transition-transform duration-700 overflow-hidden">
                        <img src={coachDetails.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-5xl font-black shadow-2xl border-4 border-white/10 group-hover:scale-105 transition-transform duration-700">
                        {userData?.firstName?.[0] || userData?.name?.charAt(0) || 'U'}
                      </div>
                    )}
                    <label className="absolute -bottom-2 -right-2 w-12 h-12 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white border-4 border-zinc-950 rounded-2xl flex items-center justify-center shadow-lg transform rotate-12 cursor-pointer hover:scale-110 transition-transform">
                      <input 
                        type="file"
                        className="hidden" 
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file || !coachDetails?.id) return;
                          try {
                            setIsUploading(true);
                            const storageRef = ref(storage, `profiles/${coachDetails.id}/${file.name}`);
                            const uploadTask = uploadBytesResumable(storageRef, file);
                            const snapshot = await new Promise<any>((resolve, reject) => {
                              const timer = setTimeout(() => {
                                uploadTask.cancel();
                                reject(new Error('Firebase Storage timeout'));
                              }, 8000);
                              
                              uploadTask.on('state_changed', 
                                null, 
                                (error) => {
                                  clearTimeout(timer);
                                  reject(error);
                                },
                                () => {
                                  clearTimeout(timer);
                                  resolve(uploadTask.snapshot);
                                }
                              );
                            });
                            const url = await getDownloadURL(snapshot.ref);
                            await updateDoc(doc(db, 'academyCoaches', coachDetails.id), { photoUrl: url });
                            toast.success('Profile picture updated successfully!');
                          } catch (error: any) {
                            console.error("Storage upload failed.", error);
                            toast.error('Image upload failed.');
                          } finally {
                            setIsUploading(false);
                          }
                        }}
                      />
                      {isUploading ? <div className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin"></div> : <Edit2 size={16} />}
                    </label>
                  </div>
                  <div className="text-center">
                    <h1 className="text-4xl font-black tracking-tight mb-2">
                      {userData?.firstName ? `${userData.firstName} ${userData.lastName}` : userData?.name}
                    </h1>
                    <div className="flex flex-wrap justify-center gap-3">
                      <span className="px-4 py-1.5 bg-white/10 backdrop-blur-xl rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                        {userData?.role?.replace('_', ' ') || 'Staff'}
                      </span>
                      <span className="px-4 py-1.5 bg-blue-500/20 backdrop-blur-xl rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/20 text-blue-300">
                        {coachDetails?.type || 'Academy Coach'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 md:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-2 space-y-12">
                    {/* Toggle Personal Info Section */}
                    <div className="bg-zinc-50 dark:bg-zinc-900/50 p-6 rounded-[2rem] border border-zinc-100 dark:border-zinc-800 transition-all hover:border-blue-500/20 cursor-pointer" onClick={() => setShowPersonalInfo(!showPersonalInfo)}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${showPersonalInfo ? 'bg-blue-600 text-white' : 'bg-white dark:bg-zinc-800 text-zinc-500 shadow-sm'}`}>
                            <User size={20} />
                          </div>
                          <div>
                            <h3 className="font-bold text-sm">Personal Information & Security</h3>
                            <p className="text-xs text-zinc-500 mt-1">{showPersonalInfo ? 'Hide account details' : 'Manage your profile and password'}</p>
                          </div>
                        </div>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform ${showPersonalInfo ? 'rotate-180 bg-blue-100 text-blue-600 dark:bg-blue-900/30' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'}`}>
                          <ChevronDown size={14} strokeWidth={3} />
                        </div>
                      </div>
                    </div>

                    <AnimatePresence>
                      {showPersonalInfo && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-12 pt-4">
                            <section>
                              <div className="flex items-center justify-between mb-8">
                                <h2 className="text-xs font-black text-zinc-400 uppercase tracking-[0.3em] flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                                    <User size={16} className="text-blue-500" />
                                  </div>
                                  Personal Information
                                </h2>
                              </div>
                              <form onSubmit={async (e) => {
                                e.preventDefault();
                                if (!userData) return;
                                const formData = new FormData(e.currentTarget);
                                try {
                                  await updateDoc(doc(db, 'academyUsers', userData.uid), {
                                    firstName: formData.get('firstName'),
                                    lastName: formData.get('lastName'),
                                    phone: formData.get('phone')
                                  });
                                  toast.success('Profile updated successfully');
                                } catch (error) {
                                  console.error("Error updating profile", error);
                                  toast.error('Failed to update profile');
                                }
                              }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">First Name</label>
                                  <input name="firstName" defaultValue={userData?.firstName} required className="w-full h-14 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-bold text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Last Name</label>
                                  <input name="lastName" defaultValue={userData?.lastName} required className="w-full h-14 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-bold text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Phone Number</label>
                                  <input name="phone" placeholder="+212 ..." defaultValue={userData?.phone || ''} className="w-full h-14 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-bold text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Email (Locked)</label>
                                  <div className="w-full h-14 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-800/80 text-zinc-400 font-bold text-sm truncate flex items-center">
                                    {userData?.email}
                                  </div>
                                </div>
                                <div className="md:col-span-2 pt-4">
                                  <button type="submit" disabled={isFormSaving} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white h-16 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3">
                                    <Save size={20} /> {isFormSaving ? 'SAVING...' : 'Save Changes'}
                                  </button>
                                </div>
                              </form>
                            </section>

                            <section className="pt-12 border-t border-zinc-100 dark:border-zinc-800">
                              <div className="flex items-center justify-between mb-8">
                                <h2 className="text-xs font-black text-zinc-400 uppercase tracking-[0.3em] flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                                    <Settings size={16} className="text-orange-500" />
                                  </div>
                                  Account Security
                                </h2>
                              </div>
                              <div className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                  <div className="text-center sm:text-left">
                                    <h3 className="font-bold mb-1">Update Security Credentials</h3>
                                    <p className="text-xs text-zinc-500 font-medium">Keep your account safe by updating your password regularly.</p>
                                  </div>
                                  <button 
                                    onClick={() => setShowPasswordChangeModal(true)}
                                    className="px-8 h-12 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white rounded-xl border border-zinc-200 dark:border-zinc-800 font-black uppercase text-[10px] tracking-widest hover:border-blue-500 transition-all active:scale-95 shadow-sm"
                                  >
                                    Reset Password
                                  </button>
                                </div>
                              </div>
                            </section>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Performance Snapshot Section (Always Visible or Toggable if too long) */}
                    <div className="pt-8">
                      <div 
                        className="bg-zinc-950 text-white rounded-[2rem] border border-zinc-800 relative overflow-hidden group cursor-pointer"
                        onClick={() => setShowAnalytics(!showAnalytics)}
                      >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                          <TrendingUp size={80} />
                        </div>
                        <div className="p-8 flex justify-between items-center relative z-20">
                          <div>
                            <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest">Performance Snapshot</h3>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Real-time academy data</p>
                          </div>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform ${showAnalytics ? 'rotate-180 bg-white/10 text-white' : 'bg-white/5 text-zinc-500'}`}>
                            <ChevronDown size={14} />
                          </div>
                        </div>
                        
                        <AnimatePresence>
                          {showAnalytics && (
                             <motion.div
                               initial={{ height: 0, opacity: 0 }}
                               animate={{ height: 'auto', opacity: 1 }}
                               exit={{ height: 0, opacity: 0 }}
                               className="overflow-hidden"
                             >
                               <div className="px-8 pb-8 space-y-6 relative z-10">
                                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                                        <Users size={18} />
                                      </div>
                                      <span className="text-xs font-bold text-zinc-300">Managed Teams</span>
                                    </div>
                                    <span className="text-2xl font-black text-white">{teams.length}</span>
                                  </div>

                                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400">
                                        <Trophy size={18} />
                                      </div>
                                      <span className="text-xs font-bold text-zinc-300">Player Roster</span>
                                    </div>
                                    <span className="text-2xl font-black text-white">{players.length}</span>
                                  </div>

                                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                                        <ClipboardList size={18} />
                                      </div>
                                      <span className="text-xs font-bold text-zinc-300">Practice Plans</span>
                                    </div>
                                    <span className="text-2xl font-black text-white">{practicePlans.length}</span>
                                  </div>
                                </div>
                             </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="p-8 bg-zinc-50 dark:bg-zinc-950 rounded-[2rem] border border-zinc-100 dark:border-zinc-800">
                      <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-6">System Access</h3>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400 font-bold">
                          <Clock size={16} className="text-zinc-400" />
                          <span>Version {BAM_VERSION}</span>
                        </div>
                        <div className={`flex items-center gap-3 text-sm font-bold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                          <span>Server Online</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-2">
                       <button 
                        onClick={async () => {
                          if (window.confirm('Sign out of your account?')) {
                            try {
                              await signOut(auth);
                              navigate('/login');
                            } catch (error) {
                              console.error("Error signing out", error);
                              toast.error('Failed to sign out');
                            }
                          }
                        }}
                        className="w-full flex items-center justify-center gap-3 text-red-500 hover:text-red-600 font-black uppercase text-[11px] tracking-widest p-4 rounded-2xl hover:bg-red-500/5 transition-all"
                      >
                        <LogOut size={18} /> Sign Out Account
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="text-xl font-bold mb-6">My Analytics & Financials</h2>
              
              {!coachDetails && (
                <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl text-amber-700 dark:text-amber-400 text-sm">
                  <AlertCircle className="inline-block mr-2 mb-1" size={16} />
                  Your coach profile could not be found. Financial calculations will default to $0.
                </div>
              )}
              
              <div className="mb-6 flex flex-col sm:flex-row items-end gap-4">
                <div className="space-y-1 flex-1">
                  <label className="text-xs font-medium text-zinc-500">Start Date</label>
                  <input type="date" value={analyticsStartDate} onChange={(e) => setAnalyticsStartDate(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
                </div>
                <div className="space-y-1 flex-1">
                  <label className="text-xs font-medium text-zinc-500">End Date</label>
                  <input type="date" value={analyticsEndDate} onChange={(e) => setAnalyticsEndDate(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                  <button onClick={() => {
                    const d = new Date();
                    d.setDate(d.getDate() - d.getDay());
                    setAnalyticsStartDate(d.toISOString().split('T')[0]);
                    const d2 = new Date();
                    d2.setDate(d2.getDate() - d2.getDay() + 6);
                    setAnalyticsEndDate(d2.toISOString().split('T')[0]);
                  }} className="flex-1 min-w-[100px] px-4 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[11px] sm:text-sm font-medium">This Week</button>
                  <button onClick={() => {
                    const d = new Date();
                    setAnalyticsStartDate(new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0]);
                    setAnalyticsEndDate(new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0]);
                  }} className="flex-1 min-w-[100px] px-4 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-[11px] sm:text-sm font-medium">This Month</button>
                </div>
              </div>

              {(() => {
                const start = new Date(analyticsStartDate);
                const end = new Date(analyticsEndDate);
                end.setHours(23, 59, 59, 999);
                
                const currentCoach = coachDetails || { id: userData.uid, feePerSession: 0 };

                const coachClasses = classes.filter(c => {
                  const cDate = new Date(c.date);
                  return cDate >= start && cDate <= end && c.coachAttendance?.some(a => a.coachId === userData.uid);
                });

                const coachGames = games.filter(g => {
                  const gDate = new Date(g.date);
                  return gDate >= start && gDate <= end && g.status === 'completed' && g.coachAttendance?.some(a => a.coachId === userData.uid);
                });

                const totalSessions = coachClasses.length;
                const totalGames = coachGames.length;
                const totalCount = totalSessions + totalGames;
                const estimatedBalance = totalCount * (currentCoach.feePerSession || 0);

                let headCoachCount = 0;
                let assistantCoachCount = 0;
                
                [...coachClasses, ...coachGames].forEach(session => {
                  const team = teams.find(t => t.id === session.teamId);
                  if (team?.headCoachId === currentCoach.id) headCoachCount++;
                  else if (team?.assistantCoachId === currentCoach.id) assistantCoachCount++;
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

                const totalPaid = coachPayments.reduce((sum, p) => sum + p.amount, 0);
                const allTimeClasses = classes.filter(c => c.coachAttendance?.some(a => a.coachId === userData.uid)).length;
                const allTimeGames = games.filter(g => g.status === 'completed' && g.coachAttendance?.some(a => a.coachId === userData.uid)).length;
                const allTimeEarned = (allTimeClasses + allTimeGames) * (currentCoach.feePerSession || 0);
                const currentBalance = allTimeEarned - totalPaid;

                return (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 sm:p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                        <p className="text-[11px] sm:text-sm text-blue-600 dark:text-blue-400 font-medium mb-1 break-words">Training Sessions</p>
                        <p className="text-xl sm:text-2xl font-bold text-blue-700 dark:text-blue-300">{totalSessions}</p>
                      </div>
                      <div className="p-3 sm:p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
                        <p className="text-[11px] sm:text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1 break-words">Games</p>
                        <p className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-300">{totalGames}</p>
                      </div>
                      <div className="p-3 sm:p-4 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20">
                        <p className="text-[11px] sm:text-sm text-purple-600 dark:text-purple-400 font-medium mb-1 break-words">As Head Coach</p>
                        <p className="text-xl sm:text-2xl font-bold text-purple-700 dark:text-purple-300">{headCoachCount}</p>
                      </div>
                      <div className="p-3 sm:p-4 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20">
                        <p className="text-[11px] sm:text-sm text-orange-600 dark:text-orange-400 font-medium mb-1 break-words">As Assistant</p>
                        <p className="text-xl sm:text-2xl font-bold text-orange-700 dark:text-orange-300">{assistantCoachCount}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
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

                      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                        <h3 className="font-bold mb-4 flex items-center gap-2"><DollarSign size={18} className="text-emerald-500" /> Financials</h3>
                        <div className="space-y-4">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-3 border-b border-zinc-200 dark:border-zinc-800 gap-1">
                            <span className="text-zinc-500 text-sm break-words">Fee per Session/Game</span>
                            <span className="font-bold shrink-0">${currentCoach.feePerSession || 0}</span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pb-3 border-b border-zinc-200 dark:border-zinc-800 gap-1">
                            <span className="text-zinc-500 text-sm break-words">Estimated Earnings (Selected Period)</span>
                            <span className="font-bold text-emerald-600 shrink-0">${estimatedBalance}</span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-2 gap-1">
                            <span className="text-zinc-500 font-medium text-sm break-words">Current Outstanding Balance</span>
                            <span className="font-black text-xl text-red-500 shrink-0">${currentBalance > 0 ? currentBalance : 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {coachPayments.length > 0 && (
                      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                        <h3 className="font-bold mb-4">Payment History</h3>
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                          {coachPayments
                            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                            .slice((paymentsPage - 1) * ITEMS_PER_PAGE, paymentsPage * ITEMS_PER_PAGE)
                            .map(payment => (
                            <div key={payment.id} className="flex justify-between items-center p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                              <div className="flex items-center gap-2">
                                <Check className="text-emerald-500" size={16} />
                                <span className="text-sm font-medium">{new Date(payment.date).toLocaleString()}</span>
                              </div>
                              <span className="font-bold text-emerald-600">${payment.amount}</span>
                            </div>
                          ))}
                        </div>
                        {coachPayments.length > ITEMS_PER_PAGE && (
                          <div className="mt-4 flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-4">
                            <span className="text-xs text-zinc-500">
                              Showing {(paymentsPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(paymentsPage * ITEMS_PER_PAGE, coachPayments.length)} of {coachPayments.length}
                            </span>
                            <div className="flex items-center gap-2">
                              <button 
                                disabled={paymentsPage === 1}
                                onClick={() => setPaymentsPage(Math.max(1, paymentsPage - 1))}
                                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900' : 'bg-zinc-100 hover:bg-zinc-200 disabled:bg-zinc-50'} disabled:opacity-50`}
                              >Prev</button>
                              <button 
                                disabled={paymentsPage * ITEMS_PER_PAGE >= coachPayments.length}
                                onClick={() => setPaymentsPage(paymentsPage + 1)}
                                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900' : 'bg-zinc-100 hover:bg-zinc-200 disabled:bg-zinc-50'} disabled:opacity-50`}
                              >Next</button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

          </motion.div>
        )}

        {activeTab === 'games' && !selectedGame && !showAddGame && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">My Games</h2>
              <button onClick={() => setShowAddGame(true)} className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded-xl text-sm font-bold">
                <Plus size={16} /> Add Game
              </button>
            </div>
            
            <div className="space-y-3">
              {games.slice((gamesPage - 1) * ITEMS_PER_PAGE, gamesPage * ITEMS_PER_PAGE).map(game => {
                const team = teams.find(t => t.id === game.teamId);
                return (
                  <div key={game.id} onClick={() => setSelectedGame(game)} className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 active:scale-[0.98] transition-transform cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-lg">{team?.name || 'Unknown Team'} vs {game.opponentTeam}</h3>
                        <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1"><Clock size={12} /> {game.date} at {game.time}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                        game.status === 'pending' ? 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' :
                        game.status === 'approved' && !game.parentsApproved ? 'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400' :
                        game.status === 'approved' && game.parentsApproved ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400' :
                        'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400'
                      }`}>
                        {game.status === 'pending' ? 'Pending Tech' : 
                         game.status === 'approved' && !game.parentsApproved ? 'Pending Parents' : 
                         game.status === 'approved' && game.parentsApproved ? 'Ready' : 'Completed'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-zinc-500 mt-2">
                      <MapPin size={12} /> {game.location}
                    </div>
                  </div>
                );
              })}
              {games.length === 0 && (
                <div className="text-center py-12 text-zinc-500 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <Trophy size={32} className="mx-auto mb-3 opacity-20" />
                  <p>No games scheduled.</p>
                </div>
              )}
              {games.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <span className="text-xs text-zinc-500">
                    Showing {(gamesPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(gamesPage * ITEMS_PER_PAGE, games.length)} of {games.length}
                  </span>
                  <div className="flex gap-2">
                    <button 
                      disabled={gamesPage === 1}
                      onClick={() => setGamesPage(Math.max(1, gamesPage - 1))}
                      className="px-3 py-1 text-xs font-bold rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-50"
                    >Prev</button>
                    <button 
                      disabled={gamesPage * ITEMS_PER_PAGE >= games.length}
                      onClick={() => setGamesPage(gamesPage + 1)}
                      className="px-3 py-1 text-xs font-bold rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-50"
                    >Next</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'games' && showAddGame && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Add Game</h2>
              <button onClick={() => setShowAddGame(false)} className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddGame} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">Team</label>
                <select name="teamId" required className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                  <option value="">Select Team</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">Opponent</label>
                <input name="opponentTeam" required placeholder="Opponent Team Name" className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">Game Type</label>
                <select 
                  name="gameType"
                  value={gameType} 
                  onChange={(e) => setGameType(e.target.value)} 
                  required
                  className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                >
                  <option value="">Select Game Type</option>
                  {(academyMetadata.gameTypes && academyMetadata.gameTypes.length > 0) ? (
                    academyMetadata.gameTypes.map((type: string) => <option key={type} value={type}>{type}</option>)
                  ) : (
                    ['Friendly', 'League', 'Tournament', 'Cup', 'Other'].map(type => <option key={type} value={type}>{type}</option>)
                  )}
                </select>
              </div>
              {gameType === 'Tournament' && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-500">Tournament Name</label>
                  <input name="tournamentName" required placeholder="Tournament Name" className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-500">Date</label>
                  <input type="date" name="date" required className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-500">Time</label>
                  <input type="time" name="time" required className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">Location</label>
                <input name="location" required placeholder="Game Location" className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950" />
              </div>
              <button type="submit" disabled={isFormSaving} className="w-full bg-blue-600 text-white p-3 disabled:opacity-50 rounded-xl font-bold mt-2">
                {isFormSaving ? 'Submitting...' : 'Submit for Approval'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'games' && selectedGame && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4">
            <button onClick={() => setSelectedGame(null)} className="flex items-center gap-2 text-zinc-500 mb-4">
              <ArrowLeft size={16} /> Back to Games
            </button>
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-1">vs {selectedGame.opponentTeam}</h2>
              <p className="text-sm text-zinc-500 flex items-center gap-2"><Clock size={14} /> {selectedGame.date} at {selectedGame.time}</p>
              
              <div className="mt-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-xs font-bold text-zinc-500 uppercase mb-2">Status</h3>
                {selectedGame.status === 'pending' && <p className="text-sm font-medium">Waiting for Technical Director approval.</p>}
                {selectedGame.status === 'approved' && !selectedGame.parentsApproved && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-orange-600">Waiting for Parents approval.</p>
                    <button 
                      onClick={async () => {
                        try {
                          await updateDoc(doc(db, 'academyGames', selectedGame.id), { parentsApproved: true });
                          setSelectedGame({ ...selectedGame, parentsApproved: true });
                          toast.success('Parents approval confirmed');
                        } catch (error) {
                          console.error("Error confirming parents approval", error);
                          toast.error('Failed to confirm parents approval');
                        }
                      }}
                      className="w-full bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400 p-3 rounded-xl font-bold flex items-center justify-center gap-2"
                    >
                      <Check size={18} /> Confirm Parents Approved
                    </button>
                  </div>
                )}
                {selectedGame.status === 'completed' && <p className="text-sm font-medium text-green-600">Game Completed.</p>}
                {selectedGame.status === 'approved' && selectedGame.parentsApproved && <p className="text-sm font-medium text-blue-600">Ready to play!</p>}
              </div>

              {selectedGame.status === 'approved' && selectedGame.parentsApproved && (
                <div className="mt-4 bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <h3 className="font-bold mb-3 flex items-center gap-2">
                    <User size={18} /> My Attendance
                  </h3>
                  {(() => {
                    const myAttendance = selectedGame.coachAttendance?.find(a => a.coachId === userData?.uid);
                    if (myAttendance) {
                      return (
                        <div className="flex items-center gap-2 text-sm bg-white dark:bg-zinc-900 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800">
                          <Check className="text-green-500" size={18} />
                          <span className="font-medium">Checked in at {new Date(myAttendance.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          <span className={`ml-auto px-2 py-1 rounded-md text-[10px] font-bold uppercase ${myAttendance.status === 'late' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' : 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400'}`}>
                            {myAttendance.status === 'late' ? `${myAttendance.delayMinutes} mins late` : myAttendance.delayMinutes && myAttendance.delayMinutes < 0 ? `${Math.abs(myAttendance.delayMinutes)} mins early` : 'On time'}
                          </span>
                        </div>
                      );
                    }
                    return (
                      <button 
                        onClick={() => handleSessionCheckIn(selectedGame, true)} 
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <MapPin size={18} /> Check In Now
                      </button>
                    );
                  })()}
                </div>
              )}
            </div>

            {selectedGame.status === 'approved' && selectedGame.parentsApproved && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold mb-3 flex items-center gap-2"><Users size={18} /> Attendance</h3>
                  <button onClick={() => { setActiveTab('schedule'); setSelectedSession(selectedGame); }} className="w-full bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white p-3 rounded-xl font-bold flex justify-between items-center">
                    Take Attendance <ChevronRight size={18} />
                  </button>
                </div>

                <div>
                  <h3 className="font-bold mb-3 flex items-center gap-2"><FileText size={18} /> Game Report</h3>
                  <form onSubmit={handleGameReport} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-zinc-500">Our Score</label>
                        <input type="number" name="ourScore" required defaultValue={selectedGame.score?.our} className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-center text-xl font-bold" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-zinc-500">Opponent Score</label>
                        <input type="number" name="opponentScore" required defaultValue={selectedGame.score?.opponent} className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-center text-xl font-bold" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Match Report</label>
                      <textarea name="report" required defaultValue={selectedGame.report} rows={4} placeholder="Write your match report here..." className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 resize-none"></textarea>
                    </div>
                    <button type="submit" disabled={isFormSaving} className="w-full bg-green-600 text-white disabled:opacity-50 p-3 rounded-xl font-bold">
                      {isFormSaving ? 'Submitting...' : 'Submit Final Report'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'practice_plans' && !showAddPlan && (
          <motion.div
            key="practice_plans_list"
            variants={tabVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <div>
                <h2 className="text-2xl font-black tracking-tight">Practice Plans</h2>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-0.5">Manage your team sessions</p>
              </div>
              <button 
                onClick={() => openPlanForm()}
                className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20 active:scale-95 transition-transform"
              >
                <Plus size={24} />
              </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 -mx-1 px-1">
              <select 
                value={planFilterTeam} 
                onChange={(e) => setPlanFilterTeam(e.target.value)}
                className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">All Teams</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select 
                value={planFilterStatus} 
                onChange={(e) => setPlanFilterStatus(e.target.value)}
                className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">All Status</option>
                <option value="draft">Drafts</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Reviewing</option>
                <option value="approved">Approved</option>
                <option value="returned">Returned</option>
                <option value="rejected">Rejected</option>
              </select>
              <input 
                type="date"
                value={planFilterDate}
                onChange={(e) => setPlanFilterDate(e.target.value)}
                className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="space-y-3">
              {filteredPracticePlans.slice((plansPage - 1) * ITEMS_PER_PAGE, plansPage * ITEMS_PER_PAGE).map(plan => {
                const team = teams.find(t => t.id === plan.teamId);
                const isEditable = plan.status === 'draft' || plan.status === 'returned';
                
                return (
                  <motion.div 
                    key={plan.id}
                    variants={itemVariants}
                    layout
                    className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden"
                  >
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-bold ${
                          plan.status === 'approved' ? 'bg-emerald-100 text-emerald-600' :
                          plan.status === 'returned' ? 'bg-amber-100 text-amber-600' :
                          plan.status === 'rejected' ? 'bg-red-100 text-red-600' :
                          plan.status === 'under_review' ? 'bg-orange-100 text-orange-600' :
                          plan.status === 'draft' ? 'bg-zinc-100 text-zinc-600 shadow-inner' :
                          'bg-blue-100 text-blue-600 shadow-sm'
                        }`}>
                          <Calendar size={18} />
                          <span className="text-[8px] uppercase mt-0.5">{new Date(plan.sessionDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-sm leading-tight">{plan.objective || 'Untitled Plan'}</h4>
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-0.5">
                            {team?.name || 'Unknown Team'} • {plan.duration} mins
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ring-1 ${
                          plan.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' :
                          plan.status === 'returned' ? 'bg-amber-500/10 text-amber-600 ring-amber-500/20' :
                          plan.status === 'rejected' ? 'bg-red-500/10 text-red-600 ring-red-500/20' :
                          plan.status === 'under_review' ? 'bg-orange-500/10 text-orange-600 ring-orange-500/20' :
                          plan.status === 'draft' ? 'bg-zinc-500/10 text-zinc-500 ring-zinc-500/20' :
                          'bg-blue-500/10 text-blue-600 ring-blue-500/20'
                        }`}>
                          {plan.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    {plan.feedback && plan.feedback.length > 0 && (plan.status === 'returned' || plan.status === 'rejected' || plan.status === 'approved') && (
                      <div className={`px-4 py-3 border-t ${
                        plan.status === 'returned' ? 'bg-amber-50 dark:bg-amber-500/5 border-amber-100 dark:border-amber-500/20' :
                        plan.status === 'rejected' ? 'bg-red-50 dark:bg-red-500/5 border-red-100 dark:border-red-500/20' :
                        'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/20'
                      }`}>
                        <div className="space-y-3">
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Reviewer History</p>
                          {plan.feedback.map((fb, i) => (
                            <div key={i} className="flex items-start gap-2 border-l-2 border-zinc-200 dark:border-zinc-800 pl-3 py-1">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                                    fb.statusChangedTo === 'approved' ? 'bg-emerald-500/20 text-emerald-600' :
                                    fb.statusChangedTo === 'returned' ? 'bg-amber-500/20 text-amber-600' :
                                    'bg-red-500/20 text-red-600'
                                  }`}>{fb.statusChangedTo}</span>
                                  <span className="text-[9px] font-bold text-zinc-400">{new Date(fb.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xs font-medium leading-relaxed italic">"{fb.comment}"</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="px-4 pb-4 flex items-center gap-2">
                      <button 
                        onClick={() => {
                          if (isEditable) {
                            openPlanForm(plan);
                          } else {
                            // View mode (read only)
                            setEditingPlan(plan);
                            setPlanForm({
                              teamId: plan.teamId,
                              sessionDate: plan.sessionDate,
                              objective: plan.objective,
                              duration: plan.duration,
                              sections: plan.sections,
                              notes: plan.notes
                            });
                            setShowAddPlan(true);
                          }
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold transition-all ${
                          isEditable 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10 active:scale-95' 
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {isEditable ? (plan.status === 'returned' ? <div className="flex items-center gap-2"><Send size={14} /> Update Plan</div> : <div className="flex items-center gap-2"><Plus size={14} /> Edit Draft</div>) : <div className="flex items-center gap-2"><Search size={14} /> View Details</div>}
                      </button>

                      <button 
                        onClick={() => handleDuplicatePlan(plan)}
                        title="Duplicate Plan"
                        className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl flex items-center justify-center transition-all active:scale-90"
                      >
                        <Plus size={16} />
                      </button>
                      
                      {plan.status === 'draft' && (
                        <button 
                          onClick={() => deleteDraftPlan(plan.id, plan.status)}
                          className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl flex items-center justify-center transition-all active:scale-90"
                        >
                          <Trash size={16} />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {filteredPracticePlans.length === 0 && (
                <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                  <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 grayscale">
                    <ClipboardList size={32} className="text-zinc-300" />
                  </div>
                  <h3 className="font-bold text-zinc-400">No practice plans found</h3>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-1">Start by creating a new plan</p>
                </div>
              )}
              {filteredPracticePlans.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <span className="text-xs text-zinc-500">
                    Showing {(plansPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(plansPage * ITEMS_PER_PAGE, filteredPracticePlans.length)} of {filteredPracticePlans.length}
                  </span>
                  <div className="flex gap-2">
                    <button 
                      disabled={plansPage === 1}
                      onClick={() => setPlansPage(Math.max(1, plansPage - 1))}
                      className="px-3 py-1 text-xs font-bold rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-50"
                    >Prev</button>
                    <button 
                      disabled={plansPage * ITEMS_PER_PAGE >= filteredPracticePlans.length}
                      onClick={() => setPlansPage(plansPage + 1)}
                      className="px-3 py-1 text-xs font-bold rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-50"
                    >Next</button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'practice_plans' && showAddPlan && (
          <motion.div
            key="practice_plans_form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3">
              <button 
                onClick={() => { setShowAddPlan(false); setEditingPlan(null); }}
                className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm active:scale-95 transition-transform"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h2 className="text-2xl font-black tracking-tight">{editingPlan ? (editingPlan.status === 'draft' || editingPlan.status === 'returned' ? 'Edit Plan' : 'View Plan') : 'Create Plan'}</h2>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mt-0.5">Session structure & detail</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800">
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Select Team</label>
                    <select 
                      disabled={editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned'}
                      value={planForm.teamId}
                      onChange={(e) => setPlanForm({ ...planForm, teamId: e.target.value })}
                      className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                    >
                      <option value="">Select Target</option>
                      {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Session Date</label>
                    <input 
                      disabled={editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned'}
                      type="date"
                      value={planForm.sessionDate}
                      onChange={(e) => setPlanForm({ ...planForm, sessionDate: e.target.value })}
                      className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                   <div className="space-y-1">
                    <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Duration (Minutes)</label>
                    <div className="flex items-center gap-4">
                      <input 
                        disabled={editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned'}
                        type="range"
                        min="15"
                        max="180"
                        step="15"
                        value={planForm.duration}
                        onChange={(e) => setPlanForm({ ...planForm, duration: parseInt(e.target.value) })}
                        className="flex-1 accent-zinc-900 dark:accent-white"
                      />
                      <span className="w-12 text-center font-black text-blue-600">{planForm.duration}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Main Objective</label>
                  <input 
                    disabled={editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned'}
                    placeholder="e.g., Fast Break Transitions, Defensive Rotation"
                    value={planForm.objective}
                    onChange={(e) => setPlanForm({ ...planForm, objective: e.target.value })}
                    className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="p-4 bg-zinc-50/50 dark:bg-zinc-900/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Practice Sections</h3>
                  {(!editingPlan || editingPlan.status === 'draft' || editingPlan.status === 'returned') && (
                    <button 
                      onClick={() => setPlanForm({ 
                        ...planForm, 
                        sections: [...planForm.sections, { title: '', content: '' }] 
                      })}
                      className="px-3 py-1 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg text-[9px] font-black uppercase active:scale-95 transition-transform"
                    >
                      Add Section
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {planForm.sections.map((section, idx) => (
                    <div key={idx} className="bg-white dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3 relative">
                      {planForm.sections.length > 1 && (!editingPlan || editingPlan.status === 'draft' || editingPlan.status === 'returned') && (
                        <button 
                          onClick={() => setPlanForm({
                            ...planForm,
                            sections: planForm.sections.filter((_, i) => i !== idx)
                          })}
                          className="absolute -top-1 -right-1 w-6 h-6 bg-red-100 dark:bg-red-500/20 text-red-600 rounded-full flex items-center justify-center text-[10px] ring-2 ring-white dark:ring-zinc-950"
                        >
                          <X size={12} />
                        </button>
                      )}
                      
                      <input 
                        disabled={editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned'}
                        placeholder="Section Title (e.g., Warm-up)"
                        value={section.title}
                        onChange={(e) => {
                          const newSections = [...planForm.sections];
                          newSections[idx].title = e.target.value;
                          setPlanForm({ ...planForm, sections: newSections });
                        }}
                        className="w-full bg-transparent text-sm font-black focus:outline-none border-b border-zinc-100 dark:border-zinc-800 pb-2 disabled:opacity-50"
                      />
                      <textarea 
                        disabled={editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned'}
                        rows={3}
                        placeholder="Drill description, key points, instructions..."
                        value={section.content}
                        onChange={(e) => {
                          const newSections = [...planForm.sections];
                          newSections[idx].content = e.target.value;
                          setPlanForm({ ...planForm, sections: newSections });
                        }}
                        className="w-full bg-transparent text-xs font-medium focus:outline-none resize-none disabled:opacity-50"
                      />
                      <div className="pt-2 mt-2 border-t border-zinc-100 dark:border-zinc-900">
                        <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Tactical Board</label>
                        <Suspense fallback={<div className="h-48 w-full bg-zinc-100 dark:bg-zinc-900 rounded-xl animate-pulse delay-100 transition-all text-center flex items-center justify-center font-bold text-zinc-400 text-xs">Loading Tactical Board...</div>}>
                          <TacticalBoard 
                            initialLines={section.drawings || []}
                            isDarkMode={isDarkMode}
                            sport={sport}
                            readOnly={!!(editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned')}
                            onChange={(lines: any) => {
                              const newSections = [...planForm.sections];
                              newSections[idx].drawings = lines;
                              setPlanForm({ ...planForm, sections: newSections });
                            }}
                          />
                        </Suspense>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Extra Notes</label>
                  <textarea 
                    disabled={editingPlan && editingPlan.status !== 'draft' && editingPlan.status !== 'returned'}
                    rows={3}
                    placeholder="Any final reminders or equipment needs..."
                    value={planForm.notes}
                    onChange={(e) => setPlanForm({ ...planForm, notes: e.target.value })}
                    className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none resize-none disabled:opacity-50"
                  />
                </div>

                {(!editingPlan || editingPlan.status === 'draft' || editingPlan.status === 'returned') ? (
                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <button 
                      onClick={() => handleSavePlan(false)}
                      className="h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all"
                    >
                      <Save size={18} /> Save Draft
                    </button>
                    <button 
                      onClick={() => handleSavePlan(true)}
                      className="h-14 rounded-2xl bg-blue-600 text-white font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
                    >
                      <Send size={18} /> Submit Plan
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-500/10 rounded-2xl border border-blue-100 dark:border-blue-500/20 text-center">
                    <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">
                      Currently {editingPlan.status.replace('_', ' ')}
                    </p>
                    <p className="text-[10px] text-zinc-500 mt-1 mb-4">This plan is locked and cannot be edited until reviewed.</p>
                    <button 
                      onClick={() => {
                        handleDuplicatePlan(editingPlan);
                        setShowAddPlan(false);
                      }}
                      className="w-full h-10 bg-blue-600 text-white font-bold rounded-xl text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                    >
                      <Plus size={14} /> Duplicate to New Draft
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
          <div className="py-8 flex items-center justify-center">
            <span className="text-[10px] text-zinc-400 font-medium">{BAM_VERSION}</span>
          </div>
        </div>
      </main>

      <div className="flex-none bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-t border-zinc-200 dark:border-zinc-800 shadow-[0_-1px_10px_rgba(0,0,0,0.05)]">
        <div className="max-w-5xl w-full mx-auto h-16 flex items-center justify-around px-2">
          <button 
            onClick={() => { setActiveTab('calendar'); }} 
            className={`flex flex-col items-center justify-center h-full flex-1 transition-all duration-300 relative group ${activeTab === 'calendar' ? 'text-blue-600' : 'text-zinc-400'}`}
          >
            <Calendar size={22} strokeWidth={activeTab === 'calendar' ? 2.5 : 2} className="group-active:scale-95 transition-transform" />
            <span className={`text-[10px] mt-1 font-bold uppercase tracking-tight ${activeTab === 'calendar' ? 'opacity-100' : 'opacity-60'} transition-opacity`}>Calendar</span>
            {activeTab === 'calendar' && <motion.div layoutId="nav-indicator" className="absolute -top-[1px] w-8 h-[2px] bg-blue-600 rounded-full" />}
          </button>

          <button 
            onClick={() => { setActiveTab('schedule'); setSelectedSession(null); }} 
            className={`flex flex-col items-center justify-center h-full flex-1 transition-all duration-300 relative group ${activeTab === 'schedule' ? 'text-blue-600' : 'text-zinc-400'}`}
          >
            <Clock size={22} strokeWidth={activeTab === 'schedule' ? 2.5 : 2} className="group-active:scale-95 transition-transform" />
            <span className={`text-[10px] mt-1 font-bold uppercase tracking-tight ${activeTab === 'schedule' ? 'opacity-100' : 'opacity-60'} transition-opacity`}>Training</span>
            {activeTab === 'schedule' && <motion.div layoutId="nav-indicator" className="absolute -top-[1px] w-8 h-[2px] bg-blue-600 rounded-full" />}
          </button>

          <button 
            onClick={() => { setActiveTab('games'); setSelectedGame(null); setShowAddGame(false); }} 
            className={`flex flex-col items-center justify-center h-full flex-1 transition-all duration-300 relative group ${activeTab === 'games' ? 'text-blue-600' : 'text-zinc-400'}`}
          >
            <Trophy size={22} strokeWidth={activeTab === 'games' ? 2.5 : 2} className="group-active:scale-95 transition-transform" />
            <span className={`text-[10px] mt-1 font-bold uppercase tracking-tight ${activeTab === 'games' ? 'opacity-100' : 'opacity-60'} transition-opacity`}>Games</span>
            {activeTab === 'games' && <motion.div layoutId="nav-indicator" className="absolute -top-[1px] w-8 h-[2px] bg-blue-600 rounded-full" />}
          </button>

          <button 
            onClick={() => { setActiveTab('docs'); setSelectedSubmission(null); setShowReplyForm(false); }} 
            className={`flex flex-col items-center justify-center h-full flex-1 transition-all duration-300 relative group ${activeTab === 'docs' ? 'text-blue-600' : 'text-zinc-400'}`}
          >
            <div className="relative group-active:scale-95 transition-transform">
              <FileText size={22} strokeWidth={activeTab === 'docs' ? 2.5 : 2} />
              {submissions.length > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-orange-500 text-white text-[8px] flex items-center justify-center rounded-full font-black ring-2 ring-white dark:ring-zinc-900 shadow-sm"
                >
                  {submissions.length}
                </motion.span>
              )}
            </div>
            <span className={`text-[10px] mt-1 font-bold uppercase tracking-tight ${activeTab === 'docs' ? 'opacity-100' : 'opacity-60'} transition-opacity`}>Docs</span>
            {activeTab === 'docs' && <motion.div layoutId="nav-indicator" className="absolute -top-[1px] w-8 h-[2px] bg-blue-600 rounded-full" />}
          </button>

          <button 
            onClick={() => { setActiveTab('practice_plans'); setShowAddPlan(false); setEditingPlan(null); }} 
            className={`flex flex-col items-center justify-center h-full flex-1 transition-all duration-300 relative group ${activeTab === 'practice_plans' ? 'text-blue-600' : 'text-zinc-400'}`}
          >
            <ClipboardList size={22} strokeWidth={activeTab === 'practice_plans' ? 2.5 : 2} className="group-active:scale-95 transition-transform" />
            <span className={`text-[10px] mt-1 font-bold uppercase tracking-tight ${activeTab === 'practice_plans' ? 'opacity-100' : 'opacity-60'} transition-opacity`}>Plans</span>
            {activeTab === 'practice_plans' && <motion.div layoutId="nav-indicator" className="absolute -top-[1px] w-8 h-[2px] bg-blue-600 rounded-full" />}
          </button>

          <button 
            onClick={() => setActiveTab('profile')} 
            className={`flex flex-col items-center justify-center h-full flex-1 transition-all duration-300 relative group ${activeTab === 'profile' ? 'text-blue-600' : 'text-zinc-400'}`}
          >
            <User size={22} strokeWidth={activeTab === 'profile' ? 2.5 : 2} className="group-active:scale-95 transition-transform" />
            <span className={`text-[10px] mt-1 font-bold uppercase tracking-tight ${activeTab === 'profile' ? 'opacity-100' : 'opacity-60'} transition-opacity`}>Profile</span>
            {activeTab === 'profile' && <motion.div layoutId="nav-indicator" className="absolute -top-[1px] w-8 h-[2px] bg-blue-600 rounded-full" />}
          </button>
        </div>
      </div>

      {showPasswordChangeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`w-full max-w-md p-6 rounded-2xl shadow-2xl ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}
          >
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center mb-4">
                <AlertCircle size={32} className="text-orange-500" />
              </div>
              <h2 className="text-2xl font-black tracking-tight mb-2">Update Password</h2>
              <p className="text-sm text-zinc-500">
                For security reasons, you must change your hardcoded password before proceeding.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">New Password</label>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-zinc-950 border-zinc-800 focus:border-blue-500' : 'bg-zinc-50 border-zinc-200 focus:border-blue-500'} outline-none transition-all`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">Confirm Password</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-zinc-950 border-zinc-800 focus:border-blue-500' : 'bg-zinc-50 border-zinc-200 focus:border-blue-500'} outline-none transition-all`}
                />
              </div>

              <button 
                onClick={handleMandatoryPasswordChange}
                disabled={isChangingPassword}
                className="w-full h-14 bg-blue-600 text-white font-black rounded-xl text-sm uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isChangingPassword ? 'Updating...' : 'Update & Continue'}
                <ArrowLeft className="rotate-180" size={18} />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
