import React, { useMemo } from 'react';
import { Users, Calendar, DollarSign, Trophy, Activity, BarChart3, TrendingUp, Package, MapPin, ArrowLeft, ShieldAlert, Clock } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, AreaChart, Area } from 'recharts';

interface DashboardTabProps {
  totalPlayers: number;
  totalClasses: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  activeTeamsCount: number;
  activeCoachesCount: number;
  activeBranchesCount: number;
  usageStats: any;
  clientPackage: any;
  hasPermission: (mod: string, act: string) => boolean;
  isDarkMode: boolean;
  sport?: string;
  allPlayers: any[];
  allTeams: any[];
  allBranches: any[];
  allPayments: any[];
  allMerchandise: any[];
  setActiveTab: (tab: any) => void;
  setMerchTab: (tab: any) => void;
  setSelectedBranchForDetails: (branch: any) => void;
}

export function DashboardTab({
  totalPlayers,
  totalClasses,
  totalRevenue,
  totalExpenses,
  netProfit,
  activeTeamsCount,
  activeCoachesCount,
  activeBranchesCount,
  usageStats,
  clientPackage,
  hasPermission,
  isDarkMode,
  sport = 'football',
  allPlayers,
  allTeams,
  allBranches,
  allPayments,
  allMerchandise,
  setActiveTab,
  setMerchTab,
  setSelectedBranchForDetails
}: DashboardTabProps) {

  // Generate Revenue Trend
  const revenueData = useMemo(() => {
    const monthly: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        monthly[d.toLocaleString('default', { month: 'short' })] = 0;
    }
    allPayments.filter((p: any) => !p.isArchived && (p.status === 'completed' || p.status === 'paid')).forEach((p) => {
        if (!p.date && !p.createdAt) return;
        const d = p.date ? new Date(p.date) : (p.createdAt.toDate ? p.createdAt.toDate() : new Date(p.createdAt));
        if (d.getTime() > now.getTime() - 6 * 30 * 24 * 3600 * 1000) {
            const m = d.toLocaleString('default', { month: 'short' });
            if (monthly[m] !== undefined) {
                monthly[m] += Number(p.amount) || 0;
            }
        }
    });
    return Object.keys(monthly).map(k => ({ name: k, revenue: monthly[k] }));
  }, [allPayments]);

  // Generate Players by classification (assuming age groups or team association)
  const playersByTeam = useMemo(() => {
     const counts: Record<string, number> = {};
     allPlayers.forEach(p => {
         if (p.isArchived) return;
         const team = allTeams.find(t => t.id === p.teamId);
         const name = team ? team.name : 'Unassigned';
         counts[name] = (counts[name] || 0) + 1;
     });
     return Object.keys(counts).map(k => ({ name: k, players: counts[k] })).sort((a,b) => b.players - a.players).slice(0, 5);
  }, [allPlayers, allTeams]);

  // Generate registrations over time
  const registrationData = useMemo(() => {
     const monthly: Record<string, number> = {};
     const now = new Date();
     for (let i = 5; i >= 0; i--) {
         const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
         monthly[d.toLocaleString('default', { month: 'short' })] = 0;
     }
     allPlayers.forEach(p => {
         if (p.isArchived) return;
         const d = p.createdAt?.toDate ? p.createdAt.toDate() : (p.createdAt ? new Date(p.createdAt) : new Date());
         if (d.getTime() > now.getTime() - 6 * 30 * 24 * 3600 * 1000) {
             const m = d.toLocaleString('default', { month: 'short' });
             if (monthly[m] !== undefined) {
                 monthly[m] += 1;
             }
         }
     });
     return Object.keys(monthly).map(k => ({ name: k, cumulative: monthly[k] })); // simplifying to absolute counts for now
  }, [allPlayers]);

  const sportThemes: Record<string, { color: string, icon: any }> = {
    football: { color: '#10b981', icon: Activity },
    basketball: { color: '#f97316', icon: Trophy },
    martial_arts: { color: '#991b1b', icon: Activity }
  };

  const currentTheme = sportThemes[sport as keyof typeof sportThemes] || sportThemes.football;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 mb-6 mt-2">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Academy Insights</h2>
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Real-time performance and operational overview</p>
        </div>
        <div className="flex items-center gap-2 mb-1">
           <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
           <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest leading-none">Live System Status</span>
        </div>
      </div>

      {/* Top Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className={`p-6 rounded-3xl border shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500">
              <Users size={24} />
            </div>
            <div className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ${isDarkMode ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-500/10 text-blue-600'}`}>
               Active
            </div>
          </div>
          <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-500 uppercase tracking-widest mb-1">Total Players</h3>
          <p className="text-4xl font-black tabular-nums tracking-tight text-zinc-900 dark:text-white">{totalPlayers}</p>
        </div>

        <div className={`p-6 rounded-3xl border shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-500">
              <Calendar size={24} />
            </div>
          </div>
          <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-500 uppercase tracking-widest mb-1">Total Classes</h3>
          <p className="text-4xl font-black tabular-nums tracking-tight text-zinc-900 dark:text-white">{totalClasses}</p>
        </div>

        {hasPermission('revenue', 'view') && (
          <>
            <div className={`p-6 rounded-3xl border shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-2xl bg-green-500/10 text-green-500">
                  <DollarSign size={24} />
                </div>
              </div>
              <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-500 uppercase tracking-widest mb-1">Total Revenue</h3>
              <p className="text-4xl font-black tabular-nums tracking-tight text-green-500 dark:text-green-400">${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            
            <div className={`p-6 rounded-3xl border shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 rounded-2xl bg-red-500/10 text-red-500">
                  <Activity size={24} />
                </div>
              </div>
              <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-500 uppercase tracking-widest mb-1">Total Expenses</h3>
              <p className="text-4xl font-black tabular-nums tracking-tight text-red-500 dark:text-red-400">-${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            
            <div className={`p-6 rounded-3xl border shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
              <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-2xl ${netProfit >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-500'}`}>
                  <TrendingUp size={24} />
                </div>
              </div>
              <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-500 uppercase tracking-widest mb-1">Net Profit</h3>
              <p className={`text-4xl font-black tabular-nums tracking-tight ${netProfit >= 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-orange-500 dark:text-orange-400'}`}>
                ${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </>
        )}

        <div className={`p-6 rounded-3xl border shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 rounded-2xl" style={{ color: currentTheme.color, backgroundColor: `${currentTheme.color}15` }}>
              <currentTheme.icon size={24} />
            </div>
          </div>
          <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-500 uppercase tracking-widest mb-1">Active Teams</h3>
          <p className="text-4xl font-black tabular-nums tracking-tight text-zinc-900 dark:text-white">{activeTeamsCount}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         <div className={`p-8 rounded-[2rem] border ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
            <h3 className="text-xl font-black mb-6 dark:text-white">Revenue Trend</h3>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                     <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor={currentTheme.color} stopOpacity={0.3}/>
                           <stop offset="95%" stopColor={currentTheme.color} stopOpacity={0}/>
                        </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1F1F23' : '#f4f4f5'} />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: isDarkMode ? '#52525b' : '#71717a' }} dy={10} />
                     <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: isDarkMode ? '#52525b' : '#71717a' }} tickFormatter={(val) => `$${val}`} />
                     <RechartsTooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)', padding: '16px', background: isDarkMode ? '#18181b' : '#fff', color: isDarkMode ? '#fff' : '#000' }} 
                     />
                     <Area type="monotone" dataKey="revenue" stroke={currentTheme.color} strokeWidth={4} fill="url(#colorRev)" />
                  </AreaChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className={`p-8 rounded-[2rem] border ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
            <h3 className="text-xl font-black mb-6 dark:text-white">Top Teams by Size</h3>
            <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={playersByTeam} layout="vertical" margin={{ left: 20 }}>
                     <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={isDarkMode ? '#1F1F23' : '#f4f4f5'} />
                     <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: isDarkMode ? '#52525b' : '#71717a' }} />
                     <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: isDarkMode ? '#52525b' : '#71717a' }} width={100} />
                     <RechartsTooltip 
                        cursor={{ fill: isDarkMode ? '#1F1F23' : '#f4f4f5' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)', padding: '16px', background: isDarkMode ? '#18181b' : '#fff', color: isDarkMode ? '#fff' : '#000' }} 
                     />
                     <Bar dataKey="players" fill="#6366f1" radius={[0, 8, 8, 0]} barSize={24} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className={`lg:col-span-2 p-8 rounded-[2rem] border ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-black text-xl flex items-center gap-3 dark:text-white">
              <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl"><Activity size={20} /></div>
              Plan Usage
            </h3>
            <div className="text-[10px] font-black text-zinc-500 dark:text-zinc-500 bg-zinc-500/5 px-3 py-1.5 rounded-xl tracking-widest uppercase border border-zinc-500/10">
              {clientPackage?.name || 'Standard'} Plan
            </div>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Object.entries(usageStats).map(([key, stat]: [string, any]) => (
              <div key={key}>
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                  <span className="text-zinc-500 dark:text-zinc-500">{key}</span>
                  <span className={stat.percent >= 100 ? 'text-red-500' : stat.percent >= 80 ? 'text-orange-500' : 'text-emerald-500'}>
                    {stat.current} {stat.total ? `/ ${stat.total}` : ''}
                  </span>
                </div>
                {stat.total ? (
                  <div className="h-2.5 w-full bg-zinc-100 dark:bg-zinc-900 rounded-full overflow-hidden border border-zinc-100 dark:border-zinc-800/50">
                    <div 
                      className={`h-full transition-all duration-1000 rounded-full ${stat.percent >= 100 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : stat.percent >= 80 ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]'}`}
                      style={{ width: `${Math.min(stat.percent, 100)}%` }}
                    />
                  </div>
                ) : (
                  <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mt-1">Unlimited</div>
                )}
              </div>
            ))}
          </div>
          
          {(usageStats.players?.percent >= 80 || usageStats.coaches?.percent >= 80 || usageStats.branches?.percent >= 80) && (
            <div className="mt-8 p-5 bg-orange-500/5 border border-orange-500/10 rounded-2xl flex items-center gap-5">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 text-orange-500 flex items-center justify-center shrink-0">
                <ShieldAlert size={24} />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-black text-orange-600 dark:text-orange-400 mb-1 leading-none">Limit Advisory</h4>
                <p className="text-[11px] font-medium text-orange-600/70 dark:text-orange-400/60 leading-tight">Approaching capacity for your current operational tier. Consider an allocation upgrade.</p>
              </div>
              <button onClick={() => setActiveTab('settings')} className="px-5 py-2.5 bg-orange-500 text-white text-[10px] uppercase tracking-widest font-black rounded-xl hover:bg-orange-600 transition-all active:scale-95 shadow-lg shadow-orange-500/20">
                Upgrade
              </button>
            </div>
          )}
        </div>

        <div className={`p-8 rounded-[2rem] border ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
          <h3 className="font-black text-xl mb-8 flex items-center justify-between dark:text-white leading-none">
            <span>Inventory Alert</span>
            <Package className="text-orange-500" size={24} />
          </h3>
          <div className="space-y-4">
            {(() => {
                const alerts: any[] = [];
                allMerchandise.forEach(item => {
                  if (item.inventory) {
                    Object.entries(item.inventory).forEach(([size, colors]: [string, any]) => {
                      Object.entries(colors).forEach(([color, qty]: [string, any]) => {
                        if (qty < 10) {
                          alerts.push({ id: item.id, name: item.name, size, color, qty });
                        }
                      });
                    });
                  }
                });
                
                if (alerts.length === 0) {
                  return <p className="text-[13px] text-zinc-500 dark:text-zinc-600 font-medium italic">Operational supplies within normal parameters.</p>;
                }

                return alerts.sort((a,b) => a.qty - b.qty).slice(0, 4).map((alert, idx) => (
                  <div key={`${alert.id}-${idx}`} className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 transition-all hover:bg-zinc-100 dark:hover:bg-zinc-900 group">
                    <div className="min-w-0">
                      <p className="font-black text-sm tracking-tight dark:text-zinc-100 truncate">{alert.name}</p>
                      <p className="text-[9px] font-black text-zinc-500 dark:text-zinc-500 uppercase tracking-widest">{alert.size} • {alert.color}</p>
                    </div>
                    <span className={`text-[9px] font-black px-2.5 py-1.5 rounded-lg shrink-0 ${alert.qty === 0 ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-orange-500/10 text-orange-500 border border-orange-500/20'} uppercase tracking-widest`}>
                      {alert.qty} Units
                    </span>
                  </div>
                ));
            })()}
          </div>
        </div>

        <div className={`p-8 rounded-[2rem] border ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-100'}`}>
          <h3 className="font-black text-xl mb-8 dark:text-white leading-none">Recent Enrollments</h3>
          <div className="space-y-4 flex-1">
            {allPlayers.filter(p => !p.isArchived).slice(-4).reverse().map((player: any) => {
              const team = allTeams.find((t: any) => t.id === player.teamId);
              return (
                <div key={player.id} className="flex items-center gap-4 p-3 rounded-2xl transition-all group cursor-pointer border border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:border-zinc-200 dark:hover:border-zinc-800">
                  <div className="w-11 h-11 rounded-2xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center font-black text-zinc-400 group-hover:bg-orange-500 group-hover:text-white transition-all overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    {player.photoUrl ? <img src={player.photoUrl} className="w-full h-full object-cover" /> : <span className="text-xs">{player.firstName[0]}{player.lastName[0]}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-sm truncate dark:text-zinc-100 tracking-tight">{player.firstName} {player.lastName}</p>
                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-500 truncate mt-0.5">{team?.name || 'Unassigned'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
