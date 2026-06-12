import React from 'react';
import { Edit2, Plus, Trash2, Calendar, Search, MapPin, Users, Shield, User, ChevronRight, Phone, Mail } from 'lucide-react';

export const CoachesTab = (props: any) => {
  const { 
        activeTab,
    hasPermission,
    setCoachPreviousAcademies,
    setEditingItem,
    setShowAddCoach,
    colorMap,
    activeButtonColor,
    coaches,
    isDarkMode,
    setSelectedCoachForDetails,
    deleteDocHandler,
  } = props;
  return (
    <>
                  {activeTab === 'coaches' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Coaches</h2>
                  {hasPermission('coaches', 'create') && (
                    <button onClick={() => { setCoachPreviousAcademies([]); setEditingItem(null); setShowAddCoach(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}>
                      <Plus size={16} /> Add Coach
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {coaches.map(coach => (
                    <div key={coach.id} className={`p-6 rounded-[2rem] border transition-all ${isDarkMode ? 'bg-[#111114] border-zinc-800 shadow-xl shadow-black/20' : 'bg-white border-zinc-100 shadow-sm'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-zinc-50 border-zinc-100 text-zinc-500'}`}>
                            {coach.photoUrl ? <img src={coach.photoUrl} className="w-full h-full object-cover rounded-2xl" /> : <span>{coach.firstName[0]}{coach.lastName[0]}</span>}
                          </div>
                          <div>
                            <h3 className="font-black text-lg dark:text-zinc-100 tracking-tight">{coach.firstName} {coach.lastName}</h3>
                            <p className="text-blue-500 text-[10px] font-black uppercase tracking-widest">{coach.role}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => setSelectedCoachForDetails(coach)} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all" title="View Profile"><User size={16} /></button>
                          <button onClick={() => deleteDocHandler('academyCoaches', coach.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest text-[9px]">Email</span>
                          <span className="font-medium text-zinc-700 dark:text-zinc-200">{coach.email}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest text-[9px]">Phone</span>
                          <span className="font-medium text-zinc-700 dark:text-zinc-200 font-mono">{coach.phone}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest text-[9px]">Certification</span>
                          <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold text-zinc-600 dark:text-zinc-400">{coach.level || 'Standard'}</span>
                        </div>
                      </div>
                      <button onClick={() => setSelectedCoachForDetails(coach)} className="w-full mt-6 py-3 text-xs font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-2xl transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
                        View Profile & Performance
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
    </>
  );
};
