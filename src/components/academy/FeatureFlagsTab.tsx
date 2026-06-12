import React from 'react';
import { Edit2, Plus, Trash2, Calendar, Search, MapPin, Users, Shield, User, ShieldCheck, ToggleLeft, ChevronRight, Phone, Mail, Building2, Lock } from 'lucide-react';

export const FeatureFlagsTab = (props: any) => {
  const { 
        activeTab,
    isDarkMode,
    features,
    clientPackage,
    totalPlayers,
    featureFlags,
    Zap,
  } = props;
  return (
    <>
                {activeTab === 'featureFlags' && (
            <div className="flex flex-col gap-6 max-w-5xl mx-auto py-8">
              <div className="flex items-center gap-4 border-b border-zinc-500/10 pb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-purple-500/10 text-purple-400' : 'bg-purple-100 text-purple-600'}`}>
                  <ToggleLeft size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Feature Flags & Rollouts</h2>
                  <p className="text-sm text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Platform Capabilities</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                  <h3 className="font-bold text-lg mb-4">Active Features</h3>
                  <div className="space-y-3">
                    {Object.entries(features).map(([key, enabled]) => (
                      <div key={key} className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl">
                        <div className="flex items-center gap-3">
                           <div className={`w-2 h-2 rounded-full ${enabled ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-zinc-300'}`} />
                           <span className="text-sm font-bold capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-200 text-zinc-500'}`}>
                          {enabled ? 'Active' : 'Missing'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-purple-900/10 border-purple-500/20' : 'bg-purple-50 border-purple-200'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <ShieldCheck className="text-purple-500" size={20} />
                      <h3 className="font-bold text-lg text-purple-900 dark:text-purple-300">Package Status</h3>
                    </div>
                    <p className="text-sm text-purple-700 dark:text-purple-400/80 mb-6">
                      You are currently on the <strong className="text-purple-900 dark:text-purple-200 uppercase">{clientPackage?.name || 'Standard'}</strong> plan. 
                      Feature availability is determined by your subscription and global platform flags.
                    </p>
                    <div className="space-y-2">
                       <div className="flex justify-between text-xs">
                          <span className="text-purple-600 dark:text-purple-400">Player Limit</span>
                          <span className="font-bold">{totalPlayers} / {clientPackage?.maxPlayers || '∞'}</span>
                       </div>
                       <div className="w-full h-1.5 bg-purple-200 dark:bg-purple-900/50 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500" style={{ width: `${clientPackage?.maxPlayers ? (totalPlayers / clientPackage.maxPlayers) * 100 : 100}%` }} />
                       </div>
                    </div>
                  </div>

                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                     <h3 className="font-bold text-zinc-400 uppercase text-[10px] tracking-widest mb-4">Platform Updates</h3>
                     <div className="space-y-4">
                        {featureFlags.slice(0, 3).map(flag => (
                          <div key={flag.id} className="flex gap-3">
                             <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                               <Zap size={16} />
                             </div>
                             <div>
                               <p className="text-xs font-bold leading-none mb-1">{flag.name}</p>
                               <p className="text-[10px] text-zinc-500 line-clamp-1">{flag.description}</p>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                </div>
              </div>
            </div>
          )}
    </>
  );
};
