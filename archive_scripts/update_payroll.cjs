const fs = require('fs');

let content = fs.readFileSync('src/components/CoachPayroll.tsx', 'utf-8');

const exportFunc = `
  const handleExportReport = () => {
    let csv = 'Coach Name,Base Rate ($),Sessions (This Month),Earned (This Month),Total Paid,Net Owed\\n';
    payrollSummary.forEach(c => {
      csv += \`\${c.firstName} \${c.lastName},\${c.feePerSession || 0},\${c.thisMonthSessions},\${c.thisMonthEarned.toFixed(2)},\${c.totalPaid.toFixed(2)},\${c.netOwed.toFixed(2)}\\n\`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = \`Payroll_Report_\${selectedMonth}.csv\`;
    link.click();
  };
`;

if (!content.includes('handleExportReport')) {
  const insertPos = content.indexOf('const selectedCoachData');
  content = content.slice(0, insertPos) + exportFunc + '\n  ' + content.slice(insertPos);
}

if (!content.includes('Export Report')) {
  // Add a button beside the month selector
  content = content.replace(
    /className="relative flex-1">\s*<Search/,
    `className="flex-1 flex gap-2">
          <button 
            onClick={handleExportReport}
            className={\`px-4 py-2.5 rounded-xl border flex items-center gap-2 font-bold transition-all \${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800' : 'bg-white border-zinc-200 hover:bg-zinc-50'}\`}
          >
            <Download size={16} /> Export Report
          </button>
          <div className="relative flex-1">
            <Search`
  );
}

// Ensure the coach payments are recorded as "CASH".
if (content.includes("amount: Number(paymentAmount),")) {
  content = content.replace(
    /amount: Number\(paymentAmount\),/g,
    "amount: Number(paymentAmount),\n        paymentMethod: 'cash',"
  );
}

fs.writeFileSync('src/components/CoachPayroll.tsx', content);
