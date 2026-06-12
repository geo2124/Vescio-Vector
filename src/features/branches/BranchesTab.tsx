import React from 'react';
import { Edit2, Plus, Trash2, Calendar, Search, MapPin, Users, Shield, User, ChevronRight, Phone, Mail, Building2 } from 'lucide-react';

export const BranchesTab = (props: any) => {
  const { 
        activeTab,
    hasPermission,
    setEditingItem,
    setBranchManagerId,
    setBranchMapLink,
    setBranchGoogleMapLink,
    setBranchCourts,
    setShowAddBranch,
    colorMap,
    activeButtonColor,
    branches,
    isDarkMode,
    deleteDocHandler,
    activeTeams,
    activePlayers,
    setSelectedBranchForDetails,
  } = props;
  return (
    <>
                  {activeTab === 'branches' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Branches</h2>
                  {hasPermission('branches', 'create') && (
                    <button onClick={() => { setEditingItem(null); setBranchManagerId(''); setBranchMapLink(''); setBranchGoogleMapLink(''); setBranchCourts([]); setShowAddBranch(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}>
                      <Plus size={16} /> Add Branch
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {branches.map(branch => (
                    <div key={branch.id} className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-200 shadow-sm'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-500">
                          <Building2 size={24} />
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingItem(branch); setBranchManagerId(branch.managerId || ''); setBranchMapLink(branch.mapLink || ''); setBranchGoogleMapLink(branch.googleMapLink || ''); setBranchCourts(branch.courts || []); setShowAddBranch(true); }} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={16} /></button>
                          <button onClick={() => deleteDocHandler('academyBranches', branch.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <h3 className="font-black text-xl mb-1 tracking-tight dark:text-zinc-100">{branch.name}</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 flex items-center gap-2"><MapPin size={14} className="text-zinc-400" /> {branch.city}, {branch.address}</p>
                      
                      <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                          <p className="text-[10px] font-black uppercase text-zinc-400 mb-1">Teams</p>
                          <p className="text-xl font-black dark:text-zinc-100">{activeTeams.filter(t => t.primaryBranchId === branch.id || t.branchIds?.includes(branch.id)).length}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50">
                          <p className="text-[10px] font-black uppercase text-zinc-400 mb-1">Players</p>
                          <p className="text-xl font-black dark:text-zinc-100">{activePlayers.filter(p => p.branchId === branch.id).length}</p>
                        </div>
                      </div>
                      <button onClick={() => setSelectedBranchForDetails(branch)} className="w-full mt-6 py-3 text-xs font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-300 bg-zinc-100/50 hover:bg-zinc-200/50 dark:bg-zinc-800 dark:hover:bg-zinc-700/50 rounded-2xl transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
                        View Branch Operations
                      </button>
                    </div>
                  ))}
                  {branches.length === 0 && (
                    <div className="col-span-full py-12 text-center text-zinc-500 bg-zinc-50/50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                      No branches found. Start by adding your first location.
                    </div>
                  )}
                </div>
              </div>
            )}
    </>
  );
};
