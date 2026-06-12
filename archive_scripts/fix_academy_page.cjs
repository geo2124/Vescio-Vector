const fs = require('fs');
let lines = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8').split('\n');

const snippet = `  };

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans overflow-hidden">
      <AcademySidebar 
        isDarkMode={isDarkMode} 
        toggleTheme={() => setIsDarkMode(!isDarkMode)} 
        activeTab={activeTab} 
        setActiveTab={(tab: any) => setActiveTab(tab)} 
        academyTitle={clientCustomer?.name || 'Academy'}
        academyPhoto={clientCustomer?.photoUrl}
        features={clientCustomer?.features}
        enabledPackageFeatures={clientPackage?.enabledFeatures}
        academyBranding={clientCustomer?.branding}
        academyAppearance={clientCustomer?.appearance}
        usageStats={null} 
        packageName={clientPackage?.name}
        sport={clientCustomer?.sport}
        onRestartWizard={() => setIsSetupComplete(false)}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative bg-zinc-50 dark:bg-zinc-950">
        <div className="p-4 md:p-8 w-full max-w-7xl mx-auto space-y-6">
          <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="animate-spin text-zinc-400" size={32} /></div>}>
            {activeTab === 'dashboard' && (
              <DashboardTab 
                players={players} 
                coaches={coaches} 
                teams={teams}
                academyClasses={academyClasses} 
                academyGames={academyGames}
                payments={payments} 
                classAttendances={classAttendances}
                isDarkMode={isDarkMode}
                currency={currency}
              />
            )}
            
            {activeTab === 'calendar' && (
              <AcademyCalendar 
                classes={academyClasses}
                games={academyGames}
                events={academyEvents}
                seminars={academySeminars}
                meetings={academyMeetings}
                onSessionClick={(session: any) => {
                  setActiveSession(session);
                  if (session.type === 'game') setAttendanceTab('attendance');
                  setSessionView('list');
                }}
                isDarkMode={isDarkMode}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsPage 
                players={players} 
                teams={teams} 
                branches={branches} 
                coaches={coaches}
                payments={payments} 
                expenses={expenses} 
                academyClasses={academyClasses} 
                academyGames={academyGames}
                classAttendances={classAttendances} 
                gameAttendances={gameAttendances}
              />
            )}

            {activeTab === 'settings' && <SettingsPage />}
            {activeTab === 'user-management' && <UserManagement />}
            {activeTab === 'coach-payroll' && <CoachPayroll />}
          </Suspense>

          {sessionView !== 'calendar' && activeSession && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className={\`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] \${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'} overflow-hidden shadow-xl\`}>
                <div className={\`p-6 border-b shrink-0 flex items-center justify-between \${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}\`}>
                  <h2 className="text-2xl font-bold mb-2">Session Details</h2>
                  <button type="button" onClick={() => { setActiveSession(null); setSessionView('calendar'); }} className={\`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors \${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}\`}>
                    <ArrowLeft size={16} /> Back
                  </button>
                </div>
                <div className="p-6 overflow-y-auto">
                  {activeSession.type === 'game' && activeSession.status === 'pending' ? (
                       <div className="space-y-6">
                        <h2 className="text-2xl font-bold mb-4">Pending Tech Approval</h2>
                          <div className="flex gap-2">
                            <button 
                              onClick={async () => {
                                 try { 
                                   await runTransaction(db, async (t) => {
                                      t.update(doc(db, 'academyGames', activeSession.id), { status: 'completed' });
                                   });
                                 } catch (err: any) { toast.error(err.message); }`;

const insertIndex = 3756;
lines.splice(insertIndex, 0, snippet);

fs.writeFileSync('src/components/AcademyPage.tsx', lines.join('\n'));
