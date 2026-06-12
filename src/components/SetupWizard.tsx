import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/Button';
import { 
  Building2, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Building, 
  Users, 
  DollarSign, 
  Settings2, 
  Palette, 
  ShieldCheck,
  Upload,
  Rocket,
  Package,
  Calendar,
  BarChart3,
  Moon,
  Sun,
  Loader2
} from 'lucide-react';

interface SetupWizardProps {
  onComplete: (data: any) => void | Promise<void>;
  isDarkMode: boolean;
  initialData?: any;
  enabledPackageFeatures?: string[];
}

export const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete, isDarkMode, initialData, enabledPackageFeatures = [] }) => {
  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('bam_setup_step');
    return saved ? (parseInt(saved, 10) || 1) : 1;
  });
  const totalSteps = 6;
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [wizardData, setWizardData] = useState(() => {
    const saved = localStorage.getItem('bam_setup_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.structure) parsed.structure = {};
        if (!parsed.structure.branches || parsed.structure.branches.length === 0) {
           parsed.structure.branches = [{ id: 'main', name: 'Main Court', city: '', contactPerson: '', phone: '', courts: '1', mapsLink: '' }];
        }
        if (!parsed.structure.teams || parsed.structure.teams.length === 0) {
           parsed.structure.teams = [{ name: '', ageCategory: 'U14' }];
        }
        if (!parsed.identity) parsed.identity = {};
        if (!parsed.financial) parsed.financial = { paymentGracePeriod: 5, lockoutPeriod: 14 };
        if (!parsed.branding) parsed.branding = { primaryColor: '#2563eb', accentColor: '#f97316', defaultMode: 'light' };
        if (!parsed.features) parsed.features = { attendance: true, billing: true, evaluations: true, messaging: true, tactics: true };
        if (!parsed.admin) parsed.admin = { createFirstCoach: false, confirmInfo: false };
        if (!parsed.sport) parsed.sport = 'football';
        return parsed;
      } catch (e) {
        console.error("Failed to parse saved wizard data", e);
      }
    }
    return {
      identity: {
        title: initialData?.branding?.title || '',
        shortName: initialData?.branding?.shortName || '',
        logo: initialData?.branding?.lightLogo || null as string | null,
      },
      sport: initialData?.sport || 'football' as 'football' | 'basketball' | 'martial_arts',
      structure: {
        branchMode: 'single' as 'single' | 'multi',
        branchSetupType: 'quick' as 'quick' | 'full',
        branches: [{ id: 'main', name: 'Main Court', city: '', contactPerson: '', phone: '', courts: '1', mapsLink: '' }],
        createFirstTeam: true,
        teams: [{ name: '', ageCategory: 'U14' }],
      },
      financial: {
        paymentGracePeriod: initialData?.financial?.paymentGracePeriod || 5,
        lockoutPeriod: initialData?.financial?.lockoutPeriod || 15,
        defaultMonthlyFee: initialData?.financial?.defaultMonthlyFee || '50',
      },
      features: {
        merchandise: initialData?.features?.merchandise ?? true,
        events: initialData?.features?.events ?? true,
        reports: initialData?.features?.reports ?? true,
        payroll: initialData?.features?.payroll ?? true,
      },
      branding: {
        primaryColor: initialData?.appearance?.primaryColorLight || '#2563eb',
        accentColor: initialData?.appearance?.accentColorLight || '#f97316',
        defaultMode: initialData?.appearance?.defaultMode || 'light' as 'light' | 'dark',
      },
      admin: {
        confirmInfo: true,
        createFirstCoach: false,
      }
    };
  });

  React.useEffect(() => {
    localStorage.setItem('bam_setup_data', JSON.stringify(wizardData));
  }, [wizardData]);

  React.useEffect(() => {
    localStorage.setItem('bam_setup_step', step.toString());
  }, [step]);

  const validateStep = (currentStep: number) => {
    const newErrors: Record<string, string> = {};
    if (currentStep === 1) {
      if (!wizardData.identity?.title) newErrors.title = 'Academy title is required';
      if (!wizardData.identity?.shortName) newErrors.shortName = 'Short name is required';
    }
    if (currentStep === 2) {
      if (!wizardData.structure?.branches?.[0]?.name) newErrors.branch = 'Branch name is required';
      if (wizardData.structure?.createFirstTeam && !wizardData.structure?.teams?.[0]?.name) newErrors.team = 'Team name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const [processing, setProcessing] = useState(false);

  const nextStep = async () => {
    if (validateStep(step)) {
      if (step < totalSteps) setStep(step + 1);
      else {
        setProcessing(true);
        localStorage.removeItem('bam_setup_data');
        localStorage.removeItem('bam_setup_step');
        try {
          await onComplete(wizardData);
        } finally {
          setProcessing(false);
        }
      }
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
      setErrors({});
    }
  };

  const progress = (step / totalSteps) * 100;

  const steps = [
    { title: 'Identity', icon: <Building size={16} /> },
    { title: 'Structure', icon: <Users size={16} /> },
    { title: 'Financial', icon: <DollarSign size={16} /> },
    { title: 'Features', icon: <Settings2 size={16} /> },
    { title: 'Branding', icon: <Palette size={16} /> },
    { title: 'Admin', icon: <ShieldCheck size={16} /> },
  ];

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold mb-2 uppercase tracking-tight opacity-70">Academy Full Title</label>
              <input 
                type="text" 
                value={wizardData.identity.title}
                onChange={e => {
                  setWizardData({...wizardData, identity: {...wizardData.identity, title: e.target.value}});
                  if (errors.title) setErrors({...errors, title: ''});
                }}
                placeholder="e.g. Peak Performance Basketball Academy"
                className={`w-full p-4 rounded-2xl border transition-all ${errors.title ? 'border-red-500 ring-2 ring-red-500/10' : (isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200')} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              {errors.title && <p className="text-red-500 text-xs font-bold mt-2 uppercase italic">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-bold mb-2 uppercase tracking-tight opacity-70">Main Sport</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'football', label: 'Football', color: 'bg-emerald-600' },
                  { id: 'basketball', label: 'Basketball', color: 'bg-orange-500' },
                  { id: 'martial_arts', label: 'Martial Arts', color: 'bg-red-700' }
                ].map(s => (
                  <button
                    key={s.id}
                    onClick={() => setWizardData({...wizardData, sport: s.id as any})}
                    className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${wizardData.sport === s.id ? 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/10' : (isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200')}`}
                  >
                    <div className={`w-8 h-8 rounded-full ${s.color}`} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2 uppercase tracking-tight opacity-70">Short Name (for Sidebar)</label>
              <input 
                type="text" 
                value={wizardData.identity.shortName}
                onChange={e => {
                  setWizardData({...wizardData, identity: {...wizardData.identity, shortName: e.target.value}});
                  if (errors.shortName) setErrors({...errors, shortName: ''});
                }}
                placeholder="e.g. PPBA"
                className={`w-full p-4 rounded-2xl border transition-all ${errors.shortName ? 'border-red-500 ring-2 ring-red-500/10' : (isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200')} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              {errors.shortName && <p className="text-red-500 text-xs font-bold mt-2 uppercase italic">{errors.shortName}</p>}
            </div>
            <div>
              <label className="block text-sm font-bold mb-2 uppercase tracking-tight opacity-70">Academy Logo</label>
              <div className={`w-32 h-32 rounded-3xl border-2 border-dashed flex items-center justify-center relative cursor-pointer group ${isDarkMode ? 'border-zinc-800 bg-zinc-900 hover:border-zinc-700' : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300'}`}>
                {wizardData.identity.logo ? (
                  <img src={wizardData.identity.logo} className="w-full h-full object-contain p-4" alt="Logo" />
                ) : (
                  <div className="text-center">
                    <Upload size={24} className="mx-auto mb-2 opacity-50" />
                    <span className="text-[10px] uppercase font-black opacity-50">Upload</span>
                  </div>
                )}
                <input 
                  type="file" 
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const r = new FileReader();
                      r.onloadend = () => setWizardData({...wizardData, identity: {...wizardData.identity, logo: r.result as string}});
                      r.readAsDataURL(file);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  accept="image/*"
                />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h3 className="text-2xl font-black mb-1">Define your Structure</h3>
              <p className="text-zinc-500 text-sm">Every academy needs at least one branch to get started.</p>
            </motion.div>
            <div className="space-y-6">
               <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                 <h4 className="font-bold flex items-center gap-2 mb-4">
                   <Building2 size={18} className="text-blue-500" /> Structure Type
                 </h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <button 
                     onClick={() => setWizardData({...wizardData, structure: {...wizardData.structure, branchMode: 'single'}})}
                     className={`p-4 rounded-xl border flex flex-col gap-1 text-left transition-all ${wizardData.structure.branchMode === 'single' ? 'border-blue-500 bg-blue-500/10' : (isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white')}`}
                   >
                     <span className="font-bold">One Branch Academy</span>
                     <span className="text-xs text-zinc-500">Perfect for single-location academies.</span>
                   </button>
                   <button 
                     onClick={() => setWizardData({...wizardData, structure: {...wizardData.structure, branchMode: 'multi'}})}
                     className={`p-4 rounded-xl border flex flex-col gap-1 text-left transition-all ${wizardData.structure.branchMode === 'multi' ? 'border-blue-500 bg-blue-500/10' : (isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-white')}`}
                   >
                     <span className="font-bold">Multi-Branch Academy</span>
                     <span className="text-xs text-zinc-500">For academies with multiple locations.</span>
                   </button>
                 </div>
               </div>

               <div className="space-y-4">
                 <div className="flex items-center justify-between">
                   <h4 className="font-bold flex items-center gap-2">
                     <Building size={18} className="text-blue-500" /> {wizardData.structure.branchMode === 'multi' ? 'Registered Branches' : 'Your Branch'}
                   </h4>
                   {wizardData.structure.branchMode === 'multi' && (
                     <button 
                       onClick={() => {
                         const nextId = Math.random().toString(36).substring(7);
                         setWizardData({...wizardData, structure: {...wizardData.structure, branches: [...wizardData.structure.branches, { id: nextId, name: '', city: '', contactPerson: '', phone: '', courts: '1', mapsLink: '' }]}});
                       }}
                       className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 dark:bg-blue-500/10 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                     >
                       + Add Branch
                     </button>
                   )}
                 </div>

                 {wizardData.structure.branches.map((branch, index) => (
                   <div key={branch.id || index} className={`p-6 rounded-3xl border relative ${errors.branch && index === 0 ? 'border-red-500 ring-2 ring-red-500/10' : (isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200')}`}>
                     {wizardData.structure.branchMode === 'multi' && index > 0 && (
                       <button 
                         onClick={() => {
                           const newBranches = wizardData.structure.branches.filter((_, i) => i !== index);
                           setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                         }}
                         className="absolute top-4 right-4 text-zinc-400 hover:text-red-500 transition-colors"
                       >
                         <Upload className="rotate-45" size={16} />
                       </button>
                     )}
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          value={branch.name}
                          onChange={e => {
                            const newBranches = [...wizardData.structure.branches];
                            newBranches[index].name = e.target.value;
                            setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                            if (errors.branch && index === 0) setErrors({...errors, branch: ''});
                          }}
                          placeholder="Branch Name (e.g. Main Training Center)"
                          className={`p-3 rounded-xl border text-sm ${errors.branch && index === 0 ? 'border-red-500 bg-red-50' : (isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200')} md:col-span-2`}
                        />
                        
                        <input 
                          type="text" 
                          value={branch.city}
                          onChange={e => {
                            const newBranches = [...wizardData.structure.branches];
                            newBranches[index].city = e.target.value;
                            setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                          }}
                          placeholder="City / Location"
                          className={`p-3 rounded-xl border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                        />
                        <input 
                          type="text" 
                          value={branch.contactPerson}
                          onChange={e => {
                            const newBranches = [...wizardData.structure.branches];
                            newBranches[index].contactPerson = e.target.value;
                            setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                          }}
                          placeholder="Contact Person"
                          className={`p-3 rounded-xl border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                        />
                        <input 
                          type="text" 
                          value={branch.phone}
                          onChange={e => {
                            const newBranches = [...wizardData.structure.branches];
                            newBranches[index].phone = e.target.value;
                            setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                          }}
                          placeholder="Phone Number"
                          className={`p-3 rounded-xl border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                        />
                        <input 
                          type="text" 
                          value={branch.courts}
                          onChange={e => {
                            const newBranches = [...wizardData.structure.branches];
                            newBranches[index].courts = e.target.value;
                            setWizardData({...wizardData, structure: {...wizardData.structure, branches: newBranches}});
                          }}
                          placeholder="Number of Courts (e.g. 2)"
                          className={`p-3 rounded-xl border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                        />
                     </div>
                   </div>
                 ))}
                 {errors.branch && <p className="text-red-500 text-[10px] font-bold mt-2 uppercase italic">{errors.branch}</p>}
               </div>

               <div className={`p-6 rounded-3xl border transition-all ${wizardData.structure.createFirstTeam ? (errors.team ? 'border-red-500 ring-2 ring-red-500/10 bg-red-500/5' : (isDarkMode ? 'bg-blue-500/10 border-blue-500' : 'bg-blue-50/50 border-blue-200')) : (isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200')}`}>
                 <div className="flex items-start justify-between mb-4">
                   <div>
                     <h4 className="font-bold flex items-center gap-2 mb-1">
                       <Users size={18} className={wizardData.structure.createFirstTeam ? "text-blue-500" : "text-zinc-400"} /> Create first team now?
                     </h4>
                     <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-tighter">You can always create teams later.</p>
                   </div>
                   <button 
                     onClick={() => {
                       setWizardData({...wizardData, structure: {...wizardData.structure, createFirstTeam: !wizardData.structure.createFirstTeam}});
                       if (errors.team) setErrors({...errors, team: ''});
                     }}
                     className={`w-14 h-7 rounded-full transition-colors relative flex items-center ${wizardData.structure.createFirstTeam ? 'bg-blue-600' : (isDarkMode ? 'bg-zinc-700' : 'bg-zinc-300')}`}
                   >
                     <motion.div 
                       initial={false}
                       animate={{ x: wizardData.structure.createFirstTeam ? 30 : 4 }}
                       className="w-5 h-5 bg-white rounded-full shadow-md"
                     />
                   </button>
                 </div>
                 
                 {wizardData.structure.createFirstTeam && (
                   <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-hidden pt-2 border-t border-zinc-500/20">
                      <input 
                        type="text" 
                        value={wizardData.structure.teams[0].name}
                        onChange={e => {
                          const newTeams = [...wizardData.structure.teams];
                          newTeams[0].name = e.target.value;
                          setWizardData({...wizardData, structure: {...wizardData.structure, teams: newTeams}});
                          if (errors.team) setErrors({...errors, team: ''});
                        }}
                        placeholder="Team Name (e.g. Under 14 Elite)"
                        className={`p-3 rounded-xl border text-sm ${errors.team ? 'border-red-500 bg-red-50' : (isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200')}`}
                      />
                      <select 
                        value={wizardData.structure.teams[0].ageCategory} 
                        onChange={e => {
                          const newTeams = [...wizardData.structure.teams];
                          newTeams[0].ageCategory = e.target.value;
                          setWizardData({...wizardData, structure: {...wizardData.structure, teams: newTeams}});
                        }} 
                        className={`p-3 rounded-xl border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                      >
                        <option>U8</option>
                        <option>U10</option>
                        <option>U12</option>
                        <option>U14</option>
                        <option>U16</option>
                        <option>U18</option>
                        <option>Senior</option>
                      </select>
                   </motion.div>
                 )}
                 {errors.team && <p className="text-red-500 text-[10px] font-bold mt-2 uppercase italic">{errors.team}</p>}
               </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-black mb-1">Financial Rules</h3>
              <p className="text-zinc-500">How do you handle payments and attendance locks?</p>
            </div>
            <div className="space-y-4">
               <div>
                  <label className="block text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Payment Grace Period (Days)</label>
                  <input type="number" value={wizardData.financial.paymentGracePeriod} onChange={e => setWizardData({...wizardData, financial: {...wizardData.financial, paymentGracePeriod: parseInt(e.target.value) || 0}})} className={`w-full p-4 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
               </div>
               <div>
                  <label className="block text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Account Lockout (Days after debt)</label>
                  <input type="number" value={wizardData.financial.lockoutPeriod} onChange={e => setWizardData({...wizardData, financial: {...wizardData.financial, lockoutPeriod: parseInt(e.target.value) || 0}})} className={`w-full p-4 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
               </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-black mb-1">Modules & Features</h3>
              <p className="text-zinc-500 text-sm">Pick which features you want active in your sidebar.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {[
                 { id: 'merchandise', label: 'Merchandise Store', icon: <Package size={20} />, desc: 'Sell gear & kits' },
                 { id: 'events', label: 'Event Management', icon: <Calendar size={20} />, desc: 'Camps & Tournaments' },
                 { id: 'reports', label: 'Advanced Analytics', icon: <BarChart3 size={20} />, desc: 'Revenue & Growth' },
                 { id: 'payroll', label: 'Coach Payroll', icon: <DollarSign size={20} />, desc: 'Salary management' }
               ].map(feat => {
                 const isAllowed = enabledPackageFeatures.includes(feat.id);
                 return (
                 <div 
                   key={feat.id}
                   onClick={() => isAllowed && setWizardData({...wizardData, features: {...wizardData.features, [feat.id]: !wizardData.features[feat.id as keyof typeof wizardData.features]}})}
                   className={`p-6 rounded-3xl border transition-all flex items-center gap-4 ${!isAllowed ? 'opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-zinc-900 grayscale' : 'cursor-pointer'} ${wizardData.features[feat.id as keyof typeof wizardData.features] && isAllowed ? 'border-blue-500 bg-blue-500/10' : (isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700' : 'bg-zinc-50 border-zinc-200 opacity-60 hover:opacity-100 font-bold')}`}
                 >
                   <div className={`p-3 rounded-2xl ${wizardData.features[feat.id as keyof typeof wizardData.features] && isAllowed ? 'bg-blue-500 text-white' : (isDarkMode ? 'bg-zinc-800 text-zinc-500' : 'bg-white text-zinc-400')}`}>
                     {feat.icon}
                   </div>
                   <div>
                     <span className="font-bold block text-sm flex items-center gap-2">
                       {feat.label}
                       {!isAllowed && <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-100 text-red-700 uppercase tracking-widest leading-none">Locked by Plan</span>}
                     </span>
                     <span className="text-[10px] uppercase tracking-tighter opacity-50">{feat.desc}</span>
                   </div>
                   {wizardData.features[feat.id as keyof typeof wizardData.features] && isAllowed && (
                     <Check size={16} className="ml-auto text-blue-500" />
                   )}
                 </div>
               )})}
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-black mb-1">Platform Branding</h3>
              <p className="text-zinc-500 text-sm">Choose your academy colors to match your brand.</p>
            </div>
            <div className="space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                    <label className="block text-xs font-bold uppercase mb-4 tracking-widest opacity-60">Primary Color</label>
                    <div className="flex items-center gap-6">
                      <div className="relative group">
                        <input type="color" value={wizardData.branding.primaryColor} onChange={e => setWizardData({...wizardData, branding: {...wizardData.branding, primaryColor: e.target.value}})} className="w-16 h-16 rounded-2xl overflow-hidden cursor-pointer border-none p-0" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                          <Palette size={20} className="text-white drop-shadow-md" />
                        </div>
                      </div>
                      <div>
                        <span className="font-mono text-xl font-black uppercase tracking-tighter">{wizardData.branding.primaryColor}</span>
                        <p className="text-[10px] uppercase text-zinc-500 mt-1">Main Buttons & Headers</p>
                      </div>
                    </div>
                  </div>
                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
                    <label className="block text-xs font-bold uppercase mb-4 tracking-widest opacity-60">Accent Color</label>
                    <div className="flex items-center gap-6">
                      <div className="relative group">
                        <input type="color" value={wizardData.branding.accentColor} onChange={e => setWizardData({...wizardData, branding: {...wizardData.branding, accentColor: e.target.value}})} className="w-16 h-16 rounded-2xl overflow-hidden cursor-pointer border-none p-0" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                          <Palette size={20} className="text-white drop-shadow-md" />
                        </div>
                      </div>
                      <div>
                        <span className="font-mono text-xl font-black uppercase tracking-tighter">{wizardData.branding.accentColor}</span>
                        <p className="text-[10px] uppercase text-zinc-500 mt-1">Status Badges & Icons</p>
                      </div>
                    </div>
                  </div>
               </div>
               
               <div className="pt-6 border-t border-zinc-500/10">
                  <label className="block text-xs font-bold uppercase mb-4 tracking-widest opacity-60">Initial Theme Mode</label>
                  <div className="flex flex-col md:flex-row gap-4">
                     <button onClick={() => setWizardData({...wizardData, branding: {...wizardData.branding, defaultMode: 'dark'}})} className={`flex-1 p-6 rounded-2xl border flex items-center justify-center gap-3 transition-all ${wizardData.branding.defaultMode === 'dark' ? 'border-blue-500 bg-blue-500/10 text-blue-500 scale-[1.02] shadow-lg shadow-blue-500/10' : (isDarkMode ? 'border-zinc-800 bg-zinc-950 text-white' : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300')}`}>
                       <Moon size={20} /> <span className="font-black uppercase text-sm">Dark Mode</span>
                     </button>
                     <button onClick={() => setWizardData({...wizardData, branding: {...wizardData.branding, defaultMode: 'light'}})} className={`flex-1 p-6 rounded-2xl border flex items-center justify-center gap-3 transition-all ${wizardData.branding.defaultMode === 'light' ? 'border-blue-500 bg-blue-50/50 text-blue-600 scale-[1.02] shadow-lg shadow-blue-500/10' : (isDarkMode ? 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:border-zinc-700' : 'border-zinc-200 bg-white text-zinc-900')}`}>
                       <Sun size={20} /> <span className="font-black uppercase text-sm">Light Mode</span>
                     </button>
                  </div>
               </div>
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-emerald-50">
                <Check size={40} strokeWidth={3} />
              </div>
              <h3 className="text-3xl font-black mb-2 text-center text-zinc-900 dark:text-white tracking-tight">You're all set!</h3>
              <p className="text-zinc-500 text-base text-center max-w-sm mx-auto">Your academy profile is built and ready for action. Let's get to work.</p>
            </div>
            
            <div className={`p-6 rounded-3xl border shadow-sm ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
              <h4 className="font-bold flex items-center gap-2 mb-3 text-zinc-900 dark:text-white">
                 <ShieldCheck size={18} className="text-blue-500" /> Admin Access Confirmed
              </h4>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 font-medium leading-relaxed">
                You have been granted primary <strong className="text-zinc-900 dark:text-white">Academy Admin</strong> privileges. 
                You will have full control over branches, coaches, and financial settings.
              </p>
              
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                <div 
                  onClick={() => setWizardData({...wizardData, admin: {...wizardData.admin, confirmInfo: !wizardData.admin.confirmInfo}})}
                  className={`w-6 h-6 rounded-lg border-2 transition-all flex items-center justify-center cursor-pointer ${wizardData.admin.confirmInfo ? 'bg-blue-600 border-blue-600' : 'border-zinc-400 dark:border-zinc-600 opacity-50'}`}
                >
                  <Check size={14} className={`text-white transition-opacity ${wizardData.admin.confirmInfo ? 'opacity-100' : 'opacity-0'}`} />
                </div>
                <label className="text-sm font-bold text-blue-900 dark:text-blue-100 cursor-pointer" onClick={() => setWizardData({...wizardData, admin: {...wizardData.admin, confirmInfo: !wizardData.admin.confirmInfo}})}>
                  I understand my responsibilities as Admin
                </label>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-zinc-400 font-bold uppercase text-[10px] tracking-widest mt-6">
               <ShieldCheck size={12} /> Secure Setup Complete
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col ${isDarkMode ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-950'}`}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/5 blur-[120px]" />
      </div>

      {/* Header / Nav */}
      <div className="flex-none max-w-4xl w-full mx-auto px-6 py-6 md:py-8 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black italic shadow-xl rotate-3">{wizardData.identity.title?.[0] || 'A'}</div>
          <div>
            <h1 className="font-black text-lg leading-tight uppercase tracking-tight">{wizardData.identity.shortName || 'Academy'} Setup</h1>
            <p className="text-[10px] font-bold opacity-50 uppercase tracking-widest leading-none">Onboarding Wizard</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3">
           {steps.map((s, i) => (
             <div 
               key={i} 
               title={s.title}
               className={`w-8 h-8 rounded-xl transition-all duration-500 flex items-center justify-center ${step > i ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-blue-600 text-white scale-110 shadow-lg shadow-blue-600/20' : (isDarkMode ? 'bg-zinc-900 text-zinc-600' : 'bg-zinc-100 text-zinc-400')}`}
             >
               {step > i ? <Check size={14} strokeWidth={3} /> : s.icon}
             </div>
           ))}
        </div>
        <div className="flex md:hidden text-[10px] font-black uppercase tracking-widest opacity-50">
           Step {step} / {totalSteps}
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex-none w-full h-1 bg-zinc-500/10">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.5)]"
        />
      </div>

      {/* Content area */}
      <div className="flex-1 flex flex-col p-6 z-10 overflow-y-auto">
        <div className="max-w-xl w-full mx-auto py-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 120 }}
              className="min-h-[400px]"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Nav */}
      <div className={`flex-none p-6 md:p-8 border-t z-10 ${isDarkMode ? 'bg-zinc-950/90 border-zinc-900' : 'bg-white/90 border-zinc-100'} backdrop-blur-xl`}>
        <div className="max-w-xl w-full mx-auto flex items-center justify-between">
           <Button 
             variant="ghost"
             onClick={prevStep}
             className={step === 1 ? 'opacity-0 pointer-events-none' : ''}
           >
             <ChevronLeft size={20} /> Back
           </Button>
           <Button variant="ghost" onClick={() => {
             localStorage.removeItem('bam_setup_data');
             localStorage.removeItem('bam_setup_step');
             onComplete({ skipped: true });
           }}>Skip Setup</Button>

           <div className="flex items-center gap-4">
              <span className="hidden sm:inline text-xs font-bold opacity-30 uppercase tracking-widest">Navigation Step {step}</span>
              <Button 
                onClick={nextStep}
                disabled={processing}
                className="px-8 md:px-10"
              >
                {processing ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : step === totalSteps ? (
                  <>Open Dashboard <Rocket size={20} /></>
                ) : (
                  <>Continue <ChevronRight size={20} /></>
                )}
              </Button>
           </div>
        </div>
      </div>
    </div>
  );
};
