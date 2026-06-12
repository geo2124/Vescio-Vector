import React, { useState, useEffect } from 'react';
import { 
  LayoutGrid, GraduationCap, Users, Calendar, 
  ShoppingBag, Settings, LogOut, BarChart3,
  Building2, BookOpenText, PartyPopper, ChevronDown, ShieldCheck,
  MessageSquare, CalendarDays, Presentation, User, ChevronsLeft, ChevronsRight, ChevronRight,
  Sun, Moon, ToggleLeft, DollarSign, ExternalLink, UserCog, Briefcase, Award, Shirt, Shield
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useFirebase } from '../../contexts/FirebaseContext';
import { collection, query, onSnapshot , where} from 'firebase/firestore';
import { db } from '../../firebase';

import { useNavigate } from 'react-router-dom';
import { BAM_VERSION } from '../BAMLogo';

interface AcademySidebarProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  academyTitle?: string;
  academyPhoto?: string | null;
  features?: Record<string, boolean>;
  enabledPackageFeatures?: string[];
  academyBranding?: any;
  academyAppearance?: any;
  usageStats?: any;
  packageName?: string;
  sport?: string;
  onRestartWizard?: () => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (v: boolean) => void;
}

export const AcademySidebar: React.FC<AcademySidebarProps> = ({ 
  isDarkMode, 
  toggleTheme, 
  activeTab, 
  setActiveTab, 
  academyTitle,
  academyPhoto,
  features,
  enabledPackageFeatures = [],
  academyBranding,
  academyAppearance,
  usageStats,
  packageName,
  sport,
  onRestartWizard,
  isSidebarCollapsed,
  setIsSidebarCollapsed
}) => {
  const { userData, logout } = useFirebase();
  const navigate = useNavigate();
  const [openMenus, setOpenMenus] = useState<string[]>([]);
  const [isBottomCollapsed, setIsBottomCollapsed] = useState(false);
  const [navItems, setNavItems] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  useEffect(() => {
    if (!userData) return;
    const q = query(collection(db, 'academyMerchandiseOrders'), where('customerId', '==', userData?.customerId || 'none'));
    const unsub = onSnapshot(q, (snap) => {
      const pendingCount = snap.docs.filter(d => d.data().status === 'pending').length;
      setPendingOrdersCount(pendingCount);
    }, (error) => {
      console.error('Firestore Error in AcademySidebar orders:', error);
    });
    return () => unsub();
  }, [userData]);

  useEffect(() => {
    if (!userData) return;
    const q = query(collection(db, 'academyRoles'), where('customerId', '==', userData?.customerId || 'none'));
    const unsub = onSnapshot(q, (snap) => {
      setRoles(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, (error) => {
      console.error('Firestore Error in AcademySidebar roles:', error);
    });
    return () => unsub();
  }, [userData]);

  useEffect(() => {
    const role = userData?.role || 'coach';
    
    let items = [
      { name: 'Dashboard', icon: LayoutGrid, path: 'dashboard' },
      { name: 'Personnel', icon: Briefcase, path: 'staff' },
      { name: 'Coaches', icon: Award, path: 'coaches' },
      { name: 'Branches', icon: Building2, path: 'branches' },
      { name: 'Players', icon: Shirt, path: 'players' },
      { name: 'Teams', icon: Shield, path: 'teams' },
      { name: 'Sessions', icon: Calendar, path: 'classes' },
      { name: 'Calendar', icon: CalendarDays, path: 'calendar' },
      { name: 'Technical', icon: BookOpenText, path: 'technical' },
      { name: 'Events', icon: PartyPopper, path: 'events' },
      { name: 'Merchandise', icon: ShoppingBag, path: 'merchandise' },
      { name: 'Financial Reporting', icon: DollarSign, path: 'accounting' },
      { name: 'Settings', icon: Settings, path: 'settings' }
    ];

    const dbRole = roles.find(r => r.id === role);
    if (dbRole && dbRole.permissions) {
      const allowedPaths = Object.keys(dbRole.permissions).filter(k => dbRole.permissions[k].view);
      
      items = items.filter(i => {
        if (i.path && allowedPaths.includes(i.path)) return true;
        return false;
      });
      
      if (allowedPaths.includes('users')) {
        items.push({ name: 'Users & Access', icon: ShieldCheck, path: 'users' });
      }
    } else if (role === 'bam_super_admin' || role === 'bam_support') {
      items.push({ name: 'Feature Flags', icon: ToggleLeft, path: 'featureFlags' });
    } else if (role === 'branch_manager') {
      items = items.filter(i => ['Dashboard', 'Branches', 'Players', 'Teams', 'Sessions', 'Calendar', 'Merchandise', 'Technical', 'Events', 'Accounting'].includes(i.name));
    } else if (role === 'technical_director') {
      items = items.filter(i => !['Merchandise', 'Accounting'].includes(i.name));
    } else if (role === 'coach') {
      items = items.filter(i => !['Merchandise', 'Accounting', 'Users & Access', 'Settings', 'Branches', 'Personnel', 'Staff'].includes(i.name));
    } else if (role !== 'admin' && role !== 'bam_super_admin') {
      items = [{ name: 'Dashboard', icon: LayoutGrid, path: 'dashboard' }];
    }

    if ((role === 'admin' || role === 'bam_super_admin') && !items.find(i => i.path === 'users')) {
      items.push({ name: 'Users & Access', icon: ShieldCheck, path: 'users' });
    }

    // Filter by SaaS Features
    items = items.filter(i => {
      if (i.name === 'Financial Reporting' && features && !features?.payroll && !features?.invoices) return false;
      if (i.name === 'Merchandise' && features && !features?.merchandise) return false;
      if (i.name === 'Events' && features && !features?.events) return false;
      if (i.name === 'Technical' && features && !features?.technical) return false;
      return true;
    });

    if (userData?.uid) {
      const savedOrder = localStorage.getItem(`sidebar_order_${userData.uid}`);
      if (savedOrder) {
        try {
          const parsedOrder = JSON.parse(savedOrder);
          if (Array.isArray(parsedOrder)) {
            items.sort((a, b) => {
              const indexA = parsedOrder.indexOf(a.name);
              const indexB = parsedOrder.indexOf(b.name);
              if (indexA === -1 && indexB === -1) return 0;
              if (indexA === -1) return 1;
              if (indexB === -1) return -1;
              return indexA - indexB;
            });
          }
        } catch (e) {
          console.error("Failed to parse saved sidebar order");
        }
      }
    }

    setNavItems(items);
  }, [userData, roles, features]);

  const toggleMenu = (name: string) => {
    setOpenMenus(prev => prev.includes(name) ? prev.filter(m => m !== name) : [...prev, name]);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setNavItems((items) => {
        const oldIndex = items.findIndex((item) => item.name === active.id);
        const newIndex = items.findIndex((item) => item.name === over.id);
        const newItems = arrayMove(items, oldIndex, newIndex);
        if (userData?.uid) {
          localStorage.setItem(`sidebar_order_${userData.uid}`, JSON.stringify(newItems.map(i => i.name)));
        }
        return newItems;
      });
    }
  };

  const SortableItem = ({ item }: { item: any, key?: string }) => {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.name });
    const style = { transform: CSS.Transform.toString(transform), transition };
    const isFixed = item.name === 'Dashboard' || item.name === 'Settings';

    return (
      <div ref={setNodeRef} style={style} {...(isFixed ? {} : { ...attributes, ...listeners })}>
        <button
          onClick={() => item.subItems ? toggleMenu(item.name) : item.path && setActiveTab(item.path)}
          className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === item.path
              ? isDarkMode 
                ? 'bg-zinc-800 text-white shadow-lg shadow-black/20' 
                : 'bg-white text-zinc-900 shadow-sm border border-zinc-200/50'
              : isDarkMode 
                ? 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100' 
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <item.icon size={18} />
            {!isSidebarCollapsed && (
              <>
                {item.name}
                {item.name === 'Merchandise' && pendingOrdersCount > 0 && (
                  <span className="flex h-5 min-w-[20px] px-1.5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white ml-auto">
                    {pendingOrdersCount}
                  </span>
                )}
              </>
            )}
          </div>
          {!isSidebarCollapsed && item.subItems && <ChevronDown size={16} className={`transition-transform ${openMenus.includes(item.name) ? 'rotate-180' : ''}`} />}
        </button>
        {item.subItems && openMenus.includes(item.name) && (
          <div className="pl-10 pr-4 space-y-1 mt-1">
            {item.subItems.map((subItem: any) => (
              <button
                key={subItem.name}
                onClick={() => setActiveTab(subItem.path)}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === subItem.path
                    ? isDarkMode ? 'text-white bg-zinc-800/50 shadow-sm' : 'text-zinc-900 bg-white shadow-sm border border-zinc-200/50'
                    : isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-900 hover:bg-white/50'
                }`}
              >
                {subItem.name}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} h-full flex-shrink-0 border-r flex flex-col relative z-30 transition-colors duration-300 ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-[#F9FAFB] border-zinc-200'}`}>
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {academyPhoto ? (
            <img src={academyPhoto} alt="Logo" className={`transition-all duration-300 ${isSidebarCollapsed ? 'w-8 h-8' : 'w-8 h-8'} rounded-lg object-cover`} />
          ) : (
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xs ${
              sport === 'basketball' ? 'bg-orange-500' : sport === 'martial_arts' ? 'bg-red-700' : sport === 'football' ? 'bg-emerald-600' : 'bg-blue-600'
            }`}>
              {academyTitle ? academyTitle[0].toUpperCase() : 'A'}
            </div>
          )}
          {!isSidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <h1 className={`text-sm font-black tracking-tight truncate ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>{academyTitle || 'My Academy'}</h1>
              <span className="text-[9px] font-black uppercase text-orange-500 tracking-widest">{sport?.replace('_', ' ')}</span>
            </div>
          )}
        </div>
        {!isSidebarCollapsed && (
          <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-300 transition-colors">
             <ChevronsLeft size={16} />
          </button>
        )}
        {isSidebarCollapsed && (
          <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="mx-auto p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-300 transition-colors">
             <ChevronsRight size={16} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={navItems.map(i => i.name)} strategy={verticalListSortingStrategy}>
            <nav className="px-3 py-2 space-y-0.5">
              {navItems.map((item) => (
                <SortableItem key={item.name} item={item} />
              ))}
            </nav>
          </SortableContext>
        </DndContext>
      </div>

      <div className={`p-4 border-t ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'} ${isBottomCollapsed && !isSidebarCollapsed ? 'space-y-2' : 'space-y-4'}`}>
        {!isSidebarCollapsed && (
          <button 
            onClick={() => setIsBottomCollapsed(!isBottomCollapsed)}
            className={`w-full flex items-center justify-between px-2 text-[10px] font-black uppercase tracking-widest transition-colors ${
              isDarkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            <span>Tools & Portals</span>
            <ChevronDown size={14} className={`transition-transform duration-300 ${isBottomCollapsed ? 'rotate-180' : ''}`} />
          </button>
        )}

        <AnimatePresence initial={false}>
          {(!isBottomCollapsed || isSidebarCollapsed) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden space-y-4 pt-2"
            >
              {!isSidebarCollapsed && (
                <div className="space-y-1 px-2 mb-4">
                  <button
                    onClick={() => navigate('/coach')}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-bold transition-colors bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                  >
                    <span className="flex items-center gap-2">
                      <GraduationCap size={14} />
                      Coach Portal
                    </span>
                    <ChevronRight size={12} />
                  </button>
                  <button
                    onClick={() => navigate('/technical-portal')}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-bold transition-colors bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/20"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpenText size={14} />
                      Technical Portal
                    </span>
                    <ChevronRight size={12} />
                  </button>
                  <button
                    onClick={() => navigate('/client')}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-bold transition-colors bg-blue-500/10 text-blue-600 hover:bg-blue-500/20"
                  >
                    <span className="flex items-center gap-2">
                      <User size={14} />
                      Client Portal
                    </span>
                    <ChevronRight size={12} />
                  </button>
                </div>
              )}

              {usageStats && !isSidebarCollapsed && (
                <div className="px-2 space-y-3">
                  <div className="flex flex-col gap-2">
                    {['players', 'coaches'].map(key => {
                      const stat = usageStats[key];
                      if (!stat || !stat.total) return null;
                      return (
                        <div key={key} className="space-y-1">
                          <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-zinc-500">
                            <span>{key}</span>
                            <span className={stat.percent >= 80 ? 'text-orange-500' : ''}>{stat.current} / {stat.total}</span>
                          </div>
                          <div className="h-1 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-1000 ${stat.percent >= 90 ? 'bg-red-500' : stat.percent >= 70 ? 'bg-orange-500' : 'bg-blue-500'}`}
                              style={{ width: `${Math.min(stat.percent, 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                {onRestartWizard && ['admin', 'Admin', 'bam_super_admin', 'bam_support', 'academy_admin'].includes(userData?.role || '') && !isSidebarCollapsed && (
                  <button 
                    onClick={onRestartWizard}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold transition-colors bg-orange-500/10 text-orange-600 hover:bg-orange-500/20"
                  >
                    <Settings size={18} />
                    Setup Wizard
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {!isSidebarCollapsed && (
          <div className="pt-2 flex flex-col items-center justify-center text-[10px] text-zinc-400 dark:text-zinc-500 font-medium tracking-tight">
            {BAM_VERSION}
          </div>
        )}
      </div>
    </div>
  );
};
