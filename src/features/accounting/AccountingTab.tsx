import React from 'react';
import { Edit2, Plus, Trash2, DollarSign, ArrowUpRight, ArrowDownRight, CreditCard, Filter, Download, ExternalLink, FileText, PieChart, TrendingUp, TrendingDown, Calendar, Search } from 'lucide-react';

export const AccountingTab = (props: any) => {
  const { 
        activeTab,
    isDarkMode,
    setFinanceTab,
    financeTab,
    features,
    hasPermission,
    handleNotifyOverduePayments,
    isNotifyingOverdue,
    Clock,
    AlertTriangle,
    handleRunMonthlyBilling,
    isBillingRunning,
    Zap,
    setEditingItem,
    setPaymentPlayerId,
    setPaymentPlayerSearch,
    setShowAddPayment,
    colorMap,
    activeButtonColor,
    setShowAddExpense,
    billingResults,
    CheckCircle,
    setBillingResults,
    X,
    payments,
    paymentsPage,
    ITEMS_PER_PAGE,
    allPlayers,
    userData,
    deleteDocHandler,
    setPrefilledInvoice,
    setPaymentsPage,
    expenses,
    CoachPayroll,
    allCoaches,
    classes,
    academyGames,
    coachPayments,
    currentUser,
    ReportsPage,
    activeCoaches,
    activeTeams,
    activePlayers,
    attendances,
    allPayments,
    allMerchandise,
    merchOrders,
    activeBranches,
    activeStaff,
    activeSuppliers,
    merchPurchases,
    Suspense,
    InvoiceManager,
    prefilledInvoice,
    academyMetadata,
  } = props;
  return (
    <>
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
                    Financial Reports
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
    </>
  );
};
