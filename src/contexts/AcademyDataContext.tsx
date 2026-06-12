import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { db } from '../firebase';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { useFirebase } from './FirebaseContext';
import { 
  Player, Coach, Team, ClassSession, Attendance, Payment, Merchandise, Branch, 
  Supplier, Staff, MerchOrder, AutomationRule, AcademyEvent, AcademyGame, AcademyExpense 
} from '../types/academy';

interface AcademyDataContextType {
  allPlayers: Player[];
  allTeams: Team[];
  allCoaches: Coach[];
  allClasses: ClassSession[];
  attendances: Attendance[];
  allPayments: Payment[];
  allMerchandise: Merchandise[];
  allBranches: Branch[];
  allSuppliers: Supplier[];
  allStaff: Staff[];
  merchOrders: MerchOrder[];
  automationRules: AutomationRule[];
  coachPayments: AcademyExpense[];
  events: AcademyEvent[];
  academyGames: AcademyGame[];
  notifications: any[];
  loading: boolean;
}

const AcademyDataContext = createContext<AcademyDataContextType | undefined>(undefined);

export function AcademyDataProvider({ children }: { children: ReactNode }) {
  const { userData } = useFirebase();
  const [allPlayers, setPlayers] = useState<Player[]>([]);
  const [allTeams, setTeams] = useState<Team[]>([]);
  const [allCoaches, setCoaches] = useState<Coach[]>([]);
  const [allClasses, setClasses] = useState<ClassSession[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [allPayments, setPayments] = useState<Payment[]>([]);
  const [allMerchandise, setMerchandise] = useState<Merchandise[]>([]);
  const [allBranches, setBranches] = useState<Branch[]>([]);
  const [allSuppliers, setSuppliers] = useState<Supplier[]>([]);
  const [allStaff, setStaff] = useState<Staff[]>([]);
  const [merchOrders, setMerchOrders] = useState<MerchOrder[]>([]);
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([]);
  const [coachPayments, setCoachPayments] = useState<AcademyExpense[]>([]);
  const [events, setEvents] = useState<AcademyEvent[]>([]);
  const [academyGames, setAcademyGames] = useState<AcademyGame[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]); // We didn't import AppNotification here, so leave this or import it.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData?.customerId) return;

    const customerId = userData.customerId;
    const branchId = userData.branchId;
    const isGlobal = userData.role === 'technical_director' || userData.role === 'bam_super_admin' || userData.role === 'bam_support' || userData.role === 'academy_admin' || userData.role === 'admin';

    // Helper to build queries with branch filter for collections that use hasBranchAccess
    const authQuery = (colName: string, idField: string) => {
        if (isGlobal || !branchId) {
            return query(collection(db, colName), where('customerId', '==', customerId));
        } else {
            return query(
                collection(db, colName),
                where('customerId', '==', customerId),
                where(idField, '==', branchId)
            );
        }
    };

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    const ninetyDaysAgoStr = ninetyDaysAgo.toISOString().split('T')[0];

    const authQueryDateFiltered = (colName: string) => {
        return query(
            collection(db, colName),
            where('customerId', '==', customerId),
            where('date', '>=', ninetyDaysAgoStr)
        );
    };

    const unsubPlayers = onSnapshot(authQuery('academyPlayers', 'branchId'), (snap) => setPlayers(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubTeams = onSnapshot(authQuery('academyTeams', 'primaryBranchId'), (snap) => setTeams(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubCoaches = onSnapshot(query(collection(db, 'academyCoaches'), where('customerId', '==', customerId)), (snap) => setCoaches(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubClasses = onSnapshot(authQuery('academyClasses', 'branchId'), (snap) => setClasses(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    
    // Performance Optimization: Restricting monotonic timelines
    const unsubAttendances = onSnapshot(query(collection(db, 'academyAttendance'), where('customerId', '==', customerId)), (snap) => setAttendances(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubPayments = onSnapshot(authQueryDateFiltered('academyPayments'), (snap) => setPayments(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubSuppliers = onSnapshot(query(collection(db, 'academySuppliers'), where('customerId', '==', customerId)), (snap) => setSuppliers(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubMerchandise = onSnapshot(query(collection(db, 'academyMerchandise'), where('customerId', '==', customerId)), (snap) => setMerchandise(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubStaff = onSnapshot(authQuery('staff', 'branchId'), (snap) => setStaff(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubMerchOrders = onSnapshot(authQueryDateFiltered('academyMerchandiseOrders'), (snap) => setMerchOrders(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubAutomationRules = onSnapshot(query(collection(db, 'bamAutomationRules'), where('customerId', '==', customerId)), (snap) => setAutomationRules(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubCoachPayments = onSnapshot(authQueryDateFiltered('coachPayments'), (snap) => setCoachPayments(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubEvents = onSnapshot(authQueryDateFiltered('academyEvents'), (snap) => setEvents(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubAcademyGames = onSnapshot(authQueryDateFiltered('academyGames'), (snap) => setAcademyGames(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubNotifications = onSnapshot(query(collection(db, 'academyNotifications'), where('customerId', '==', customerId)), (snap) => setNotifications(snap.docs.map(d => ({ ...d.data(), id: d.id } as any))));
    const unsubBranches = onSnapshot(query(collection(db, 'academyBranches'), where('customerId', '==', customerId)), (snap) => {
        const all = snap.docs.map(d => ({ ...d.data(), id: d.id } as any));
        if (isGlobal || !branchId) {
            setBranches(all);
        } else {
            setBranches(all.filter(b => b.id === branchId));
        }
    });

    setLoading(false);
    return () => {
        unsubPlayers();
        unsubTeams();
        unsubCoaches();
        unsubClasses();
        unsubAttendances();
        unsubPayments();
        unsubSuppliers();
        unsubMerchandise();
        unsubStaff();
        unsubMerchOrders();
        unsubAutomationRules();
        unsubCoachPayments();
        unsubEvents();
        unsubAcademyGames();
        unsubBranches();
        unsubNotifications();
    }
  }, [userData]);

  const value = useMemo(() => ({
    allPlayers, allTeams, allCoaches, allClasses, attendances, allPayments, allMerchandise, allBranches, allSuppliers, allStaff, merchOrders, automationRules, coachPayments, events, academyGames, notifications, loading
  }), [allPlayers, allTeams, allCoaches, allClasses, attendances, allPayments, allMerchandise, allBranches, allSuppliers, allStaff, merchOrders, automationRules, coachPayments, events, academyGames, notifications, loading]);

  return <AcademyDataContext.Provider value={value}>{children}</AcademyDataContext.Provider>;
}

export const useAcademyData = () => {
    const context = useContext(AcademyDataContext);
    if (!context) throw new Error('useAcademyData must be used within an AcademyDataProvider');
    return context;
};
