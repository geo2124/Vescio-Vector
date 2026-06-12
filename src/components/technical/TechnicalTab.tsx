import React from 'react';
import { Edit2, Plus, Trash2, Folder, File, Video, Image as ImageIcon, Search, Download, ExternalLink, Calendar, Users, Activity, Target, Shield, Zap, FileText, PlaySquare, BarChart2, ClipboardList, Map, Brain } from 'lucide-react';
import SharedFolder from './SharedFolder';
import { TacticalBoard } from '../TacticalBoard';
import PracticalFile from './PracticalFile';

export const TechnicalTab = (props: any) => {
  const { 
        activeTab,
    technicalView,
    setTechnicalView,
    isDarkMode,
    hasPermission,
    FolderOpen,
    Presentation,
    features,
    CheckCircle,
    Trophy,
    userData,
    Package,
    ArrowLeft,
    Suspense,
    AgeCategories,
    colorMap,
    activeButtonColor,
    currentUser,
    deleteDocHandler,
    generateWhatsAppBroadcast,
    sport,
    OnlineMeeting,
    academyMeetings,
    setShowAddMeeting,
    setEditingItem,
    SeminarSetup,
    academySeminars,
    activeCoaches,
    setSelectedSeminarCoachIds,
    setShowAddSeminar,
    academyGames,
    allTeams,
    staff,
    coaches,
    User,
    handleApproveGame,
    Check,
    handleRejectGame,
    X,
    updateDoc,
    doc,
    db,
    toast,
    handleFirestoreError,
    OperationType,
    setIsFormSaving,
    completedGamesSearch,
    setCompletedGamesSearch,
    completedGamesTeamFilter,
    setCompletedGamesTeamFilter,
    teams,
    completedGamesCoachFilter,
    setCompletedGamesCoachFilter,
    completedGamesOpponentFilter,
    setCompletedGamesOpponentFilter,
    sortedOpponents,
    completedGamesStartDate,
    setCompletedGamesStartDate,
    completedGamesEndDate,
    setCompletedGamesEndDate,
    setGameType,
    setShowAddGame,
    handleSendGameNotification,
    Share2,
    PracticePlansReview,
    allPlayers,
    allCoaches,
    DollarSign,
    allPayments,
    MapPin,
    allBranches,
    classes,
    generateCSV,
    generateXLS,
    generatePDF,
    clientCustomer,
    addDoc,
    collection,
    serverTimestamp,
    FileSpreadsheet,
  } = props;
  return (
    <>
                {activeTab === 'technical' && (
            <div className="flex flex-col gap-4 mb-6 mt-2">
              {technicalView === 'menu' && (
                <>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4">
                    <div>
                      <h2 className="text-2xl font-black tracking-tight">Technical Hub</h2>
                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Resources & Tooling</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <button onClick={() => setTechnicalView('age_categories')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                        <Users size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Age Categories</h3>
                      <p className="text-sm text-zinc-500">Define U14, U16 etc based on birth years.</p>
                    </button>
                  {hasPermission('tech_shared_folder', 'view') && (
                    <button onClick={() => setTechnicalView('shared_folder')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                        <FolderOpen size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Shared Folder</h3>
                      <p className="text-sm text-zinc-500">Manage documents, images, and videos in a nested folder structure.</p>
                    </button>
                  )}
                  
                  {hasPermission('tech_practical_file', 'view') && (
                    <button onClick={() => setTechnicalView('practical_file')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center mb-4">
                        <FileText size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Practical File</h3>
                      <p className="text-sm text-zinc-500">Create forms, tests, and organize practical resources.</p>
                    </button>
                  )}

                  {hasPermission('tech_online_meeting', 'view') && (
                    <button onClick={() => setTechnicalView('online_meeting')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4">
                        <Video size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Online Meeting</h3>
                      <p className="text-sm text-zinc-500">Set up and share Google Meet links quickly.</p>
                    </button>
                  )}

                  {hasPermission('tech_seminar_setup', 'view') && (
                    <button onClick={() => setTechnicalView('seminar_setup')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                        <Presentation size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Seminar Setup</h3>
                      <p className="text-sm text-zinc-500">Schedule seminars and generate presence confirmation links.</p>
                    </button>
                  )}

                  {hasPermission('tech_practice_plans', 'view') && (
                    <button 
                      onClick={() => features.practicePlans ? setTechnicalView('practice_plans') : null} 
                      className={`p-4 rounded-xl shadow-sm border text-left transition-all relative ${!features.practicePlans ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'} ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} ${features.practicePlans ? 'hover:border-orange-500' : ''}`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4">
                        <ClipboardList size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Practice Plans</h3>
                      <p className="text-sm text-zinc-500">Review, approve, and manage coach practice plans.</p>
                      {!features.practicePlans && (
                        <div className="absolute top-4 right-4 text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded-full font-bold uppercase tracking-wider">
                          Disabled
                        </div>
                      )}
                    </button>
                  )}

                  {hasPermission('tech_game_approval', 'view') && (
                    <button onClick={() => setTechnicalView('game_approval')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center mb-4">
                        <CheckCircle size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Game Approval</h3>
                      <p className="text-sm text-zinc-500">Review and approve or reject newly created games.</p>
                    </button>
                  )}

                  {hasPermission('tech_completed_games', 'view') && (
                    <button onClick={() => setTechnicalView('completed_games')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                        <Trophy size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Completed Games</h3>
                      <p className="text-sm text-zinc-500">Browse and search through finished game reports and scores.</p>
                    </button>
                  )}
                  
                  {['bam_super_admin', 'bam_support', 'Admin'].includes(userData?.role || '') && (
                    <button onClick={() => setTechnicalView('data_export')} className={`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}`}>
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                        <Package size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Export Academy Data</h3>
                      <p className="text-sm text-zinc-500">Select formats and specific sections to export your academy records.</p>
                    </button>
                  )}
                </div>
                </>
              )}

              {technicalView !== 'menu' && (
                <div>
                  <button onClick={() => setTechnicalView('menu')} className="mb-6 flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 font-bold uppercase tracking-widest">
                    <ArrowLeft size={16} /> Back to Technical Menu
                  </button>
                  
                  {technicalView === 'age_categories' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading age categories...</div>}>
                      <AgeCategories 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor} 
                      />
                    </Suspense>
                  )}
                  
                  {technicalView === 'shared_folder' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading shared folder module...</div>}>
                      <SharedFolder 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor} 
                        onDelete={(id: string) => deleteDocHandler('technicalFiles', id)}
                        onBroadcast={(msg: string) => generateWhatsAppBroadcast('New Technical Resource', msg)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'practical_file' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading practical file module...</div>}>
                      <PracticalFile 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor} 
                        sport={sport}
                        onDelete={(id: string) => deleteDocHandler('technicalFiles', id)}
                        onBroadcast={(msg: string) => generateWhatsAppBroadcast('Practical File Shared', msg)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'online_meeting' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading online meeting module...</div>}>
                      <OnlineMeeting 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor}
                        meetings={academyMeetings}
                        onAdd={() => setShowAddMeeting(true)}
                        onEdit={(m: any) => { setEditingItem(m); setShowAddMeeting(true); }}
                        onDelete={(id: string) => deleteDocHandler('academyMeetings', id)}
                        onBroadcast={(msg: string, link: string) => generateWhatsAppBroadcast('Meeting Link Shared', msg, link)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'seminar_setup' && (
                    <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading seminar setup module...</div>}>
                      <SeminarSetup 
                        currentUser={currentUser} 
                        isDarkMode={isDarkMode} 
                        colorMap={colorMap} 
                        activeButtonColor={activeButtonColor}
                        seminars={academySeminars}
                        coaches={activeCoaches}
                        onAdd={() => { setSelectedSeminarCoachIds([]); setShowAddSeminar(true); }}
                        onEdit={(s: any) => { setEditingItem(s); setSelectedSeminarCoachIds(s.coachIds || []); setShowAddSeminar(true); }}
                        onDelete={(id: string) => deleteDocHandler('academySeminars', id)}
                        onBroadcast={(msg: string, link: string) => generateWhatsAppBroadcast('New Seminar Scheduled', msg, link)}
                      />
                    </Suspense>
                  )}
                  {technicalView === 'game_approval' && (
                    <div className="space-y-8">
                      <div className="space-y-6">
                        <h2 className="text-2xl font-bold mb-4">Pending Tech Approval</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {academyGames.filter(g => g.status === 'pending').length === 0 ? (
                            <div className={`col-span-full p-12 text-center rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                              <p className="text-zinc-500">No games pending technical approval.</p>
                            </div>
                          ) : (
                            academyGames.filter(g => g.status === 'pending').map(game => {
                              const team = allTeams.find(t => t.id === game.teamId);
                              const creator = staff.find(s => s.uid === game.uid) || coaches.find(c => c.uid === game.uid);
                              return (
                                <div key={game.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                                  <div className="flex justify-between items-start mb-4">
                                    <div>
                                      <h3 className="text-lg font-bold">{team?.name || 'Unknown Team'} vs {game.opponentTeam}</h3>
                                      <p className="text-sm text-zinc-500">{game.gameType} - {game.date} at {game.time}</p>
                                      <p className="text-sm text-zinc-500">{game.location}</p>
                                      {creator && (
                                        <p className="text-xs font-medium text-blue-500 mt-2 flex items-center gap-1">
                                          <User size={12} /> Requested by: {creator.firstName} {creator.lastName}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={() => handleApproveGame(game.id)}
                                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                      <Check size={16} /> Approve
                                    </button>
                                    <button 
                                      onClick={() => handleRejectGame(game.id)}
                                      className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                      <X size={16} /> Reject
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h2 className="text-2xl font-bold mb-4">Pending Parents Approval</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {academyGames.filter(g => g.status === 'approved' && !g.parentsApproved).length === 0 ? (
                            <div className={`col-span-full p-12 text-center rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                              <p className="text-zinc-500">No games pending parents approval.</p>
                            </div>
                          ) : (
                            academyGames.filter(g => g.status === 'approved' && !g.parentsApproved).map(game => {
                              const team = allTeams.find(t => t.id === game.teamId);
                              return (
                                <div key={game.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                                  <div className="flex justify-between items-start mb-4">
                                    <div>
                                      <h3 className="text-lg font-bold">{team?.name || 'Unknown Team'} vs {game.opponentTeam}</h3>
                                      <p className="text-sm text-zinc-500">{game.gameType} - {game.date} at {game.time}</p>
                                      <p className="text-sm text-zinc-500 text-orange-500 mt-1">Status: Waiting on parents confirmation.</p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={async () => {
                                        try {
                                          await updateDoc(doc(db, 'academyGames', game.id), { parentsApproved: true });
                                          toast.success('Approved for parents!');
                                        } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to save');
      handleFirestoreError(error, OperationType.WRITE, 'unknown');
    } finally { setIsFormSaving(false); }
                                      }}
                                      className="w-full bg-orange-100 hover:bg-orange-200 text-orange-700 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                      <Check size={16} /> Confirm Parents Approved
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h2 className="text-2xl font-bold mb-4">Upcoming Games (Fully Approved)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {academyGames.filter(g => g.status === 'approved' && g.parentsApproved).length === 0 ? (
                            <div className={`col-span-full p-12 text-center rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                              <p className="text-zinc-500">No fully approved upcoming games.</p>
                            </div>
                          ) : (
                            academyGames.filter(g => g.status === 'approved' && g.parentsApproved).map(game => {
                              const team = allTeams.find(t => t.id === game.teamId);
                              return (
                                <div key={game.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                                  <div className="flex justify-between items-start mb-4">
                                    <div>
                                      <h3 className="text-lg font-bold">{team?.name || 'Unknown Team'} vs {game.opponentTeam}</h3>
                                      <p className="text-sm text-zinc-500">{game.gameType} - {game.date} at {game.time}</p>
                                      <p className="text-sm text-green-500 font-bold mt-1">Status: Fully Approved (Awaiting Match Report)</p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {technicalView === 'completed_games' && (
                    <div className="space-y-6">
                      <div className="flex flex-col gap-4 mb-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <h2 className="text-2xl font-bold">Completed Games</h2>
                          <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative">
                              <input 
                                type="text" 
                                placeholder="Search opponent or location..."
                                value={completedGamesSearch}
                                onChange={(e) => setCompletedGamesSearch(e.target.value)}
                                className={`pl-4 pr-4 py-2 rounded-xl border w-full md:w-64 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                              />
                            </div>
                            <select 
                              value={completedGamesTeamFilter}
                              onChange={(e) => setCompletedGamesTeamFilter(e.target.value)}
                              className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                            >
                              <option value="all">All Teams</option>
                              {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                              ))}
                            </select>
                            <select 
                              value={completedGamesCoachFilter}
                              onChange={(e) => setCompletedGamesCoachFilter(e.target.value)}
                              className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                            >
                              <option value="all">All Coaches</option>
                              {coaches.map(coach => (
                                <option key={coach.id} value={coach.id}>{coach.firstName} {coach.lastName}</option>
                              ))}
                            </select>
                            <select 
                              value={completedGamesOpponentFilter}
                              onChange={(e) => setCompletedGamesOpponentFilter(e.target.value)}
                              className={`px-4 py-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                            >
                              <option value="all">All Opponents</option>
                              {sortedOpponents.map(opponent => (
                                <option key={opponent} value={opponent}>{opponent}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4 items-end bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-black opacity-50">From Date</label>
                            <input type="date" value={completedGamesStartDate} onChange={(e) => setCompletedGamesStartDate(e.target.value)} className={`block p-2 rounded-lg border text-xs ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-black opacity-50">To Date</label>
                            <input type="date" value={completedGamesEndDate} onChange={(e) => setCompletedGamesEndDate(e.target.value)} className={`block p-2 rounded-lg border text-xs ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                          </div>
                          <button 
                            onClick={() => { setCompletedGamesStartDate(''); setCompletedGamesEndDate(''); setCompletedGamesSearch(''); setCompletedGamesTeamFilter('all'); setCompletedGamesCoachFilter('all'); setCompletedGamesOpponentFilter('all'); }}
                            className="px-3 py-2 text-xs font-bold text-zinc-500 hover:text-red-500 transition-colors"
                          >
                            Clear Filters
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-6">
                        {(() => {
                          const filtered = (academyGames || [])
                            .filter(g => g.status === 'completed')
                            .filter(g => {
                              const teamMatch = !completedGamesTeamFilter || completedGamesTeamFilter === 'all' || g.teamId === completedGamesTeamFilter;
                              const coachMatch = !completedGamesCoachFilter || completedGamesCoachFilter === 'all' || g.coachAttendance?.some((a: any) => a.coachId === completedGamesCoachFilter);
                              const opponentMatch = !completedGamesOpponentFilter || completedGamesOpponentFilter === 'all' || g.opponentTeam === completedGamesOpponentFilter;
                              const searchMatch = !completedGamesSearch || (g.opponentTeam?.toLowerCase().includes(completedGamesSearch.toLowerCase()) || 
                                               g.location?.toLowerCase().includes(completedGamesSearch.toLowerCase()));
                              
                              let dateMatch = true;
                              if (g.date) {
                                const startMatch = !completedGamesStartDate || g.date >= completedGamesStartDate;
                                const endMatch = !completedGamesEndDate || g.date <= completedGamesEndDate;
                                dateMatch = startMatch && endMatch;
                              }
                              
                              return teamMatch && coachMatch && opponentMatch && searchMatch && dateMatch;
                            })
                            .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

                          if (filtered.length === 0) {
                            return (
                              <div className={`p-12 text-center rounded-2xl border-2 border-dashed ${isDarkMode ? 'border-zinc-800 bg-zinc-900/20' : 'border-zinc-100 bg-zinc-50/50'}`}>
                                <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4 text-zinc-400">
                                  <Trophy size={32} />
                                </div>
                                <h3 className="text-lg font-bold mb-1">No Completed Games</h3>
                                <p className="text-sm text-zinc-500">No games match your current filter criteria.</p>
                              </div>
                            );
                          }

                          return filtered.map(game => {
                            const team = allTeams.find(t => t.id === game.teamId);
                            return (
                              <div key={game.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                      <span className="px-2 py-1 rounded text-[10px] font-bold uppercase bg-blue-500/10 text-blue-500">
                                        {game.gameType}
                                      </span>
                                      <span className="text-sm text-zinc-500">{game.date}</span>
                                    </div>
                                    <h3 className="text-xl font-bold mb-1">
                                      {team?.name || 'Unknown Team'} <span className="text-zinc-400 font-normal mx-2">vs</span> {game.opponentTeam}
                                    </h3>
                                    <p className="text-sm text-zinc-500 mb-4">{game.location}</p>
                                    
                                    {game.report && (
                                      <div className={`p-4 rounded-xl text-sm ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-50 text-zinc-600'}`}>
                                        <p className="font-bold mb-2 text-xs uppercase tracking-wider opacity-50">Game Report</p>
                                        {game.report}
                                      </div>
                                    )}
                                  </div>
                                  
                                  <div className="flex flex-col items-center justify-center px-8 border-l border-zinc-800/10 dark:border-zinc-800">
                                    <p className="text-xs uppercase font-bold text-zinc-500 mb-2">Final Score</p>
                                    <div className="flex items-center gap-4">
                                      <div className="text-center">
                                        <p className="text-3xl font-black">{game.score?.our || 0}</p>
                                        <p className="text-[10px] uppercase text-zinc-500">Our Team</p>
                                      </div>
                                      <div className="text-xl font-bold text-zinc-300">-</div>
                                      <div className="text-center">
                                        <p className="text-3xl font-black">{game.score?.opponent || 0}</p>
                                        <p className="text-[10px] uppercase text-zinc-500">Opponent</p>
                                      </div>
                                    </div>
                                    <div className={`mt-4 px-3 py-1 rounded-full text-xs font-bold ${
                                      (game.score?.our || 0) > (game.score?.opponent || 0) 
                                        ? 'bg-green-500/10 text-green-500' 
                                        : (game.score?.our || 0) < (game.score?.opponent || 0)
                                          ? 'bg-red-500/10 text-red-500'
                                          : 'bg-zinc-500/10 text-zinc-500'
                                    }`}>
                                      {(game.score?.our || 0) > (game.score?.opponent || 0) ? 'WIN' : (game.score?.our || 0) < (game.score?.opponent || 0) ? 'LOSS' : 'DRAW'}
                                    </div>
                                    <div className="flex gap-2 mt-4">
                                         <button 
                                           onClick={() => {
                                             setEditingItem(game);
                                             setGameType(game.gameType || 'friendly');
                                             setShowAddGame(true);
                                           }} 
                                           className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                                         >
                                           <Edit2 size={16} />
                                         </button>
                                         <button 
                                           onClick={() => deleteDocHandler('academyGames', game.id)} 
                                           className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                         >
                                           <Trash2 size={16} />
                                         </button>
                                         <button 
                                           onClick={() => handleSendGameNotification(game)}
                                           className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
                                         >
                                           <Share2 size={16} />
                                         </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        })()}
                      </div>
                    </div>
                  )}
                  {technicalView === 'practice_plans' && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => setTechnicalView('menu')} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}>
                          <ArrowLeft size={20} />
                        </button>
                        <div>
                          <h2 className="text-2xl font-black tracking-tight">Practice Plans Review</h2>
                          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Workflow Oversight</p>
                        </div>
                      </div>
                      <Suspense fallback={<div className="flex h-64 items-center justify-center font-bold text-zinc-500 animate-pulse">Loading practice plans review module...</div>}>
                        <PracticePlansReview isDarkMode={isDarkMode} />
                      </Suspense>
                    </div>
                  )}

                  {technicalView === 'data_export' && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => setTechnicalView('menu')} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}>
                          <ArrowLeft size={20} />
                        </button>
                        <div>
                          <h2 className="text-2xl font-black tracking-tight">Data Export</h2>
                          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Choose sections and download formats</p>
                        </div>
                      </div>
                      <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                          {[{ id: 'players', title: 'Players', icon: <Users size={16}/>, data: allPlayers },
                           { id: 'teams', title: 'Teams', icon: <Shield size={16}/>, data: allTeams },
                           { id: 'coaches', title: 'Coaches', icon: <User size={16}/>, data: allCoaches },
                           { id: 'accounting', title: 'Accounting', icon: <DollarSign size={16}/>, data: allPayments },
                           { id: 'branches', title: 'Branches', icon: <MapPin size={16}/>, data: allBranches },
                           { id: 'classes', title: 'Sessions', icon: <Activity size={16}/>, data: classes }].map(section => (
                            <div key={section.id} className={`p-4 rounded-xl border flex flex-col gap-4 ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-zinc-50'}`}>
                               <div className="flex items-center gap-3">
                                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-zinc-800 text-orange-500' : 'bg-orange-100 text-orange-600'}`}>
                                   {section.icon}
                                 </div>
                                 <div className="flex-1">
                                   <p className="font-bold">{section.title}</p>
                                   <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">{section.data.length} records</p>
                                 </div>
                               </div>
                               <div className="grid grid-cols-3 gap-2">
                                 <button onClick={() => {
                                   if (!section.data.length) return toast.error(`No ${section.title.toLowerCase()} to export`);
                                   generateCSV(section.data, `academy_export_${section.id}_${new Date().toISOString().split('T')[0]}`);
                                   toast.success(`Exported ${section.title} to CSV`);
                                 }} className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 rounded text-[10px] font-bold transition-all hover:bg-orange-500 hover:text-white">
                                   CSV
                                 </button>
                                 <button onClick={() => {
                                   if (!section.data.length) return toast.error(`No ${section.title.toLowerCase()} to export`);
                                   generateXLS(section.data, `academy_export_${section.id}_${new Date().toISOString().split('T')[0]}`);
                                   toast.success(`Exported ${section.title} to XLS`);
                                 }} className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 rounded text-[10px] font-bold transition-all hover:bg-orange-500 hover:text-white">
                                   XLS
                                 </button>
                                 <button onClick={() => {
                                   if (!section.data.length) return toast.error(`No ${section.title.toLowerCase()} to export`);
                                   generatePDF(section.data, `Academy ${section.title} Export`, `academy_export_${section.id}_${new Date().toISOString().split('T')[0]}`);
                                   toast.success(`Exported ${section.title} to PDF`);
                                 }} className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-zinc-200 dark:bg-zinc-800 rounded text-[10px] font-bold transition-all hover:bg-orange-500 hover:text-white">
                                   PDF
                                 </button>
                               </div>
                            </div>
                          ))}
                        </div>
                         <div className="flex flex-wrap gap-4 items-center justify-start mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                           <button onClick={() => {
                              if (!clientCustomer) return toast.error('Could not find academy configuration for export.');
                              toast.loading('Generating full export (CSV)...');
                              try {
                                generateCSV([...allPlayers, ...allTeams, ...allCoaches, ...classes, ...allPayments], `academy_full_export_${new Date().toISOString().split('T')[0]}`);
                                addDoc(collection(db, 'bamExports'), { academyId: clientCustomer?.id || 'unknown', createdAt: serverTimestamp(), createdBy: currentUser?.uid || 'system', type: 'full_export' });
                                toast.success('Academy export generated successfully!');
                              } catch(e: any) { toast.error(e.message); }
                           }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20">
                             <FileText size={16} /> FULL EXPORT (CSV)
                           </button>
                           <button onClick={() => {
                              if (!clientCustomer) return toast.error('Could not find academy configuration for export.');
                              toast.loading('Generating full export (XLS)...');
                              try {
                                generateXLS([...allPlayers, ...allTeams, ...allCoaches, ...classes, ...allPayments], `academy_full_export_${new Date().toISOString().split('T')[0]}`);
                                addDoc(collection(db, 'bamExports'), { academyId: clientCustomer?.id || 'unknown', createdAt: serverTimestamp(), createdBy: currentUser?.uid || 'system', type: 'full_export' });
                                toast.success('Academy export generated successfully!');
                              } catch(e: any) { toast.error(e.message); }
                           }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20">
                             <FileSpreadsheet size={16} /> FULL EXPORT (XLS)
                           </button>
                           <button onClick={() => {
                              if (!clientCustomer) return toast.error('Could not find academy configuration for export.');
                              toast.loading('Generating full export (PDF)...');
                              try {
                                generatePDF([...allPlayers, ...allTeams, ...allCoaches, ...classes, ...allPayments], 'Academy Full Export', `academy_full_export_${new Date().toISOString().split('T')[0]}`);
                                addDoc(collection(db, 'bamExports'), { academyId: clientCustomer?.id || 'unknown', createdAt: serverTimestamp(), createdBy: currentUser?.uid || 'system', type: 'full_export' });
                                toast.success('Academy export generated successfully!');
                              } catch(e: any) { toast.error(e.message); }
                           }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20">
                             <Download size={16} /> FULL EXPORT (PDF)
                           </button>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
    </>
  );
};
