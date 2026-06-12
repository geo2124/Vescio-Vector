import React, { useState, useEffect, Suspense, lazy } from 'react';
  // We removed List to prevent runtime undefined component crashes
  // as react-window exports can be troublesome depending on the environment.
import { 
  LayoutGrid, Calendar, Wallet, ShoppingBag, User, 
  Menu, X, Bell, Search, Filter, ChevronRight, 
  ChevronLeft, LogOut, CheckCircle2, Clock, 
  CreditCard, Package, Star, MessageSquare, Plus,
  Settings as SettingsIcon, ShieldCheck, Trophy, Video, Sun, Moon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFirebase } from '../contexts/FirebaseContext';
import { collection, query, where, onSnapshot, doc, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { BAMLiteLogo } from './BAMLogo';
import { toast } from 'sonner';

import Fuse from 'fuse.js';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export default function ClientPortal() {
  const { userData, logout } = useFirebase();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'schedule' | 'finance' | 'merch' | 'profile'>('overview');
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [sport, setSport] = useState<'football' | 'basketball' | 'martial_arts'>('football');
  
  const [events, setEvents] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  const stats = {
    upcomingEvents: events.length,
    pendingPayments: invoices.filter(i => i.status === 'pending').length,
    activeOrders: orders.filter(o => o.status !== 'delivered').length,
    loyaltyPoints: userData?.loyaltyPoints || 450
  };

  useEffect(() => {
    if (!userData?.customerId) return;

    // Set sport theme from settings
    const qSettings = query(collection(db, 'academySettings'), where('customerId', '==', userData.customerId));
    const unsubSettings = onSnapshot(qSettings, (snap) => {
      if (!snap.empty) {
        const data = snap.docs[0].data();
        if (data.sport) setSport(data.sport);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academySettings'));

    // Listen to schedule (sessions/games)
    // For demo/consistency we'll use a mix of collections or mock for complex relational client data
    const qEvents = query(collection(db, 'academySchedule'), where('customerId', '==', userData.customerId), limit(20));
    const unsubEvents = onSnapshot(qEvents, (snap) => {
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'academySchedule'));

    const qGames = query(collection(db, 'academyGames'), where('customerId', '==', userData.customerId));
    const unsubGames = onSnapshot(qGames, (snap) => {
      const activeGames = snap.docs
        .map(d => ({ id: d.id, ...d.data() } as any))
        .filter(g => g.status === 'approved' && g.parentsApproved)
        .map(g => ({
          id: g.id,
          title: `Game vs ${g.opponentTeam}`,
          date: g.date,
          time: g.time,
          type: 'game',
          location: g.location
        }));
      
      setEvents(prev => {
        const nonGames = prev.filter(e => e.type !== 'game' || !e.opponentTeam /* hacky differentiator */);
        return [...nonGames, ...activeGames].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      });
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'academyGames'));

    // Listen to invoices
    const qInvoices = query(collection(db, 'academyInvoices'), where('clientId', '==', userData.uid));
    const unsubInvoices = onSnapshot(qInvoices, (snap) => {
      setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'academyInvoices'));

    // Listen to merch orders
    const qOrders = query(collection(db, 'academyMerchandiseOrders'), where('clientId', '==', userData.uid));
    const unsubOrders = onSnapshot(qOrders, (snap) => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'academyMerchandiseOrders'));

    return () => {
      unsubSettings();
      unsubEvents();
      unsubGames();
      unsubInvoices();
      unsubOrders();
    };
  }, [userData]);

  const toggleTheme = () => {
    const newDark = !isDarkMode;
    setIsDarkMode(newDark);
    if (newDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const menuItems = [
    { id: 'overview', name: 'Overview', icon: LayoutGrid },
    { id: 'schedule', name: 'My Schedule', icon: Calendar },
    { id: 'finance', name: 'Billing', icon: Wallet },
    { id: 'merch', name: 'Orders', icon: ShoppingBag },
    { id: 'profile', name: 'My Profile', icon: User },
  ];

  const sportColor = {
    football: 'from-emerald-500 to-teal-700',
    basketball: 'from-orange-500 to-red-600',
    martial_arts: 'from-red-700 to-black'
  }[sport] || 'from-zinc-800 to-black';

  const filteredEvents = events.filter(e => {
    const matchesSearch = (e.title || e.type || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || e.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className={`flex flex-col h-[100dvh] ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'} font-sans selection:bg-orange-500/30 overflow-hidden`}>
      {/* Top Bar */}
      <div className={`flex-none px-4 h-14 flex items-center justify-between border-b ${isDarkMode ? 'bg-zinc-950/80 border-zinc-800' : 'bg-white/80 border-zinc-200'} backdrop-blur-md z-40`}>
        <div className="flex items-center gap-3 max-w-5xl w-full mx-auto px-1">
            <div className="flex items-center gap-1">
              <button 
                onClick={() => navigate('/app')}
                className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                title="Back to Academy"
              >
                <ChevronLeft size={20} />
              </button>
              <button onClick={() => setIsMenuOpen(true)} className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors lg:hidden">
                <Menu size={20} />
              </button>
            </div>
            <div className="flex flex-col">
              <h1 className="text-[11px] font-black tracking-tight uppercase leading-none">Client Portal</h1>
              <p className="text-[9px] font-bold text-orange-500 tracking-widest uppercase mt-0.5 leading-none">Player Experience</p>
            </div>
          
          <div className="flex items-center gap-2 ml-auto">
            <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs shadow-sm overflow-hidden border-2 border-orange-500/20">
              {userData?.photoURL ? (
                <img src={userData.photoURL} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                userData?.firstName?.[0]
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative w-full p-4 pb-24 scroll-smooth">
        <div className="max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Points Card */}
                <div className={`p-6 rounded-[2.5rem] bg-gradient-to-br ${sportColor} text-white shadow-2xl relative overflow-hidden group`}>
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                      <Star size={120} strokeWidth={1} />
                    </div>
                    <div className="relative z-10">
                      <p className="text-xs font-black uppercase tracking-widest opacity-80 mb-1">Loyalty Points</p>
                      <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-5xl font-black">{stats.loyaltyPoints}</span>
                        <span className="text-xs font-bold uppercase tracking-wider opacity-60">LP</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest transition-colors">Redeem Rewards</button>
                        <button className="px-4 py-2 bg-black/20 hover:bg-black/30 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest transition-colors">History</button>
                      </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} shadow-sm`}>
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center text-blue-500 mb-3">
                      <Calendar size={20} />
                    </div>
                    <div className="text-2xl font-black">{stats.upcomingEvents}</div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Scheduled</div>
                  </div>
                  <div className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} shadow-sm`}>
                    <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-500 mb-3">
                      <Wallet size={20} />
                    </div>
                    <div className="text-2xl font-black">{stats.pendingPayments}</div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Invoices</div>
                  </div>
                  <div className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} shadow-sm`}>
                    <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-500/10 flex items-center justify-center text-purple-500 mb-3">
                      <ShoppingBag size={20} />
                    </div>
                    <div className="text-2xl font-black">{stats.activeOrders}</div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Orders</div>
                  </div>
                  <div className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} shadow-sm`}>
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-3">
                      <Trophy size={20} />
                    </div>
                    <div className="text-2xl font-black">12</div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Achievements</div>
                  </div>
                </div>

                {/* Next Up */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none">Next Engagement</h3>
                    <button onClick={() => setActiveTab('schedule')} className="text-[10px] font-black text-orange-500 uppercase tracking-widest leading-none">View All</button>
                  </div>
                  
                  {events.length > 0 ? (
                    <div className={`p-5 rounded-[2rem] border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} flex items-center gap-5`}>
                      <div className="flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-500 shrink-0">
                         <span className="text-[10px] font-black uppercase tracking-tighter">Apr</span>
                         <span className="text-2xl font-black leading-none">24</span>
                      </div>
                      <div className="flex-1 min-w-0">
                         <h4 className="font-black text-lg truncate uppercase tracking-tight">Main Session #4</h4>
                         <p className="text-xs text-zinc-500 font-bold flex items-center gap-1">
                            <Clock size={12} /> 18:00 - 19:30 • Stadium Pitch
                         </p>
                      </div>
                      <ChevronRight size={20} className="text-zinc-300" />
                    </div>
                  ) : (
                    <div className="text-center py-10 text-zinc-500 text-xs font-bold italic">No upcoming events scheduled</div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Quick Access</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button 
                      onClick={() => setActiveTab('finance')}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100'}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-500">
                        <CreditCard size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Pay Now</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">Settlements</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => setActiveTab('merch')}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100'}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <ShoppingBag size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Shop Merch</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">Academy Kit</div>
                      </div>
                    </button>
                    <button 
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100'}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center text-blue-500">
                        <MessageSquare size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Support</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">Help Desk</div>
                      </div>
                    </button>
                    <button 
                      onClick={() => setActiveTab('profile')}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-100'}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-500/10 flex items-center justify-center text-zinc-500">
                        <User size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Profile</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">{userData?.firstName || 'User'}</div>
                      </div>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'schedule' && (
              <motion.div 
                key="schedule"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex flex-col gap-4">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">My Schedule</h2>
                  <div className="flex gap-2 p-1 bg-zinc-200/50 dark:bg-zinc-800 rounded-2xl">
                    {['all', 'session', 'game', 'event'].map(type => (
                      <button 
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${filterType === type ? 'bg-white dark:bg-zinc-700 text-orange-500 shadow-sm' : 'text-zinc-500'}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search events..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full h-12 pl-12 pr-4 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} text-sm font-bold focus:ring-2 focus:ring-orange-500/20 transition-all outline-none`}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredEvents.map(event => (
                    <div key={event.id} className={`p-5 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} space-y-4`}>
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${event.type === 'game' ? 'bg-amber-100 text-amber-600' : 'bg-orange-100 text-orange-600'}`}>
                             {event.type === 'game' ? <Trophy size={24} /> : <Calendar size={24} />}
                          </div>
                          <div>
                            <h3 className="font-black uppercase tracking-tight">{event.title}</h3>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{event.type} • {event.date}</p>
                          </div>
                        </div>
                        <div className="text-right">
                           <p className="text-xs font-black uppercase tracking-tighter text-orange-500">{event.time}</p>
                           <p className="text-[10px] text-zinc-400 font-bold">{event.location || 'Training Center'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex -space-x-2">
                           {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-200 overflow-hidden" />)}
                        </div>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">+12 Attending</span>
                        <button className="ml-auto px-4 py-1.5 bg-orange-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest">Details</button>
                      </div>
                    </div>
                  ))}
                  {filteredEvents.length === 0 && (
                    <div className="text-center py-20 text-zinc-500">
                      <Calendar size={48} className="mx-auto mb-4 opacity-10" />
                      <p className="font-bold italic">No scheduled events found.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'finance' && (
              <motion.div 
                key="finance"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="space-y-6"
              >
                 <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-black uppercase tracking-tighter">Financials</h2>
                    <button className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500">
                      <Plus size={20} />
                    </button>
                 </div>

                 {/* Balance Overview */}
                 <div className="grid grid-cols-2 gap-3">
                    <div className={`p-5 rounded-3xl ${isDarkMode ? 'bg-zinc-900' : 'bg-white shadow-sm'} border border-zinc-100 dark:border-zinc-800`}>
                       <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Upcoming Payment</p>
                       <p className="text-2xl font-black">€120.00</p>
                       <p className="text-[9px] text-orange-500 font-bold uppercase mt-2">Due May 01, 2024</p>
                    </div>
                    <div className={`p-5 rounded-3xl ${isDarkMode ? 'bg-zinc-900' : 'bg-white shadow-sm'} border border-zinc-100 dark:border-zinc-800`}>
                       <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Total Savings</p>
                       <p className="text-2xl font-black">€45.50</p>
                       <p className="text-[9px] text-emerald-500 font-bold uppercase mt-2">Loyalty Applied</p>
                    </div>
                 </div>


                 {/* Invoices List */}
                 <div className="space-y-3">
                   <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">Invoice History</h3>
                   <div className="h-[400px] w-full">
                     {invoices.map((invoice, index) => (
                               <div key={invoice.id || index} className="pr-2 mb-2">
                                 <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-50'} flex items-center gap-4`}>
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-zinc-600 ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                                       <CreditCard size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                       <div className="text-sm font-black truncate">{invoice.description || 'Monthly Installment'}</div>
                                       <div className="text-[10px] text-zinc-500 font-bold uppercase">{invoice.date} • {invoice.id}</div>
                                    </div>
                                    <div className="text-right">
                                       <div className="text-sm font-black">€{invoice.amount?.toFixed(2)}</div>
                                       <div className={`text-[9px] font-black uppercase ${invoice.status === 'paid' ? 'text-emerald-500' : 'text-amber-500'}`}>{invoice.status}</div>
                                    </div>
                                 </div>
                               </div>
                     ))}
                   </div>
                     {invoices.length === 0 && (
                        <div className="p-8 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center">
                           <p className="text-xs text-zinc-500 font-bold italic">No invoice history available.</p>
                        </div>
                     )}
                 </div>
...

                 {/* Payment Methods */}
                 <div className="space-y-3">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">Payment Methods</h3>
                    <div className={`p-5 rounded-3xl border border-zinc-800 bg-zinc-900 text-white flex items-center gap-4`}>
                       <div className="w-12 h-8 rounded bg-zinc-800 flex items-center justify-center font-bold text-xs">VISA</div>
                       <div className="flex-1">
                          <p className="text-sm font-black">•••• 4589</p>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Expires 12/26</p>
                       </div>
                       <div className="text-xs font-black opacity-40">Primary</div>
                    </div>
                 </div>
              </motion.div>
            )}

            {activeTab === 'merch' && (
              <motion.div 
                key="merch"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-black uppercase tracking-tighter">Shop Merch</h2>
                    <button className="relative w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500">
                      <ShoppingBag size={20} />
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] font-black flex items-center justify-center">2</span>
                    </button>
                 </div>

                 {/* Active Orders */}
                 <section className="space-y-4">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">Current Orders</h3>
                    {orders.filter(o => o.status !== 'delivered').map(order => (
                      <div key={order.id} className={`p-5 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} space-y-4 shadow-sm`}>
                         <div className="flex justify-between items-start">
                            <div className="flex gap-4">
                               <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 overflow-hidden">
                                  {order.imageUrl ? <img src={order.imageUrl} alt="Order" className="w-full h-full object-cover" /> : <Package size={32} />}
                               </div>
                               <div>
                                  <h4 className="font-black uppercase tracking-tight">{order.productName || 'Official Jersey'}</h4>
                                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Order #{order.id?.slice(0, 8)}</p>
                                  <div className="mt-1 flex items-center gap-1.5">
                                     <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                     <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">{order.status || 'Processing'}</span>
                                  </div>
                               </div>
                            </div>
                            <div className="text-right">
                               <p className="text-sm font-black">€45.00</p>
                            </div>
                         </div>
                         <div className="flex gap-2">
                            <button className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-[10px] font-black uppercase tracking-widest">Track Order</button>
                            <button className="px-5 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl">
                               <Search size={14} />
                            </button>
                         </div>
                      </div>
                    ))}
                    {orders.filter(o => o.status !== 'delivered').length === 0 && (
                       <div className="p-8 text-center text-zinc-500 text-xs font-bold italic border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
                          Your active orders will appear here.
                       </div>
                    )}
                 </section>

                 {/* Recommended Merch */}
                 <section className="space-y-4">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">New Arrivals</h3>
                    <div className="grid grid-cols-2 gap-4">
                       {[
                         { id: 1, name: 'Training Jacket', price: '75.00', color: 'bg-blue-500' },
                         { id: 2, name: 'Match Socks', price: '15.00', color: 'bg-orange-500' },
                       ].map(p => (
                         <div key={p.id} className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} space-y-3`}>
                            <div className={`aspect-square rounded-2xl ${p.color}/10 flex items-center justify-center text-zinc-300`}>
                               <Package size={48} strokeWidth={1} />
                            </div>
                            <div>
                               <h5 className="text-xs font-black uppercase tracking-tight truncate">{p.name}</h5>
                               <p className="text-xs font-black text-orange-500">€{p.price}</p>
                            </div>
                            <button className="w-full py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-[9px] font-black uppercase tracking-widest">Add to Cart</button>
                         </div>
                       ))}
                    </div>
                 </section>
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6 pb-12"
              >
                  <div className="flex flex-col items-center text-center p-8 rounded-[2.5rem] bg-zinc-100 dark:bg-zinc-900 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-10 opacity-5">
                         <User size={150} />
                      </div>
                      <div className="relative">
                        <div className="w-24 h-24 rounded-full border-4 border-white dark:border-zinc-800 shadow-xl overflow-hidden mb-4 mx-auto">
                          {userData?.photoURL ? (
                             <img src={userData.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                             <div className="w-full h-full bg-orange-500 flex items-center justify-center text-white text-3xl font-black">
                               {userData?.firstName?.[0]}
                             </div>
                          )}
                        </div>
                        <h2 className="text-2xl font-black uppercase tracking-tighter">{userData?.firstName} {userData?.lastName}</h2>
                        <p className="text-xs text-zinc-500 font-bold uppercase tracking-[0.2em] mt-1">U14 Academy • Midfielder</p>
                        
                        <div className="flex gap-4 mt-6">
                           <div className="px-4 py-2 bg-white dark:bg-zinc-800 rounded-2xl shadow-sm">
                              <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">Attendance</p>
                              <p className="text-sm font-black">94%</p>
                           </div>
                           <div className="px-4 py-2 bg-white dark:bg-zinc-800 rounded-2xl shadow-sm">
                              <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">Rank</p>
                              <p className="text-sm font-black">Elite</p>
                           </div>
                        </div>
                      </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">Settings</h3>
                    <div className={`p-4 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} space-y-1`}>
                       <button className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 rounded-2xl transition-colors group">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:text-orange-500 transition-colors">
                                <User size={16} />
                             </div>
                             <span className="text-xs font-black uppercase tracking-widest">Personal Details</span>
                          </div>
                          <ChevronRight size={14} className="text-zinc-300" />
                       </button>
                       <button className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 rounded-2xl transition-colors group">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:text-orange-500 transition-colors">
                                <ShieldCheck size={16} />
                             </div>
                             <span className="text-xs font-black uppercase tracking-widest">Privacy & Security</span>
                          </div>
                          <ChevronRight size={14} className="text-zinc-300" />
                       </button>
                       <button className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 rounded-2xl transition-colors group">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:text-orange-500 transition-colors">
                                <Bell size={16} />
                             </div>
                             <span className="text-xs font-black uppercase tracking-widest">Notifications</span>
                          </div>
                          <ChevronRight size={14} className="text-zinc-300" />
                       </button>
                       <button 
                         onClick={logout}
                         className="w-full flex items-center justify-between p-4 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-500/10 flex items-center justify-center text-red-500">
                                <LogOut size={16} />
                             </div>
                             <span className="text-xs font-black uppercase tracking-widest text-red-500">Session Logout</span>
                          </div>
                          <ChevronRight size={14} className="text-red-200" />
                       </button>
                    </div>
                  </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Side Slide Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className={`fixed inset-y-0 left-0 w-72 z-50 p-6 ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-900'} shadow-2xl flex flex-col`}
            >
              <div className="flex justify-between items-start mb-10">
                <div className="flex flex-col gap-1">
                  <div className="scale-75 origin-left mb-2">
                    <BAMLiteLogo isDarkMode={isDarkMode} />
                  </div>
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-widest text-orange-500">Client Portal</h2>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Player Central</p>
                  </div>
                </div>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 -mr-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors">
                  <X />
                </button>
              </div>

              <div className="flex-1 space-y-2">
                {menuItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id as any); setIsMenuOpen(false); }}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl font-black text-xs uppercase tracking-[0.1em] transition-all ${
                      activeTab === item.id 
                        ? (isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-zinc-100 text-zinc-900 shadow-sm')
                        : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={18} />
                      {item.name}
                    </div>
                    <ChevronRight size={14} className="opacity-30" />
                  </button>
                ))}
              </div>

              <div className="mt-auto pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                 <button onClick={() => navigate('/app')} className="w-full flex items-center justify-between p-4 rounded-2xl font-black text-xs uppercase tracking-[0.1em] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all">
                   <div className="flex items-center gap-3">
                     <LayoutGrid size={18} /> 
                     Dashboard
                   </div>
                   <ChevronRight size={14} className="opacity-30" />
                 </button>
                 <button onClick={logout} className="w-full flex items-center gap-3 p-4 text-xs font-black text-red-500 uppercase tracking-widest hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition-all">
                   <LogOut size={18} /> Log Out
                 </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Nav */}
      <div className={`flex-none bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-t ${isDarkMode ? 'border-zinc-900' : 'border-zinc-100'} shadow-[0_-1px_10px_rgba(0,0,0,0.05)] z-40`}>
        <div className="max-w-5xl w-full mx-auto h-14 flex items-center justify-around px-2">
          {menuItems.map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex-1 flex flex-col items-center justify-center h-full transition-all duration-300 relative group ${activeTab === item.id ? 'text-orange-500' : 'text-zinc-400 opacity-60'}`}
            >
              <item.icon size={20} strokeWidth={activeTab === item.id ? 2.5 : 2} className="group-active:scale-95 transition-transform" />
              <span className={`text-[9px] mt-1 font-bold uppercase tracking-tight text-center px-1 line-clamp-1 transition-opacity ${activeTab === item.id ? 'opacity-100' : 'opacity-60'}`}>
                {item.name.replace('My ', '')}
              </span>
              {activeTab === item.id && (
                <motion.div 
                   layoutId="nav-indicator-client" 
                   className="absolute -top-[1px] w-8 h-[2px] bg-orange-500 rounded-full" 
                />
              )}
            </button>
          ))}
          <button 
            onClick={() => setIsMenuOpen(true)}
            className={`flex-1 flex flex-col items-center justify-center h-full text-zinc-400 opacity-60 transition-all group lg:hidden`}
          >
            <Menu size={20} strokeWidth={2} className="group-active:scale-95 transition-transform" />
            <span className="text-[9px] mt-1 font-bold uppercase tracking-tight">More</span>
          </button>
        </div>
      </div>
    </div>
  );
}
