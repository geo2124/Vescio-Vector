import React from 'react';
import { Edit2, Plus, Trash2, Calendar, Search, MapPin, Users, Shield, User, ShieldCheck, ChevronRight, Phone, Mail, Building2 } from 'lucide-react';

export const StaffTab = (props: any) => {
  const { 
        activeTab,
    staffSearch,
    setStaffSearch,
    isDarkMode,
    hasPermission,
    setEditingItem,
    setShowAddStaff,
    colorMap,
    activeButtonColor,
    staff,
    deleteDocHandler,
    allBranches,
  } = props;
  return (
    <>
                {activeTab === 'staff' && (
            <div className="flex flex-col gap-4 mb-6 mt-2">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Staff Management</h2>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Administration & Personnel</p>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                  {/* Left: Search */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search staff..." 
                      value={staffSearch}
                      onChange={(e) => setStaffSearch(e.target.value)}
                      className={`w-full h-9 pl-10 pr-4 rounded-lg text-sm border shadow-sm transition-all focus:ring-2 outline-none focus:ring-opacity-20 ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 focus:border-orange-500'}`}
                    />
                  </div>
                  
                  {/* Right: Actions */}
                  <div className="flex items-center gap-2">
                    {hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setShowAddStaff(true); }} className={`h-9 px-4 rounded-lg flex items-center gap-2 font-bold text-xs transition-all shadow-sm whitespace-nowrap text-white ${colorMap?.[activeButtonColor] || "bg-orange-500 hover:bg-orange-600"}`}>
                        <Plus size={16} strokeWidth={3} /> Add Staff
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {staff.map(s => (
                  <div key={s.id} className={`p-5 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'} shadow-sm`}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{s.firstName} {s.lastName}</h3>
                        <p className={`text-sm ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'} capitalize`}>
                          {(s.roles && s.roles.length > 0) ? s.roles.map((r: string) => r.replace('_', ' ')).join(', ') : (s.role ? s.role.replace('_', ' ') : 'Staff')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {hasPermission(activeTab, 'edit') && (
                          <button onClick={() => { setEditingItem(s); setShowAddStaff(true); }} className="p-1.5 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors">
                            <Edit2 size={16} />
                          </button>
                        )}
                        {hasPermission(activeTab, 'delete') && (
                          <button onClick={() => deleteDocHandler('staff', s.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 size={16} /></button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1 text-sm">
                      <p><span className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}>Phone:</span> {s.phone}</p>
                      <p><span className={isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}>Email:</span> {s.email}</p>
                      <p className="text-sm font-medium mb-1 drop-shadow-sm flex flex-wrap gap-x-2">
                        {(s.branchIds && s.branchIds.length > 0) ? 
                          s.branchIds.map((id: string) => <span key={id} className="bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-sm mb-1">{allBranches.find(b => b.id === id)?.name || 'Unknown Branch'}</span>) : 
                          (s.branchId ? 
                            <span className="bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-sm mb-1">{allBranches.find(b => b.id === s.branchId)?.name || 'Unknown Branch'}</span> : 
                            <span className="bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-sm mb-1">All Branches / Main Office</span>
                          )
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
    </>
  );
};
