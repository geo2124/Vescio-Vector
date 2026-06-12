import React from 'react';
import { Edit2, Plus, Trash2, Calendar, Search, MapPin, Users } from 'lucide-react';

export const ClassesTab = (props: any) => {
  const { 
        activeTab,
    sessionSearch,
    setSessionSearch,
    isDarkMode,
    setSessionTypes,
    sessionTypes,
    hasPermission,
    setEditingItem,
    setIsRecurrent,
    setShowAddClass,
    colorMap,
    activeButtonColor,
    setGameType,
    setShowAddGame,
    combinedSessions,
    allTeams,
    setActiveSession,
    setSessionView,
    ChevronRight,
    allCoaches,
  } = props;
  return (
    <>
                  {activeTab === 'classes' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h2 className="text-2xl font-bold">Sessions & Games</h2>
                  <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64 flex gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                        <input 
                          type="text" 
                          placeholder="Search team or opponent..." 
                          value={sessionSearch}
                          onChange={(e) => setSessionSearch(e.target.value)}
                          className={`w-full pl-10 h-10 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                        />
                      </div>
                      <div className="flex flex-wrap gap-1 md:gap-2">
                        {[{ value: 'training', label: 'Trainings' }, { value: 'game', label: 'Games' }].map(t => (
                          <button
                            key={t.value}
                            onClick={() => setSessionTypes(prev => prev.includes(t.value) ? prev.filter(v => v !== t.value) : [...prev, t.value])}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                               sessionTypes.includes(t.value)
                                 ? 'bg-blue-500 text-white shadow-sm'
                                 : isDarkMode ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {hasPermission('classes', 'create') && (
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingItem(null); setIsRecurrent(false); setShowAddClass(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 h-10 rounded-xl flex items-center gap-2 shrink-0 font-bold text-sm`}>
                          <Plus size={16} /> Schedule Class
                        </button>
                        <button onClick={() => { setEditingItem(null); setGameType('friendly'); setShowAddGame(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 h-10 rounded-xl flex items-center gap-2 shrink-0 font-bold text-sm`}>
                          <Plus size={16} /> Schedule Game
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {combinedSessions.map(session => {
                    const team = allTeams.find(t => t.id === (session as any).teamId);
                    const isUpcoming = session.calculatedStatus === 'upcoming';
                    const isPast = session.calculatedStatus === 'completed' || session.calculatedStatus === 'pending_attendance';
                    const isLive = session.calculatedStatus === 'live';
                    
                    return (
                      <div key={session.id} className={`p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${isDarkMode ? 'bg-[#111114] border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'}`}>
                        <div className="flex justify-between items-start mb-4">
                          <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                            isLive ? 'bg-red-500 text-white animate-pulse' : 
                            isUpcoming ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' : 
                            'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}>
                            {session.calculatedStatus.replace('_', ' ')}
                          </div>
                          <p className="text-xs font-bold text-zinc-400 font-mono">{session.date} • {session.startTime}</p>
                        </div>
                        <h3 className="font-black text-xl mb-1 tracking-tight dark:text-zinc-100">{session.title}</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 flex items-center gap-2">
                           <MapPin size={14} className="text-zinc-400" /> {(session as any).fieldId || (session as any).location || 'Main Court'}
                        </p>
                        
                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800">
                          <button 
                            onClick={() => { setActiveSession(session); setSessionView('list'); }}
                            className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 flex items-center gap-2 group-hover:gap-3 transition-all hover:text-blue-500"
                          >
                            Manage Session <ChevronRight size={16} />
                          </button>
                          <div className="flex -space-x-2">
                            {session.coachIds?.slice(0, 3).map((cid: string) => {
                              const c = allCoaches.find(co => co.uid === cid || co.id === cid);
                              return (
                                <div key={cid} className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-900 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500 dark:text-zinc-400" title={c?.firstName}>
                                  {c?.firstName?.[0]}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
    </>
  );
};
