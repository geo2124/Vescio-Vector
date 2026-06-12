import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  Users, DollarSign, TrendingUp, PieChart as PieChartIcon, 
  Calendar, Building2, Download, Table as TableIcon, BarChart2, AlertCircle, Filter, Medal, Truck
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface ReportsPageProps {
  isDarkMode: boolean;
  coaches: any[];
  teams: any[];
  players: any[];
  classes: any[];
  attendances: any[];
  payments: any[];
  merchandise: any[];
  merchOrders: any[];
  branches: any[];
  staff: any[];
  expenses: any[];
  games: any[];
  coachPayments: any[];
  activeButtonColor: string;
  colorMap: Record<string, string>;
  userData: any;
  suppliers?: any[];
  merchPurchases?: any[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#84cc16'];

const ReportSection: React.FC<{
  title: string;
  icon: React.ReactNode;
  data: any[];
  columns: { header: string; accessor: string; isCurrency?: boolean }[];
  chart?: React.ReactNode;
  isDarkMode: boolean;
  colorMap: Record<string, string>;
  activeButtonColor: string;
  userData: any;
}> = ({ title, icon, data, columns, chart, isDarkMode, colorMap, activeButtonColor, userData }) => {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>(chart ? 'chart' : 'table');

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(title, 14, 15);
    autoTable(doc, {
      head: [columns.map(c => c.header)],
      body: data.map(row => columns.map(c => {
        let val = row[c.accessor];
        if (c.isCurrency && val !== undefined) val = `$${Number(val).toFixed(2)}`;
        return String(val || '');
      })),
      startY: 20,
    });
    doc.save(`${(title || 'Report').replace(/\s+/g, '_')}.pdf`);
  };

  const exportXLS = () => {
    const sheetData = data.map(row => {
      const rowObject: any = {};
      columns.forEach(c => {
        let val = row[c.accessor];
        if (c.isCurrency && val !== undefined) val = `${userData?.currency || '$'}${Number(val).toFixed(2)}`;
        rowObject[c.header] = val;
      });
      return rowObject;
    });
    const ws = XLSX.utils.json_to_sheet(sheetData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `${(title || 'Report').replace(/\s+/g, '_')}.xlsx`);
  };

  return (
    <div className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
            {icon}
          </div>
          <h3 className="font-black text-xl tracking-tight dark:text-zinc-100">{title}</h3>
        </div>
        <div className="flex gap-1.5 p-1 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 relative z-10">
          {chart && (
            <button 
              onClick={() => setViewMode('chart')} 
              title="Chart View" 
              className={`p-2 rounded-lg transition-all ${viewMode === 'chart' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-md' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
            >
              <BarChart2 size={16} />
            </button>
          )}
          <button 
            onClick={() => setViewMode('table')} 
            title="Table View" 
            className={`p-2 rounded-lg transition-all ${viewMode === 'table' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-md' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
          >
            <TableIcon size={16} />
          </button>
          <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800 self-center mx-1" />
          <button onClick={exportPDF} title="PDF" className="px-2.5 text-[10px] font-black uppercase text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all">PDF</button>
          <button onClick={exportXLS} title="Excel" className="px-2.5 text-[10px] font-black uppercase text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all">Excel</button>
        </div>
      </div>
      <div className="h-[300px] overflow-y-auto custom-scrollbar">
        {viewMode === 'chart' && chart ? chart : (
          <table className="w-full text-sm text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className={`border-b border-zinc-100 dark:border-zinc-800/50 ${isDarkMode ? 'bg-zinc-900/40' : 'bg-zinc-50/50'}`}>
                {columns.map(c => <th key={c.header} className="p-3 font-black text-zinc-400 uppercase text-[10px] tracking-widest">{c.header}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan={columns.length} className="text-center py-12 text-zinc-500 font-bold uppercase text-[10px] tracking-widest">No data available</td></tr>
              ) : (
                data.map((row, i) => (
                  <tr key={i} className="border-b border-zinc-50 dark:border-zinc-800/20 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-all">
                    {columns.map(c => (
                      <td key={c.header} className={`p-3 dark:text-zinc-300 ${c.isCurrency ? 'font-black dark:text-zinc-100' : ''}`}>
                        {c.isCurrency && row[c.accessor] !== undefined ? `${userData?.currency || '$'} ${Number(row[c.accessor]).toLocaleString()}` : row[c.accessor]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export const ReportsPage: React.FC<ReportsPageProps> = ({
  isDarkMode, coaches, teams, players, classes, attendances, payments,
  merchandise, merchOrders, branches, staff, expenses, games, coachPayments, activeButtonColor, colorMap, userData,
  suppliers = [], merchPurchases = []
}) => {
  const [reportType, setReportType] = useState<'data' | 'financial' | 'merchandising' | 'ledger'>('data');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterBranchId, setFilterBranchId] = useState('all');
  const [filterTeamId, setFilterTeamId] = useState('all');

  // --- Filtering Datasets ---
  const applyFilters = (dateField: string, itemBranchId: string | undefined, itemTeamId: string | undefined) => {
    if (filterStartDate && dateField < filterStartDate) return false;
    if (filterEndDate && dateField > filterEndDate) return false;
    if (filterBranchId !== 'all' && itemBranchId !== filterBranchId) return false;
    if (filterTeamId !== 'all' && itemTeamId !== filterTeamId) return false;
    return true;
  };

  const filteredPayments = useMemo(() => payments.filter(p => {
    const player = players.find(pl => pl.id === p.playerId);
    return applyFilters(p.date || '', player?.branchId, player?.teamId);
  }), [payments, players, filterStartDate, filterEndDate, filterBranchId, filterTeamId]);

  const filteredExpenses = useMemo(() => expenses.filter(e => {
    return applyFilters(e.date || '', e.branchId, undefined);
  }), [expenses, filterStartDate, filterEndDate, filterBranchId, filterTeamId]);

  const filteredCoachPayments = useMemo(() => coachPayments.filter(c => {
    const coach = coaches.find(co => co.id === c.coachId);
    return applyFilters(c.date || '', coach?.branchId, undefined);
  }), [coachPayments, coaches, filterStartDate, filterEndDate, filterBranchId, filterTeamId]);

  const filteredMerchOrders = useMemo(() => merchOrders.filter(o => {
    return applyFilters(o.date || '', undefined, undefined);
  }), [merchOrders, filterStartDate, filterEndDate, filterBranchId, filterTeamId]);

  const filteredMerchPurchases = useMemo(() => merchPurchases.filter(p => {
    return applyFilters(p.date || '', undefined, undefined);
  }), [merchPurchases, filterStartDate, filterEndDate, filterBranchId, filterTeamId]);

  const filteredClasses = useMemo(() => classes.filter(c => {
    return applyFilters(c.date || '', c.branchId, c.teamId);
  }), [classes, filterStartDate, filterEndDate, filterBranchId, filterTeamId]);

  // --- Data Reports Calculations ---
  const playerAgeDist = useMemo(() => {
    const dist: Record<string, number> = {};
    players.forEach(p => {
      if (filterBranchId !== 'all' && p.branchId !== filterBranchId) return;
      if (filterTeamId !== 'all' && p.teamId !== filterTeamId) return;
      dist[p.ageCategory] = (dist[p.ageCategory] || 0) + 1;
    });
    return Object.entries(dist).map(([name, value]) => ({ name, value }));
  }, [players, filterBranchId, filterTeamId]);

  const teamSizeDist = useMemo(() => {
    return teams.filter(t => filterBranchId === 'all' || t.primaryBranchId === filterBranchId).map(t => ({
      name: t.name,
      players: t.playerIds?.length || 0
    })).sort((a, b) => b.players - a.players);
  }, [teams, filterBranchId]);

  const branchPlayerDist = useMemo(() => {
    const dist: Record<string, number> = {};
    players.forEach(p => {
      if (filterTeamId !== 'all' && p.teamId !== filterTeamId) return;
      const branch = branches.find(b => b.id === p.branchId);
      const name = branch ? branch.name : 'Unknown';
      dist[name] = (dist[name] || 0) + 1;
    });
    return Object.entries(dist).map(([name, value]) => ({ name, value }));
  }, [players, branches, filterTeamId]);

  const attendanceTrends = useMemo(() => {
    const trends: Record<string, { present: number, total: number }> = {};
    attendances.forEach(a => {
      const session = filteredClasses.find(c => c.id === a.classId);
      if (session) {
        const date = session.date;
        if (!trends[date]) trends[date] = { present: 0, total: 0 };
        if (a.status === 'present') trends[date].present += 1;
        trends[date].total += 1;
      }
    });
    return Object.entries(trends)
      .map(([date, data]) => ({
        date,
        rate: Math.round((data.present / data.total) * 100)
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-15);
  }, [attendances, filteredClasses]);

  // --- Financial Reports Calculations ---
  // Main Financials (Excluding Merchandising)
  const totalRevenue = useMemo(() => {
    return filteredPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [filteredPayments]);

  const totalExpenses = useMemo(() => {
    const generalEx = filteredExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const coachEx = filteredCoachPayments.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    return generalEx + coachEx;
  }, [filteredExpenses, filteredCoachPayments]);

  const netProfit = totalRevenue - totalExpenses;

  const monthlyFinancials = useMemo(() => {
    const trends: Record<string, { revenue: number, expense: number }> = {};
    
    filteredPayments.forEach(p => {
      const month = p.date.substring(0, 7);
      if (!trends[month]) trends[month] = { revenue: 0, expense: 0 };
      trends[month].revenue += Number(p.amount) || 0;
    });

    filteredExpenses.forEach(e => {
      const month = (e.date || '').substring(0, 7);
      if (month) {
        if (!trends[month]) trends[month] = { revenue: 0, expense: 0 };
        trends[month].expense += Number(e.amount) || 0;
      }
    });

    filteredCoachPayments.forEach(c => {
      const month = (c.date || '').substring(0, 7);
      if (month) {
        if (!trends[month]) trends[month] = { revenue: 0, expense: 0 };
        trends[month].expense += Number(c.amount) || 0;
      }
    });

    return Object.entries(trends)
      .map(([month, data]) => ({
        month,
        revenue: data.revenue,
        expense: data.expense,
        profit: data.revenue - data.expense
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredPayments, filteredExpenses, filteredCoachPayments]);

  // Merchandising Financials
  const merchTotalRevenue = useMemo(() => {
    return filteredMerchOrders.reduce((sum, o) => sum + (Number(o.amountPaid) || 0), 0);
  }, [filteredMerchOrders]);

  const merchTotalExpenses = useMemo(() => {
    return filteredMerchPurchases.reduce((sum, p) => sum + (Number(p.totalCost) || 0), 0);
  }, [filteredMerchPurchases]);

  const merchNetProfit = merchTotalRevenue - merchTotalExpenses;

  const merchMonthlyFinancials = useMemo(() => {
    const trends: Record<string, { revenue: number, expense: number }> = {};
    
    filteredMerchOrders.forEach(o => {
      const month = (o.date || '').substring(0, 7);
      if (month) {
        if (!trends[month]) trends[month] = { revenue: 0, expense: 0 };
        trends[month].revenue += Number(o.amountPaid) || 0;
      }
    });

    filteredMerchPurchases.forEach(p => {
      const month = (p.date || '').substring(0, 7);
      if (month) {
        if (!trends[month]) trends[month] = { revenue: 0, expense: 0 };
        trends[month].expense += Number(p.totalCost) || 0;
      }
    });

    return Object.entries(trends)
      .map(([month, data]) => ({
        month,
        revenue: data.revenue,
        expense: data.expense,
        profit: data.revenue - data.expense
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredMerchOrders, filteredMerchPurchases]);

  const ledgerEntries = useMemo(() => {
    const entries: any[] = [];
    filteredPayments.forEach(p => entries.push({ date: p.date, description: 'Member Payment', type: 'Credit', amount: Number(p.amount) || 0, category: 'Main' }));
    filteredMerchOrders.forEach(o => entries.push({ date: o.date, description: 'Merch Sale', type: 'Credit', amount: Number(o.amountPaid) || 0, category: 'Merchandise' }));
    filteredExpenses.forEach(e => entries.push({ date: e.date, description: e.title || 'Overhead', type: 'Debit', amount: Number(e.amount) || 0, category: 'Main' }));
    filteredMerchPurchases.forEach(p => entries.push({ date: p.date, description: 'Merch Purchase', type: 'Debit', amount: Number(p.totalCost) || 0, category: 'Merchandise' }));
    filteredCoachPayments.forEach(c => entries.push({ date: c.date, description: 'Coach Payroll', type: 'Debit', amount: Number(c.amount) || 0, category: 'Main' }));
    return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredPayments, filteredMerchOrders, filteredExpenses, filteredMerchPurchases, filteredCoachPayments]);

  const branchProfitability = useMemo(() => {
    const data: Record<string, { revenue: number, expense: number }> = {};
    
    branches.forEach(b => {
      data[b.name] = { revenue: 0, expense: 0 };
    });

    filteredPayments.forEach(p => {
      const player = players.find(pl => pl.id === p.playerId);
      if (player) {
        const branch = branches.find(b => b.id === player.branchId);
        if (branch && data[branch.name]) data[branch.name].revenue += Number(p.amount) || 0;
      }
    });

    filteredExpenses.forEach(e => {
      const branch = branches.find(b => b.id === e.branchId);
      if (branch && data[branch.name]) data[branch.name].expense += Number(e.amount) || 0;
    });

    filteredCoachPayments.forEach(c => {
      const coach = coaches.find(co => co.id === c.coachId);
      if (coach) {
        const branch = branches.find(b => b.id === coach.branchId);
        if (branch && data[branch.name]) data[branch.name].expense += Number(c.amount) || 0;
      }
    });

    return Object.entries(data).map(([name, vals]) => ({
      name,
      revenue: vals.revenue,
      expense: vals.expense,
      profit: vals.revenue - vals.expense
    })).filter(b => b.revenue > 0 || b.expense > 0);
  }, [filteredPayments, players, branches, filteredExpenses, filteredCoachPayments, coaches]);

  const teamProfitability = useMemo(() => {
    const data: Record<string, number> = {};
    
    teams.forEach(t => {
      if (filterBranchId !== 'all' && t.primaryBranchId !== filterBranchId) return;
      data[t.name] = 0;
    });

    filteredPayments.forEach(p => {
      const player = players.find(pl => pl.id === p.playerId);
      if (player && player.teamId) {
        const team = teams.find(t => t.id === player.teamId);
        if (team && data[team.name] !== undefined) {
          data[team.name] += Number(p.amount) || 0;
        }
      }
    });

    return Object.entries(data).map(([name, revenue]) => ({
      name,
      revenue
    })).filter(t => t.revenue > 0).sort((a,b) => b.revenue - a.revenue).slice(0, 10);
  }, [filteredPayments, players, teams, filterBranchId]);

  const coachEarningsSummary = useMemo(() => {
    return coaches.map(coach => {
      if (filterBranchId !== 'all' && coach.branchId !== filterBranchId) return null;
      
      const coachClasses = filteredClasses.filter(c => c.coachAttendance?.some((a: any) => a.coachId === coach.uid));
      const coachGames = games.filter(g => 
        g.status === 'completed' && 
        g.coachAttendance?.some((a: any) => a.coachId === coach.uid) &&
        (!filterStartDate || g.date >= filterStartDate) &&
        (!filterEndDate || g.date <= filterEndDate)
      );
      
      const sessionCount = coachClasses.length + coachGames.length;
      const feePerSession = coach.feePerSession || 0;
      const earned = sessionCount * feePerSession;
      
      const coachPaymentsList = coachPayments.filter(p => 
        p.coachId === coach.id &&
        (!filterStartDate || p.date >= filterStartDate) &&
        (!filterEndDate || p.date <= filterEndDate)
      );
      const paid = coachPaymentsList.reduce((sum, p) => sum + p.amount, 0);
      const owed = earned - paid;

      return {
        name: `${coach.firstName} ${coach.lastName}`,
        earned,
        paid,
        owed,
        sessions: sessionCount
      };
    }).filter(Boolean).filter((c: any) => c.sessions > 0 || c.paid > 0 || c.owed > 0).sort((a: any, b: any) => b.earned - a.earned) as any[];
  }, [coaches, filteredClasses, games, coachPayments, filterStartDate, filterEndDate, filterBranchId]);

  const overduePlayers = useMemo(() => {
    return players
      .filter(p => (p.accountBalance || 0) < 0)
      .filter(p => filterBranchId === 'all' || p.branchId === filterBranchId)
      .filter(p => filterTeamId === 'all' || p.teamId === filterTeamId)
      .map(p => ({
        name: `${p.firstName} ${p.lastName}`,
        balance: p.accountBalance,
        debt: Math.abs(p.accountBalance || 0),
        branch: branches.find(b => b.id === p.branchId)?.name || 'Unknown',
        team: teams.find(t => t.id === p.teamId)?.name || 'No Team',
        status: p.status || 'Active'
      }))
      .sort((a, b) => (b.debt || 0) - (a.debt || 0));
  }, [players, branches, teams, filterBranchId, filterTeamId]);

  const supplierBalances = useMemo(() => {
    const data: Record<string, { totalPurchases: number, totalPaid: number, balance: number, name: string }> = {};
    suppliers.forEach(s => {
      data[s.id] = { totalPurchases: 0, totalPaid: 0, balance: 0, name: `${s.firstName} ${s.lastName}` };
    });
    filteredMerchPurchases.forEach(p => {
      if (p.supplierId && data[p.supplierId]) {
        data[p.supplierId].totalPurchases += Number(p.totalCost) || 0;
        data[p.supplierId].totalPaid += Number(p.amountPaid) || 0;
      }
    });
    filteredExpenses.forEach(e => {
      if (e.supplierId && data[e.supplierId]) {
        data[e.supplierId].totalPaid += Number(e.amount) || 0;
      }
    });
    Object.values(data).forEach(d => {
      d.balance = d.totalPurchases - d.totalPaid;
    });
    return Object.values(data).filter(s => s.balance > 0).sort((a, b) => b.balance - a.balance);
  }, [suppliers, filteredMerchPurchases, filteredExpenses]);

  const totalAccountsPayable = useMemo(() => {
    return supplierBalances.reduce((sum, s) => sum + s.balance, 0);
  }, [supplierBalances]);

  const totalOutstandingDebt = overduePlayers.reduce((sum, p) => sum + p.debt, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 mt-2">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-zinc-500/10 pb-6">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Financial Reporting</h2>
          <p className="text-sm text-zinc-500 font-bold uppercase tracking-widest mt-1">Real-time decisions & analytics</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          {/* Filters */}
          <div className={`flex flex-wrap items-center gap-2 p-2 rounded-xl border shadow-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
            <Filter size={16} className="text-zinc-400 mx-2 hidden sm:block" />
            <div className="flex items-center gap-1">
              <input 
                type="date"
                value={filterStartDate}
                onChange={e => setFilterStartDate(e.target.value)}
                className={`p-1.5 px-2 text-xs font-bold rounded-lg border focus:ring-2 outline-none transition-all ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}
                title="Start Date"
              />
              <span className="text-zinc-500 text-xs font-black px-1">-</span>
              <input 
                type="date"
                value={filterEndDate}
                onChange={e => setFilterEndDate(e.target.value)}
                className={`p-1.5 px-2 text-xs font-bold rounded-lg border focus:ring-2 outline-none transition-all ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}
                title="End Date"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <select
                value={filterBranchId}
                onChange={e => setFilterBranchId(e.target.value)}
                className={`p-1.5 px-2 text-xs font-bold rounded-lg border focus:ring-2 outline-none transition-all ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'}`}
              >
                <option value="all">All Branches</option>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select
                value={filterTeamId}
                onChange={e => setFilterTeamId(e.target.value)}
                className={`p-1.5 px-2 text-xs font-bold rounded-lg border focus:ring-2 outline-none transition-all ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-50 border-zinc-200'} ${filterBranchId !== 'all' ? 'opacity-100' : 'opacity-70'}`}
              >
                <option value="all">All Teams</option>
                {teams.filter(t => filterBranchId === 'all' || t.primaryBranchId === filterBranchId).map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            
            {(filterStartDate || filterEndDate || filterBranchId !== 'all' || filterTeamId !== 'all') && (
              <button 
                onClick={() => { setFilterStartDate(''); setFilterEndDate(''); setFilterBranchId('all'); setFilterTeamId('all'); }}
                className="p-1.5 px-3 text-[10px] uppercase tracking-widest font-black bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors ml-1 dark:bg-red-900/30 dark:text-red-400"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setReportType('data')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                reportType === 'data'
                  ? `${colorMap[activeButtonColor] || 'bg-orange-500'} text-white shadow-sm`
                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              Operational
            </button>
            {['admin', 'branch_manager'].includes(userData?.role || '') && (
              <>
                <button
                  onClick={() => setReportType('financial')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    reportType === 'financial'
                      ? `${colorMap[activeButtonColor] || 'bg-orange-500'} text-white shadow-sm`
                      : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                  }`}
                >
                  Accounting (P&L)
                </button>
                <button
                  onClick={() => setReportType('merchandising')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    reportType === 'merchandising'
                      ? `${colorMap[activeButtonColor] || 'bg-orange-500'} text-white shadow-sm`
                      : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                  }`}
                >
                  Merchandise P&L
                </button>
                <button
                  onClick={() => setReportType('ledger')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    reportType === 'ledger'
                      ? `${colorMap[activeButtonColor] || 'bg-orange-500'} text-white shadow-sm`
                      : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                  }`}
                >
                  General Ledger
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {reportType === 'data' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ReportSection
            title="Player Age Demographics"
            icon={<Users className="text-blue-500" size={20} />}
            data={playerAgeDist}
            columns={[{ header: 'Age Group', accessor: 'name' }, { header: 'Count', accessor: 'value' }]}
            chart={
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={playerAgeDist} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={2} dataKey="value" stroke={isDarkMode ? '#111114' : '#fff'} strokeWidth={2}>
                    {playerAgeDist.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px', fontSize: '12px' }} 
                    itemStyle={{ fontWeight: '800' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }} />
                </PieChart>
              </ResponsiveContainer>
            }
            isDarkMode={isDarkMode} userData={userData}
            colorMap={colorMap}
            activeButtonColor={activeButtonColor}
          />

          <ReportSection
            title="Attendance Performance (%)"
            icon={<Calendar className="text-purple-500" size={20} />}
            data={attendanceTrends}
            columns={[{ header: 'Date', accessor: 'date' }, { header: 'Rate (%)', accessor: 'rate' }]}
            chart={
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#e4e4e7'} />
                  <XAxis dataKey="date" stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontVariant="mono" fontWeight={700} axisLine={false} tickLine={false} tickMargin={10} />
                  <YAxis stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontVariant="mono" fontWeight={700} domain={[0, 100]} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                  />
                  <Line type="monotone" dataKey="rate" name="Attendance" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            }
            isDarkMode={isDarkMode} userData={userData}
            colorMap={colorMap}
            activeButtonColor={activeButtonColor}
          />

          <ReportSection
            title="Top Teams by Roster"
            icon={<Users className="text-orange-500" size={20} />}
            data={teamSizeDist}
            columns={[{ header: 'Team Name', accessor: 'name' }, { header: 'Players', accessor: 'players' }]}
            chart={
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamSizeDist} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#e4e4e7'} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke={isDarkMode ? '#71717a' : '#52525b'} fontSize={10} width={120} fontWeight={800} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                  />
                  <Bar dataKey="players" name="Players" fill="#f59e0b" radius={[0, 8, 8, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            }
            isDarkMode={isDarkMode} userData={userData}
            colorMap={colorMap}
            activeButtonColor={activeButtonColor}
          />

          <ReportSection
            title="Geographic Distribution"
            icon={<Building2 className="text-red-500" size={20} />}
            data={branchPlayerDist}
            columns={[{ header: 'Branch Location', accessor: 'name' }, { header: 'Active Players', accessor: 'value' }]}
            chart={
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={branchPlayerDist} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" stroke={isDarkMode ? '#111114' : '#fff'} strokeWidth={2}>
                    {branchPlayerDist.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                  />
                  <Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{ fontSize: '10px', fontWeight: '800' }} />
                </PieChart>
              </ResponsiveContainer>
            }
            isDarkMode={isDarkMode} userData={userData}
            colorMap={colorMap}
            activeButtonColor={activeButtonColor}
          />
        </div>
      )}

      {reportType === 'financial' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-2">
          {/* Main Financial KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><TrendingUp size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Total Gross Revenue</p>
              <h3 className="text-3xl font-black tracking-tight text-emerald-500 relative z-10">{userData?.currency || '$'} {totalRevenue.toLocaleString()}</h3>
              <div className="mt-4 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 w-fit">
                 <TrendingUp size={10} /> <span className="text-[8px] font-black uppercase">Growth Optimized</span>
              </div>
            </div>
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><DollarSign size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Operating Expenses</p>
              <h3 className="text-3xl font-black tracking-tight text-zinc-600 dark:text-zinc-200 relative z-10">{userData?.currency || '$'} {totalExpenses.toLocaleString()}</h3>
              <div className="mt-4 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-500/10 text-zinc-500 w-fit">
                 <TrendingUp size={10} className="rotate-180" /> <span className="text-[8px] font-black uppercase">Controlled Burn</span>
              </div>
            </div>
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><BarChart2 size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Net Corporate Profit</p>
              <h3 className={`text-3xl font-black tracking-tight relative z-10 ${netProfit >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
                {userData?.currency || '$'} {netProfit.toLocaleString()}
              </h3>
              <div className={`mt-4 flex items-center gap-1.5 px-2 py-1 rounded-lg w-fit ${netProfit >= 0 ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-500'}`}>
                 <TrendingUp size={10} /> <span className="text-[8px] font-black uppercase">{netProfit >= 0 ? 'Profitable' : 'Attention Required'}</span>
              </div>
            </div>
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><AlertCircle size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Accounts Receivable</p>
              <h3 className="text-3xl font-black tracking-tight text-amber-500 relative z-10">{userData?.currency || '$'} {totalOutstandingDebt.toLocaleString()}</h3>
              <div className="mt-4 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-500/10 text-amber-500 w-fit">
                 <AlertCircle size={10} /> <span className="text-[8px] font-black uppercase">Outstanding Balances</span>
              </div>
            </div>
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><AlertCircle size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Accounts Payable</p>
              <h3 className="text-3xl font-black tracking-tight text-purple-500 relative z-10">{userData?.currency || '$'} {totalAccountsPayable.toLocaleString()}</h3>
              <div className="mt-4 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-purple-500/10 text-purple-500 w-fit">
                 <AlertCircle size={10} /> <span className="text-[8px] font-black uppercase">Supplier Balances</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ReportSection
              title="P&L Forecast Trend"
              icon={<TrendingUp className="text-blue-500" size={20} />}
              data={monthlyFinancials}
              columns={[
                { header: 'Period', accessor: 'month' }, 
                { header: 'Revenue', accessor: 'revenue', isCurrency: true }, 
                { header: 'Expense', accessor: 'expense', isCurrency: true },
                { header: 'Net Profit', accessor: 'profit', isCurrency: true }
              ]}
              chart={
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyFinancials}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#e4e4e7'} />
                    <XAxis dataKey="month" stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} axisLine={false} tickLine={false} tickMargin={10} />
                    <YAxis stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: '800', paddingTop: '20px' }} />
                    <Bar dataKey="revenue" name="Rev" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Exp" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              }
              isDarkMode={isDarkMode} userData={userData}
              colorMap={colorMap}
              activeButtonColor={activeButtonColor}
            />

            <ReportSection
              title="Profitability by Subsidiary"
              icon={<Building2 className="text-indigo-500" size={20} />}
              data={branchProfitability}
              columns={[
                { header: 'Branch', accessor: 'name' }, 
                { header: 'Revenue', accessor: 'revenue', isCurrency: true }, 
                { header: 'Profit', accessor: 'profit', isCurrency: true }
              ]}
              chart={
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={branchProfitability}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#e4e4e7'} />
                    <XAxis dataKey="name" stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                    <YAxis stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: '800', paddingTop: '20px' }} />
                    <Bar dataKey="revenue" name="Gross" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="profit" name="Net" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              }
              isDarkMode={isDarkMode} userData={userData}
              colorMap={colorMap}
              activeButtonColor={activeButtonColor}
            />

            <ReportSection
              title="Revenue Per Team"
              icon={<Medal className="text-fuchsia-500" size={20} />}
              data={teamProfitability}
              columns={[
                { header: 'Team', accessor: 'name' }, 
                { header: 'Revenue', accessor: 'revenue', isCurrency: true }
              ]}
              chart={
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={teamProfitability} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#e4e4e7'} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} width={120} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                    />
                    <Bar dataKey="revenue" name="Revenue" fill="#d946ef" radius={[0, 8, 8, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              }
              isDarkMode={isDarkMode} userData={userData}
              colorMap={colorMap}
              activeButtonColor={activeButtonColor}
            />

            <ReportSection
              title="Supplier Balances (Accounts Payable)"
              icon={<Truck className="text-purple-500" size={20} />}
              data={supplierBalances}
              columns={[
                { header: 'Supplier', accessor: 'name' }, 
                { header: 'Purchases', accessor: 'totalPurchases', isCurrency: true },
                { header: 'Paid', accessor: 'totalPaid', isCurrency: true },
                { header: 'Balance', accessor: 'balance', isCurrency: true }
              ]}
              chart={
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={supplierBalances} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#e4e4e7'} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} width={120} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                    />
                    <Bar dataKey="balance" name="Remaining Balance" fill="#a855f7" radius={[0, 8, 8, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              }
              isDarkMode={isDarkMode} userData={userData}
              colorMap={colorMap}
              activeButtonColor={activeButtonColor}
            />

            <div className="lg:col-span-2">
              <ReportSection
                title="Account Balance Audit"
                icon={<AlertCircle className="text-amber-500" size={20} />}
                data={overduePlayers}
                columns={[
                  { header: 'Principal Name', accessor: 'name' }, 
                  { header: 'Control Unit', accessor: 'team' }, 
                  { header: 'Entity', accessor: 'branch' }, 
                  { header: 'Fiscal Status', accessor: 'status' }, 
                  { header: 'Outstanding', accessor: 'debt', isCurrency: true }
                ]}
                isDarkMode={isDarkMode} userData={userData}
                colorMap={colorMap}
                activeButtonColor={activeButtonColor}
              />
            </div>
          </div>
        </div>
      )}

      {reportType === 'merchandising' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-2">
          {/* Merch Financial KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><TrendingUp size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Merch Gross Revenue</p>
              <h3 className="text-3xl font-black tracking-tight text-emerald-500 relative z-10">{userData?.currency || '$'} {merchTotalRevenue.toLocaleString()}</h3>
            </div>
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><DollarSign size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Merch Cost of Goods Sold (COGS)</p>
              <h3 className="text-3xl font-black tracking-tight text-zinc-600 dark:text-zinc-200 relative z-10">{userData?.currency || '$'} {merchTotalExpenses.toLocaleString()}</h3>
            </div>
            <div className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-5 transition-opacity pointer-events-none"><BarChart2 size={120} /></div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest relative z-10 mb-2">Merch Net Profit</p>
              <h3 className={`text-3xl font-black tracking-tight relative z-10 ${merchNetProfit >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
                {userData?.currency || '$'} {merchNetProfit.toLocaleString()}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ReportSection
              title="Merchandising P&L Trend"
              icon={<TrendingUp className="text-blue-500" size={20} />}
              data={merchMonthlyFinancials}
              columns={[
                { header: 'Period', accessor: 'month' }, 
                { header: 'Gross Revenue', accessor: 'revenue', isCurrency: true },
                { header: 'Cost (COGS)', accessor: 'expense', isCurrency: true },
                { header: 'Net Margin', accessor: 'profit', isCurrency: true }
              ]}
              chart={
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={merchMonthlyFinancials}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#27272a' : '#e4e4e7'} />
                    <XAxis dataKey="month" stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                    <YAxis stroke={isDarkMode ? '#3f3f46' : '#a1a1aa'} fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: isDarkMode ? '#18181b' : '#fff', border: isDarkMode ? '1px solid #27272a' : '1px solid #e4e4e7', borderRadius: '12px' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: '800', paddingTop: '20px' }} />
                    <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="COGS" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              }
              isDarkMode={isDarkMode} userData={userData}
              colorMap={colorMap}
              activeButtonColor={activeButtonColor}
            />
          </div>
        </div>
      )}

      {reportType === 'ledger' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-2">
          <div className="grid grid-cols-1 gap-8">
            <ReportSection
              title="General Ledger"
              icon={<DollarSign className="text-emerald-500" size={20} />}
              data={ledgerEntries.map(entry => ({
                ...entry,
                date: new Date(entry.date).toLocaleDateString(),
                displayAmount: entry.type === 'Debit' ? -Math.abs(entry.amount) : Math.abs(entry.amount)
              }))}
              columns={[
                { header: 'Date', accessor: 'date' },
                { header: 'Description', accessor: 'description' },
                { header: 'Category', accessor: 'category' },
                { header: 'Type', accessor: 'type' },
                { header: 'Amount', accessor: 'displayAmount', isCurrency: true }
              ]}
              isDarkMode={isDarkMode} 
              userData={userData}
              colorMap={colorMap}
              activeButtonColor={activeButtonColor}
            />
          </div>
        </div>
      )}
    </div>
  );
};
