import React, { useState, useMemo } from 'react';
import { 
  Users, DollarSign, Calendar, Filter, UserCheck, 
  Wallet, FileText, Download, Activity, CheckCircle2, Search
} from 'lucide-react';
import { collection } from 'firebase/firestore';
import { db } from '../firebase';
import { toast } from 'sonner';

import { addDoc } from '../utils/audit';

interface CoachPayrollProps {
  isDarkMode: boolean;
  coaches: any[];
  classes: any[];
  games: any[];
  coachPayments: any[];
  currentUser: any;
  activeButtonColor: string;
  onGenerateInvoice?: (data: any) => void;
}

export const CoachPayroll: React.FC<CoachPayrollProps> = ({
  isDarkMode, coaches, classes, games, coachPayments, currentUser, activeButtonColor, onGenerateInvoice
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [coachSearch, setCoachSearch] = useState('');
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);

  // Constants
  const baseClasses = 'p-6 py-8 rounded-xl border flex flex-col shadow-sm transition-all relative overflow-hidden group';
  const bgClasses = isDarkMode ? 'bg-zinc-950/50 border-zinc-900/50 hover:bg-zinc-950 hover:border-zinc-800' : 'bg-white border-zinc-100 hover:border-zinc-200';

  // Summarize payroll data for all coaches
  const payrollSummary = useMemo(() => {
    return coaches.map(coach => {
      const coachClasses = classes.filter(c => c.coachAttendance?.some((a: any) => a.coachId === coach.uid));
      const coachGames = games.filter(g => g.status === 'completed' && g.coachAttendance?.some((a: any) => a.coachId === coach.uid));
      
      const allTimeSessions = coachClasses.length;
      const allTimeGamesCount = coachGames.length;
      const feePerSession = coach.feePerSession || 0;
      
      const totalEarned = (allTimeSessions + allTimeGamesCount) * feePerSession;
      
      const coachPaymentsList = coachPayments.filter(p => p.coachId === coach.id);
      const totalPaid = coachPaymentsList.reduce((sum, p) => sum + p.amount, 0);
      
      const netOwed = totalEarned - totalPaid;

      // Current month calculations
      const monthStart = new Date(`${selectedMonth}-01T00:00:00`);
      const nextMonth = new Date(monthStart);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const thisMonthClasses = coachClasses.filter(c => {
        const d = new Date(c.date);
        return d >= monthStart && d < nextMonth;
      });
      const thisMonthGames = coachGames.filter(c => {
        const d = new Date(c.date);
        return d >= monthStart && d < nextMonth;
      });
      const thisMonthEarned = (thisMonthClasses.length + thisMonthGames.length) * feePerSession;

      // Generate history ledger
      const ledger: any[] = [];
      coachClasses.forEach(c => ledger.push({ type: 'Session', date: c.date, amount: feePerSession, description: `Training Session` }));
      coachGames.forEach(g => ledger.push({ type: 'Game', date: g.date, amount: feePerSession, description: `Game vs ${g.opponentTeam}` }));
      coachPaymentsList.forEach(p => ledger.push({ id: p.id, type: 'Payment', date: p.date, amount: -p.amount, description: 'Payout' }));
      
      ledger.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      return {
        ...coach,
        allTimeSessions,
        allTimeGamesCount,
        totalEarned,
        totalPaid,
        netOwed,
        thisMonthEarned,
        thisMonthSessions: thisMonthClasses.length + thisMonthGames.length,
        ledger
      };
    }).sort((a, b) => b.netOwed - a.netOwed); // Sort by highest owed first
  }, [coaches, classes, games, coachPayments, selectedMonth]);

  const filteredCoaches = payrollSummary.filter(c => 
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(coachSearch.toLowerCase())
  );

  const totalOwedByAcademy = payrollSummary.reduce((sum, c) => sum + Math.max(0, c.netOwed), 0);
  const totalPaidByAcademy = payrollSummary.reduce((sum, c) => sum + Math.max(0, c.totalPaid), 0);

  // Manual payment state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [targetCoachForPayment, setTargetCoachForPayment] = useState<any | null>(null);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCoachForPayment || !paymentAmount || isNaN(Number(paymentAmount))) return;

    try {
      await addDoc(collection(db, 'coachPayments'), {
        coachId: targetCoachForPayment.id,
        amount: Number(paymentAmount),
        paymentMethod: 'cash',
        date: new Date().toISOString(),
        uid: currentUser.uid
      });
      toast.success('Payment recorded successfully');
      setShowPaymentModal(false);
      setPaymentAmount('');
      setTargetCoachForPayment(null);
    } catch (error) {
      console.error(error);
      toast.error('Failed to record payment');
    }
  };

  
  const handleExportReport = () => {
    let csv = 'Coach Name,Base Rate ($),Sessions (This Month),Earned (This Month),Total Paid,Net Owed\n';
    payrollSummary.forEach(c => {
      csv += `${c.firstName} ${c.lastName},${c.feePerSession || 0},${c.thisMonthSessions},${c.thisMonthEarned.toFixed(2)},${c.totalPaid.toFixed(2)},${c.netOwed.toFixed(2)}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Payroll_Report_${selectedMonth}.csv`;
    link.click();
  };

  const selectedCoachData = selectedCoachId ? payrollSummary.find(c => c.id === selectedCoachId) : null;

  return (
    <div className="space-y-6">
      {/* Top Header stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${baseClasses} ${bgClasses}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-100'} border`}>
             <Wallet size={20} className="text-zinc-500" />
            </div>
            <h3 className="font-bold tracking-tight">Total Unpaid Dues</h3>
          </div>
          <div className="mt-auto">
            <h1 className="text-4xl font-light tracking-tighter text-red-500">${totalOwedByAcademy.toFixed(2)}</h1>
            <p className="text-xs uppercase tracking-wider text-zinc-500 font-medium mt-2">Across {payrollSummary.filter(c => c.netOwed > 0).length} coaches</p>
          </div>
        </div>

        <div className={`${baseClasses} ${bgClasses}`}>
          <div className="flex items-center gap-3 mb-6">
             <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-100'} border`}>
             <DollarSign size={20} className="text-zinc-500" />
            </div>
            <h3 className="font-bold tracking-tight">Total All-Time Paid</h3>
          </div>
          <div className="mt-auto">
            <h1 className="text-4xl font-light tracking-tighter text-green-500">${totalPaidByAcademy.toFixed(0)}</h1>
            <p className="text-xs uppercase tracking-wider text-zinc-500 font-medium mt-2">Historical payouts</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 items-center w-full max-w-xl">
        <div className="flex-1 flex gap-2">
          <button 
            onClick={handleExportReport}
            className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 font-bold transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}
          >
            <Download size={16} /> Export Report
          </button>
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-3 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Search coaches..." 
            value={coachSearch}
            onChange={(e) => setCoachSearch(e.target.value)}
            className={`w-full p-2.5 pl-10 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} focus:outline-none focus:ring-2`}
            style={{ '--tw-ring-color': activeButtonColor } as any}
          />
         </div>
        </div>
        <div className="relative w-48">
          <Calendar size={16} className="absolute left-3 top-3 text-zinc-400" />
          <input 
            type="month" 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className={`w-full p-2.5 pl-10 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} focus:outline-none`}
          />
        </div>
      </div>

      <div className={`rounded-xl border ${isDarkMode ? 'bg-zinc-950/50 border-zinc-800/50' : 'bg-white border-zinc-200'} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={`${isDarkMode ? 'bg-zinc-900/50 text-zinc-400' : 'bg-zinc-50 text-zinc-500'} uppercase tracking-wider font-semibold text-[10px]`}>
              <tr>
                <th className="p-4 text-left font-medium">Coach</th>
                <th className="p-4 text-center font-medium">Rate</th>
                <th className="p-4 text-center font-medium">This Month Sessions</th>
                <th className="p-4 text-right font-medium">This Month Earned</th>
                <th className="p-4 text-right font-medium">Total Earned</th>
                <th className="p-4 text-right font-medium">Total Paid</th>
                <th className="p-4 text-right font-medium text-red-500">Net Owed</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/50">
              {filteredCoaches.map(coach => (
                <tr key={coach.id} className={`${isDarkMode ? 'hover:bg-zinc-900/50' : 'hover:bg-zinc-50'} transition-colors`}>
                  <td className="p-3 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${coach.isArchived ? 'bg-zinc-500' : 'bg-zinc-800'}`}>
                      {coach.firstName.charAt(0)}{coach.lastName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold dark:text-zinc-100 text-zinc-900">{coach.firstName} {coach.lastName}</p>
                      {coach.isArchived && <span className="text-[9px] uppercase bg-red-100 text-red-600 px-1 rounded-sm">Archived</span>}
                    </div>
                  </td>
                  <td className="p-3 text-center text-zinc-500 dark:text-zinc-400">${coach.feePerSession}/session</td>
                  <td className="p-3 text-center font-medium">{coach.thisMonthSessions}</td>
                  <td className="p-3 text-right font-bold text-green-600 dark:text-green-500">${coach.thisMonthEarned.toFixed(0)}</td>
                  <td className="p-3 text-right text-zinc-600 dark:text-zinc-400">${coach.totalEarned.toFixed(0)}</td>
                  <td className="p-3 text-right text-emerald-600 dark:text-emerald-500">${coach.totalPaid.toFixed(0)}</td>
                  <td className={`p-4 text-right font-bold ${coach.netOwed > 0 ? 'text-red-500' : 'text-zinc-400'}`}>
                    ${coach.netOwed.toFixed(2)}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => setSelectedCoachId(selectedCoachId === coach.id ? null : coach.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${selectedCoachId === coach.id ? 'bg-zinc-200 dark:bg-zinc-700' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
                      >
                        Ledger
                      </button>
                      <button 
                        onClick={() => { setTargetCoachForPayment(coach); setShowPaymentModal(true); setPaymentAmount(coach.netOwed > 0 ? String(coach.netOwed) : ''); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${coach.netOwed > 0 ? 'bg-zinc-900 text-white hover:bg-zinc-800' : 'bg-zinc-100 text-zinc-400 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-500'}`}
                      >
                        Pay
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ledger View */}
      {selectedCoachData && (
        <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-zinc-950/50 border-zinc-800' : 'bg-white border-zinc-200'} shadow-sm`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Ledger: {selectedCoachData.firstName} {selectedCoachData.lastName}</h3>
            <button onClick={() => setSelectedCoachId(null)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
              <span className="text-sm font-bold">Close</span>
            </button>
          </div>
          
          <div className="max-h-[400px] overflow-y-auto pr-2">
            <div className="space-y-3">
              {selectedCoachData.ledger.map((entry: any, i: number) => {
                const isPayment = entry.type === 'Payment';
                const dateObj = new Date(entry.date);
                const displayDate = isNaN(dateObj.getTime()) ? entry.date : dateObj.toLocaleDateString();

                return (
                  <div key={i} className={`p-4 rounded-xl flex items-center justify-between border ${isDarkMode ? 'bg-zinc-900/30 border-zinc-800/50' : 'bg-zinc-50 border-zinc-100'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${isPayment ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'}`}>
                        {isPayment ? <DollarSign size={16} /> : <Activity size={16} />}
                      </div>
                      <div>
                        <p className="font-bold">{entry.type}</p>
                        <p className="text-xs text-zinc-500">{entry.description} • {displayDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`text-lg font-light ${isPayment ? 'text-emerald-500' : 'text-zinc-900 dark:text-white'}`}>
                        {isPayment ? '' : '+'}${Math.abs(entry.amount).toFixed(2)}
                      </div>
                      {isPayment && onGenerateInvoice && (
                        <button 
                          onClick={() => onGenerateInvoice({
                            type: 'payroll',
                            recipientName: `${selectedCoachData.firstName} ${selectedCoachData.lastName}`,
                            amount: Math.abs(entry.amount),
                            date: entry.date,
                            notes: `Payroll Payout - ${selectedCoachData.firstName} ${selectedCoachData.lastName}`,
                            status: 'paid',
                            documentType: 'receipt',
                            relatedDoc: entry.id ? { id: entry.id, collection: 'coachPayments' } : null
                          })}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-emerald-500 transition-colors"
                          title="Generate Invoice/Receipt"
                        >
                          <FileText size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {selectedCoachData.ledger.length === 0 && (
                <div className="text-center p-6 text-zinc-500">
                  <p>No transactions found for this coach.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && targetCoachForPayment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} border p-6 rounded-3xl max-w-sm w-full shadow-2xl`}>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Record Payment</h2>
                <p className="text-sm text-zinc-500 mt-1">For {targetCoachForPayment.firstName} {targetCoachForPayment.lastName}</p>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500">
                <CheckCircle2 size={24} className="opacity-0" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-2 block">Outstanding Balance</label>
                <div className="text-3xl font-light text-red-500 mb-4">${targetCoachForPayment.netOwed.toFixed(2)}</div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-2 block">Payment Amount ($)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  required
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                  className={`w-full p-4 text-2xl font-light rounded-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200'} focus:outline-none focus:ring-2`}
                  style={{'--tw-ring-color': activeButtonColor} as any}
                  placeholder="0.00"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowPaymentModal(false)} className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${isDarkMode ? 'bg-zinc-900 text-zinc-400 hover:text-white' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'}`}>
                  Cancel
                </button>
                <button type="submit" className="flex-2 py-3 px-6 rounded-xl text-white font-bold transition-all" style={{ backgroundColor: activeButtonColor, opacity: 0.9 }}>
                  Submit Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
