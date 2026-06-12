import React from 'react';
import { Edit2, Plus, Trash2, Calendar, Search, MapPin, Users, Shield, ChevronRight } from 'lucide-react';

export const TeamsTab = (props: any) => {
  const { 
        activeTab,
    hasPermission,
    setEditingItem,
    setTeamBranchIds,
    setTeamPrimaryBranchId,
    setTeamPlayerIds,
    setTeamFormGender,
    setTeamFormAgeCategory,
    setTeamFormPlayerSearch,
    setShowAddTeam,
    colorMap,
    activeButtonColor,
    teams,
    isDarkMode,
    deleteDocHandler,
    allPlayers,
    allBranches,
    User,
    allCoaches,
  } = props;
  return (
    <>
                  {activeTab === 'teams' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Teams</h2>
                  {hasPermission('teams', 'create') && (
                    <button onClick={() => { setEditingItem(null); setTeamBranchIds([]); setTeamPrimaryBranchId(''); setTeamPlayerIds([]); setTeamFormGender('mixed'); setTeamFormAgeCategory(''); setTeamFormPlayerSearch(''); setShowAddTeam(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}>
                      <Plus size={16} /> Add Team
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teams.map(team => (
                    <div key={team.id} className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                             <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[9px] font-black uppercase tracking-widest">{team.ageCategory}</span>
                             <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[9px] font-black uppercase tracking-widest">{team.genderFilter || 'Mixed'}</span>
                          </div>
                          <h3 className="font-black text-xl dark:text-zinc-100 tracking-tight truncate">{team.name}</h3>
                        </div>
                        <div className="flex gap-1 ml-4">
                          <button onClick={() => { setEditingItem(team); setTeamBranchIds(team.branchIds || (team.branchId ? [team.branchId] : [])); setTeamPrimaryBranchId(team.branchId || ''); setTeamPlayerIds(team.playerIds || []); setTeamFormGender(team.genderFilter || 'mixed'); setTeamFormAgeCategory(team.ageCategory || ''); setTeamFormPlayerSearch(''); setShowAddTeam(true); }} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={16} /></button>
                          <button onClick={() => deleteDocHandler('academyTeams', team.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 flex flex-col justify-center items-center text-center border border-transparent dark:border-zinc-800">
                           <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 leading-none">Rostered</p>
                           <p className="text-2xl font-black dark:text-zinc-100 leading-none">{allPlayers.filter(p => !p.isArchived && p.teamId === team.id).length || 0}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 flex flex-col justify-center items-center text-center border border-transparent dark:border-zinc-800">
                           <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest mb-1.5 leading-none">Branch</p>
                           <p className="text-[10px] font-bold dark:text-zinc-300 leading-tight uppercase truncate max-w-full">{allBranches.find(b => b.id === (team.branchId || team.primaryBranchId))?.name || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                         <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-900/30">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                               <User size={14} />
                            </div>
                            <div className="flex-1 min-w-0">
                               <p className="text-[8px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest leading-none mb-1">Head Coach</p>
                               <p className="text-xs font-bold dark:text-zinc-200 truncate">{allCoaches.find(c => c.id === team.headCoachId)?.firstName || 'Staff'} {allCoaches.find(c => c.id === team.headCoachId)?.lastName || ''}</p>
                            </div>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
    </>
  );
};
