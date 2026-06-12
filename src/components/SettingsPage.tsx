import React, { useState, useEffect } from 'react';
import { Upload, Save, CheckCircle, Database, Settings as SettingsIcon, Plus, Trash2, X, MessageSquare, Users, Edit2, ExternalLink, Share2 } from 'lucide-react';
import { getStorage, ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';
import { WhatsAppGroup } from '../types';
import { toast } from 'sonner';

interface SettingsPageProps {
  isDarkMode: boolean;
  academyTitle: string;
  setAcademyTitle: (title: string) => void;
  academyPhoto: string | null;
  setAcademyPhoto: (photo: string | null) => void;
  buttonColorLight: string;
  setButtonColorLight: (color: string) => void;
  buttonColorDark: string;
  setButtonColorDark: (color: string) => void;
  features: Record<string, boolean>;
  setFeatures: (features: Record<string, boolean>) => void;
  onSave?: (settings: any) => void;
  metadata: any;
  onUpdateMetadata: (metadata: any) => void;
  allWhatsAppGroups?: WhatsAppGroup[];
  allBranches?: any[];
  allTeams?: any[];
  onAddGroup?: () => void;
  onEditGroup?: (group: WhatsAppGroup) => void;
  onDeleteGroup?: (id: string, collection: string) => void;
  onBroadcastTarget?: (target: any) => void;
  academyBranding?: any;
  academyAppearance?: any;
  academySupport?: any;
  onPreview?: (preview: any) => void;
  onRestartWizard?: () => void;
  sport?: 'football' | 'basketball' | 'martial_arts';
  setSport?: (sport: 'football' | 'basketball' | 'martial_arts') => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ 
  isDarkMode, 
  academyTitle, 
  setAcademyTitle, 
  academyPhoto, 
  setAcademyPhoto, 
  buttonColorLight, 
  setButtonColorLight,
  buttonColorDark,
  setButtonColorDark,
  features,
  setFeatures,
  onSave,
  metadata,
  onUpdateMetadata,
  allWhatsAppGroups = [],
  allBranches = [],
  allTeams = [],
  onAddGroup,
  onEditGroup,
  onDeleteGroup,
  onBroadcastTarget,
  academyBranding,
  academyAppearance,
  academySupport,
  onPreview,
  onRestartWizard,
  sport = 'football',
  setSport
}) => {
  const [activeView, setActiveView] = useState<'site' | 'data' | 'communications'>('site');
  const [newItemValues, setNewItemValues] = useState<{[key: string]: string}>({});

  const lightModeColors = ['Black', 'Orange', 'Blue', 'Green', 'Red'];
  const darkModeColors = ['Blue', 'Light Blue', 'Green', 'Light Green', 'Orange', 'Red', 'Purple'];

  const colors = isDarkMode ? darkModeColors : lightModeColors;

  const metadataCategories = [
    { id: 'eventTypes', label: 'Event Types' },
    { id: 'staffRoles', label: 'Staff Roles' },
    { id: 'coachRoles', label: 'Coach Roles' },
    { id: 'merchTypes', label: 'Merchandise Types' },
    { id: 'paymentTypes', label: 'Payment Types' },
    { id: 'gameTypes', label: 'Game Types' },
    { id: 'orderStatuses', label: 'Order Statuses' },
    { id: 'supplierTypes', label: 'Supplier Types' }
  ];

  const handleAddItem = (categoryId: string) => {
    const value = newItemValues[categoryId];
    if (!value?.trim()) return;

    const currentList = metadata[categoryId] || [];
    if (currentList.includes(value.trim())) return;

    const updatedMetadata = {
      ...metadata,
      [categoryId]: [...currentList, value.trim()]
    };
    onUpdateMetadata(updatedMetadata);
    setNewItemValues(prev => ({ ...prev, [categoryId]: '' }));
  };

  const handleRemoveItem = (categoryId: string, item: string) => {
    const currentList = metadata[categoryId] || [];
    const updatedMetadata = {
      ...metadata,
      [categoryId]: currentList.filter((i: string) => i !== item)
    };
    onUpdateMetadata(updatedMetadata);
  };

  // Local state for settings
  const [localTitle, setLocalTitle] = useState(academyTitle);
  const [localShortName, setLocalShortName] = useState(academyBranding?.shortName || '');
  const [localDarkLogo, setLocalDarkLogo] = useState(academyBranding?.darkLogo || '');
  const [localFavicon, setLocalFavicon] = useState(academyBranding?.favicon || '');
  const [loginTitle, setLoginTitle] = useState(academyBranding?.loginTitle || '');
  const [loginSubtitle, setLoginSubtitle] = useState(academyBranding?.loginSubtitle || '');
  const [coachPortalTitle, setCoachPortalTitle] = useState(academyBranding?.coachPortalTitle || '');
  const [coachPortalSubtitle, setCoachPortalSubtitle] = useState(academyBranding?.coachPortalSubtitle || '');
  
  const [primaryColorLight, setPrimaryColorLight] = useState(academyAppearance?.primaryColorLight || '#f97316');
  const [primaryColorDark, setPrimaryColorDark] = useState(academyAppearance?.primaryColorDark || '#f97316');
  const [accentColorLight, setAccentColorLight] = useState(academyAppearance?.accentColorLight || '#3b82f6');
  const [accentColorDark, setAccentColorDark] = useState(academyAppearance?.accentColorDark || '#3b82f6');
  const [sidebarStyle, setSidebarStyle] = useState(academyAppearance?.sidebarStyle || 'subtle');
  const [cardRadius, setCardRadius] = useState(academyAppearance?.cardRadius || 'standard');
  const [densityPreset, setDensityPreset] = useState(academyAppearance?.density || 'standard');
  
  const [supportPhone, setSupportPhone] = useState(academySupport?.phone || '');
  const [supportEmail, setSupportEmail] = useState(academySupport?.email || '');
  const [supportWebsite, setSupportWebsite] = useState(academySupport?.website || '');
  const [localColorLight, setLocalColorLight] = useState(buttonColorLight);
  const [localColorDark, setLocalColorDark] = useState(buttonColorDark);
  const [localFeatures, setLocalFeatures] = useState(features);
  const [localSport, setLocalSport] = useState<'football' | 'basketball' | 'martial_arts'>(sport);
  const [paymentWarningDays, setPaymentWarningDays] = useState(metadata?.paymentWarningDays || 10);
  const [paymentLockoutDays, setPaymentLockoutDays] = useState(metadata?.paymentLockoutDays || 10);
  const [financialGraceAmount, setFinancialGraceAmount] = useState(metadata?.financialGraceAmount || 0);

  const [showNotification, setShowNotification] = useState(false);

  // Sync local state when external props change
  useEffect(() => {
    if (academyTitle && !localTitle) setLocalTitle(academyTitle);
    if (academyBranding?.shortName && !localShortName) setLocalShortName(academyBranding.shortName);
    if (academyBranding?.darkLogo && !localDarkLogo) setLocalDarkLogo(academyBranding.darkLogo);
    if (academyBranding?.favicon && !localFavicon) setLocalFavicon(academyBranding.favicon);
    if (academyBranding?.loginTitle && !loginTitle) setLoginTitle(academyBranding.loginTitle);
    if (academyBranding?.loginSubtitle && !loginSubtitle) setLoginSubtitle(academyBranding.loginSubtitle);
    if (academyBranding?.coachPortalTitle && !coachPortalTitle) setCoachPortalTitle(academyBranding.coachPortalTitle);
    if (academyBranding?.coachPortalSubtitle && !coachPortalSubtitle) setCoachPortalSubtitle(academyBranding.coachPortalSubtitle);
  }, [academyTitle, academyBranding]);

  useEffect(() => {
    if (academyAppearance?.primaryColorLight) setPrimaryColorLight(academyAppearance.primaryColorLight);
    if (academyAppearance?.primaryColorDark) setPrimaryColorDark(academyAppearance.primaryColorDark);
    if (academyAppearance?.accentColorLight) setAccentColorLight(academyAppearance.accentColorLight);
    if (academyAppearance?.accentColorDark) setAccentColorDark(academyAppearance.accentColorDark);
    if (academyAppearance?.sidebarStyle) setSidebarStyle(academyAppearance.sidebarStyle);
    if (academyAppearance?.cardRadius) setCardRadius(academyAppearance.cardRadius);
    if (academyAppearance?.density) setDensityPreset(academyAppearance.density);
  }, [academyAppearance]);

  useEffect(() => {
    if (academySupport?.phone && !supportPhone) setSupportPhone(academySupport.phone);
    if (academySupport?.email && !supportEmail) setSupportEmail(academySupport.email);
    if (academySupport?.website && !supportWebsite) setSupportWebsite(academySupport.website);
  }, [academySupport]);

  useEffect(() => {
    setLocalColorLight(buttonColorLight);
  }, [buttonColorLight]);

  useEffect(() => {
    setLocalColorDark(buttonColorDark);
  }, [buttonColorDark]);

  useEffect(() => {
    setLocalFeatures(features);
  }, [features]);

  useEffect(() => {
    if (academyBranding) {
      setLocalShortName(academyBranding.shortName || '');
      setLocalDarkLogo(academyBranding.darkLogo || '');
      setLoginTitle(academyBranding.loginTitle || '');
      setLoginSubtitle(academyBranding.loginSubtitle || '');
      setCoachPortalTitle(academyBranding.coachPortalTitle || '');
      setCoachPortalSubtitle(academyBranding.coachPortalSubtitle || '');
    }
  }, [academyBranding]);

  useEffect(() => {
    if (academyAppearance) {
      setPrimaryColorLight(academyAppearance.primaryColorLight || '#f97316');
      setPrimaryColorDark(academyAppearance.primaryColorDark || '#f97316');
      setAccentColorLight(academyAppearance.accentColorLight || '#3b82f6');
      setAccentColorDark(academyAppearance.accentColorDark || '#3b82f6');
      setSidebarStyle(academyAppearance.sidebarStyle || 'subtle');
      setCardRadius(academyAppearance.cardRadius || 'standard');
      setDensityPreset(academyAppearance.density || 'standard');
    }
  }, [academyAppearance]);

  useEffect(() => {
    if (academySupport) {
      setSupportPhone(academySupport.phone || '');
      setSupportEmail(academySupport.email || '');
      setSupportWebsite(academySupport.website || '');
    }
  }, [academySupport]);

  useEffect(() => {
    if (metadata) {
      setPaymentWarningDays(metadata.paymentWarningDays || 10);
      setPaymentLockoutDays(metadata.paymentLockoutDays || 10);
      setFinancialGraceAmount(metadata.financialGraceAmount || 0);
    }
  }, [metadata]);

  
  useEffect(() => {
    setLocalSport(sport);
  }, [sport]);

  const onPreviewRef = React.useRef(onPreview);
  useEffect(() => {
    onPreviewRef.current = onPreview;
  }, [onPreview]);

  useEffect(() => {
    if (onPreviewRef.current) {
      onPreviewRef.current({
        appearance: {
          primaryColorLight,
          primaryColorDark,
          accentColorLight,
          accentColorDark,
          sidebarStyle,
          cardRadius,
          density: densityPreset
        },
        branding: {
          title: localTitle,
          shortName: localShortName,
          lightLogo: academyPhoto,
          darkLogo: localDarkLogo,
          favicon: localFavicon,
          loginTitle,
          loginSubtitle,
          coachPortalTitle,
          coachPortalSubtitle
        }
      });
    }
  }, [
    primaryColorLight, primaryColorDark, accentColorLight, accentColorDark, 
    sidebarStyle, cardRadius, densityPreset,
    localTitle, localShortName, academyPhoto, localDarkLogo, 
    loginTitle, loginSubtitle, coachPortalTitle, coachPortalSubtitle
  ]);

  const handleResetAppearance = () => {
    setPrimaryColorLight('#2563eb');
    setPrimaryColorDark('#3b82f6');
    setAccentColorLight('#f97316');
    setAccentColorDark('#ea580c');
    setSidebarStyle('subtle');
    setCardRadius('standard');
    setDensityPreset('standard');
  };

  const handleSave = () => {
    setAcademyTitle(localTitle);
    setButtonColorLight(localColorLight);
    setButtonColorDark(localColorDark);
    setFeatures(localFeatures);
    if (setSport) setSport(localSport);
    
    // Combine everything into one single metadata object so we don't have race conditions
    // between two parallel save calls.
    const combinedMetadata = {
      ...metadata,
      academyTitle: localTitle,
      buttonColorLight: localColorLight,
      buttonColorDark: localColorDark,
      academyPhoto,
      features: localFeatures,
      sport: localSport,
      paymentWarningDays,
      paymentLockoutDays,
      financialGraceAmount,
      branding: {
        title: localTitle,
        shortName: localShortName,
        lightLogo: academyPhoto,
        darkLogo: localDarkLogo,
        favicon: localFavicon,
        loginTitle,
        loginSubtitle,
        coachPortalTitle,
        coachPortalSubtitle
      },
      appearance: {
        primaryColorLight,
        primaryColorDark,
        accentColorLight,
        accentColorDark,
        sidebarStyle,
        cardRadius,
        density: densityPreset
      },
      support: {
        phone: supportPhone,
        email: supportEmail,
        website: supportWebsite
      }
    };

    if (onSave) {
      onSave(combinedMetadata);
    } else if (onUpdateMetadata) {
      onUpdateMetadata(combinedMetadata);
    }
    
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const storageRef = ref(storage, `academies/logo-${Date.now()}`);
        const uploadTask = uploadBytesResumable(storageRef, file);
        const snapshot = await new Promise<any>((resolve, reject) => {
          const timer = setTimeout(() => {
            uploadTask.cancel();
            reject(new Error('Firebase Storage timeout'));
          }, 8000);
          
          uploadTask.on('state_changed', 
            null, 
            (error) => {
              clearTimeout(timer);
              reject(error);
            },
            () => {
              clearTimeout(timer);
              resolve(uploadTask.snapshot);
            }
          );
        });
        const downloadURL = await getDownloadURL(snapshot.ref);
        setAcademyPhoto(downloadURL);
      } catch (error) {
         console.error("Storage upload failed.", error);
         toast.error("Upload failed.");
      }
    }
  };

  return (
    <div className={`p-4 rounded-xl shadow-sm ${isDarkMode ? 'dark bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-zinc-500/10 pb-4 mb-8">
        <div>
          <h2 className="text-2xl font-black tracking-tight">System Settings</h2>
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Configuration & Customization</p>
        </div>
        
        <div className={`flex p-1 rounded-xl ${isDarkMode ? 'bg-zinc-950' : 'bg-zinc-100'}`}>
          <button
            onClick={() => setActiveView('site')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeView === 'site'
                ? isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-700'
            }`}
          >
            <SettingsIcon size={16} />
            Site Settings
          </button>
          <button
            onClick={() => setActiveView('data')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeView === 'data'
                ? isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-700'
            }`}
          >
            <Database size={16} />
            Data Administration
          </button>
          <button
            onClick={() => setActiveView('communications')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeView === 'communications'
                ? isDarkMode ? 'bg-zinc-800 text-white shadow-lg' : 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-700'
            }`}
          >
            <MessageSquare size={16} />
            Communications
          </button>
        </div>
      </div>
      
      
      {activeView === 'site' ? (
        <div className="space-y-8">
          {/* IDENTITY SECTION */}
          <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
            <h3 className="font-bold border-b pb-2 mb-4 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}">Identity</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Academy Title</label>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-2 leading-tight uppercase font-bold tracking-widest">The full name of your client academy.</p>
                <input 
                  type="text" 
                  value={localTitle}
                  onChange={(e) => setLocalTitle(e.target.value)}
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Selected Sport Theme</label>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-2 leading-tight uppercase font-bold tracking-widest">Select your sport for UI adaptation.</p>
                <select 
                  value={localSport}
                  onChange={(e) => setLocalSport(e.target.value as any)}
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 focus:border-blue-500'}`}
                >
                  <option value="football">Football (Soccer)</option>
                  <option value="basketball">Basketball</option>
                  <option value="martial_arts">Martial Arts</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Academy Short Name</label>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-2 leading-tight uppercase font-bold tracking-widest">A shorter version for mobile menus.</p>
                <input 
                  type="text" 
                  value={localShortName}
                  onChange={(e) => setLocalShortName(e.target.value)}
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Academy Logo (Light Mode)</label>
                <p className="text-xs text-zinc-500 mb-2">Used globally (light mode defaults to this) to represent your academy.</p>
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed overflow-hidden relative group ${isDarkMode ? 'border-zinc-700 bg-zinc-800' : 'border-zinc-300 bg-zinc-100'}`}>
                    {academyPhoto ? (
                      <img src={academyPhoto} alt="Light Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Upload size={20} className="opacity-50" />
                    )}
                    <label className="absolute inset-0 cursor-pointer opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity flex items-center justify-center">
                      <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                      <Upload size={16} className="text-white" />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium">Academy Logo (Dark Mode)</label>
                <p className="text-xs text-zinc-500 mb-2">Used only if the user is in Dark mode (optional).</p>
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed overflow-hidden relative group ${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-zinc-900'}`}>
                    {localDarkLogo ? (
                      <img src={localDarkLogo} alt="Dark Logo" className="w-full h-full object-cover" />
                    ) : (
                      <Upload size={20} className="opacity-50 text-white" />
                    )}
                    <label className="absolute inset-0 cursor-pointer opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity flex items-center justify-center">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const r = new FileReader();
                          r.onloadend = () => setLocalDarkLogo(r.result as string);
                          r.readAsDataURL(file);
                        }
                      }} />
                      <Upload size={16} className="text-white" />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium">Favicon (Browser Tab)</label>
                <p className="text-xs text-zinc-500 mb-2">Square icon (e.g. 32x32) for the browser tab.</p>
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed overflow-hidden relative group ${isDarkMode ? 'border-zinc-700 bg-zinc-950' : 'border-zinc-300 bg-zinc-900'}`}>
                    {localFavicon ? (
                      <img src={localFavicon} alt="Favicon" className="w-full h-full object-cover" />
                    ) : (
                      <Upload size={20} className="opacity-50 text-white" />
                    )}
                    <label className="absolute inset-0 cursor-pointer opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity flex items-center justify-center">
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const r = new FileReader();
                          r.onloadend = () => setLocalFavicon(r.result as string);
                          r.readAsDataURL(file);
                        }
                      }} />
                      <Upload size={16} className="text-white" />
                    </label>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* BRANDING SECTION */}
          <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
            <h3 className="font-bold border-b pb-2 mb-4 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}">Platform Branding</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Login Page Title</label>
                <input 
                  type="text" 
                  value={loginTitle}
                  onChange={(e) => setLoginTitle(e.target.value)}
                  placeholder="e.g. Welcome to Peak Academy"
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Login Page Subtitle</label>
                <input 
                  type="text" 
                  value={loginSubtitle}
                  onChange={(e) => setLoginSubtitle(e.target.value)}
                  placeholder="e.g. Sign in to access your dashboard"
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Coach Portal Title</label>
                <input 
                  type="text" 
                  value={coachPortalTitle}
                  onChange={(e) => setCoachPortalTitle(e.target.value)}
                  placeholder="e.g. Coach Hub"
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Coach Portal Subtitle</label>
                <input 
                  type="text" 
                  value={coachPortalSubtitle}
                  onChange={(e) => setCoachPortalSubtitle(e.target.value)}
                  placeholder="e.g. Manage your sessions and groups"
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
            </div>
          </div>

          {/* APPEARANCE SECTION */}
          <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
            <div className="flex justify-between items-center border-b pb-2 mb-4 border-zinc-100 dark:border-zinc-800">
              <h3 className="font-bold">Appearance & Theme</h3>
              <button onClick={handleResetAppearance} className="text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors">Reset to Default</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div>
                <label className="block text-sm font-medium mb-1">Primary Color (Light)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={primaryColorLight} onChange={e => setPrimaryColorLight(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{primaryColorLight}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Primary Color (Dark)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={primaryColorDark} onChange={e => setPrimaryColorDark(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{primaryColorDark}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Accent Color (Light)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColorLight} onChange={e => setAccentColorLight(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{accentColorLight}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Accent Color (Dark)</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={accentColorDark} onChange={e => setAccentColorDark(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                  <span className="text-xs uppercase font-mono">{accentColorDark}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Sidebar Style</label>
                <select value={sidebarStyle} onChange={e => setSidebarStyle(e.target.value)} className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                  <option value="subtle">Subtle</option>
                  <option value="solid">Solid Color</option>
                  <option value="elevated">Elevated</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Card Radius</label>
                <select value={cardRadius} onChange={e => setCardRadius(e.target.value)} className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                  <option value="compact">Compact (8px)</option>
                  <option value="standard">Standard (12px)</option>
                  <option value="rounded">Rounded (16px)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">UI Density</label>
                <select value={densityPreset} onChange={e => setDensityPreset(e.target.value)} className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="comfortable">Comfortable</option>
                </select>
              </div>
            </div>
            
            </div>

          {/* SUPPORT AND CONTACT SECTION */}
          <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
            <h3 className="font-bold border-b pb-2 mb-4 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}">Support & Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Support Phone</label>
                <input 
                  type="text" 
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Support Email</label>
                <input 
                  type="email" 
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="support@academy.com"
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Website</label>
                <input 
                  type="url" 
                  value={supportWebsite}
                  onChange={(e) => setSupportWebsite(e.target.value)}
                  placeholder="https://academy.com"
                  className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                />
              </div>
            </div>
          </div>
          
          
        </div>
      ) : activeView === 'data' ? (

        <div className="space-y-8">
            {/* Academy Features Section */}
            <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 shadow-sm'}`}>
              <h3 className="text-sm font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                <SettingsIcon size={16} className="text-orange-500" /> Platform Features
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { id: 'merchandise', label: 'Merchandise Module', description: 'Enable inventory and orders' },
                  { id: 'payroll', label: 'Coach Payroll', description: 'Calculate and track payments' },
                  { id: 'invoices', label: 'Invoice Subsystem', description: 'Manage and send PDF receipts' },
                  { id: 'practicePlans', label: 'Practice Plans', description: 'Technical curriculum management' },
                  { id: 'events', label: 'Events Hub', description: 'Special programs and registration' },
                  { id: 'reports', label: 'Advanced Reports', description: 'Analytics and financial summaries' }
                ].map(feature => (
                  <label key={feature.id} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${localFeatures?.[feature.id] ? (isDarkMode ? 'border-orange-500/50 bg-orange-500/5' : 'border-orange-500/50 bg-orange-50') : (isDarkMode ? 'border-zinc-800 bg-zinc-900/30' : 'border-zinc-100 bg-zinc-50' )}`}>
                    <div className="pt-0.5">
                      <div 
                        onClick={() => setLocalFeatures({ ...localFeatures, [feature.id]: !localFeatures[feature.id] })}
                        className={`w-10 h-5 rounded-full relative transition-colors ${localFeatures?.[feature.id] ? 'bg-orange-500' : 'bg-zinc-400'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${localFeatures?.[feature.id] ? 'left-6' : 'left-1'}`} />
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-bold leading-none mb-1">{feature.label}</p>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-tight uppercase font-black tracking-tight">{feature.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
              <h3 className="font-bold mb-4 flex items-center gap-2 text-red-500">
                <SettingsIcon size={18} />
                System Management
              </h3>
              <button 
                onClick={onRestartWizard}
                className={`w-full p-3 rounded-xl border font-bold text-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800' : 'bg-white border-zinc-200 hover:bg-zinc-50'}`}
              >
                Restart Setup Wizard
              </button>
            </div>

            <div className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
            <h3 className="font-bold mb-4 flex items-center gap-2 text-blue-500">
              <Database size={18} />
              Attendance & Payment Rules
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Payment Warning (Days)</label>
                <p className="text-[10px] text-zinc-500 mb-2 uppercase font-bold tracking-widest">Buffer before warning</p>
                <input 
                  type="number" 
                  value={paymentWarningDays}
                  onChange={(e) => setPaymentWarningDays(Number(e.target.value))}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 focus:border-blue-500'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Payment Lockout (Days)</label>
                <p className="text-[10px] text-zinc-500 mb-2 uppercase font-bold tracking-widest">Buffer before lockout</p>
                <input 
                  type="number" 
                  value={paymentLockoutDays}
                  onChange={(e) => setPaymentLockoutDays(Number(e.target.value))}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 focus:border-blue-500'}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Financial Grace Amount ($)</label>
                <p className="text-[10px] text-zinc-500 mb-2 uppercase font-bold tracking-widest">Monetary buffer before lock</p>
                <input 
                  type="number" 
                  value={financialGraceAmount}
                  onChange={(e) => setFinancialGraceAmount(Number(e.target.value))}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 focus:border-blue-500'}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {metadataCategories.map(category => (
              <div key={category.id} className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                <h3 className="font-bold mb-4 flex items-center justify-between">
                  {category.label}
                  <span className="text-xs font-normal opacity-50">{(metadata[category.id] || []).length} items</span>
                </h3>
                
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder={`Add ${category.label.toLowerCase()}...`}
                    value={newItemValues[category.id] || ''}
                    onChange={(e) => setNewItemValues(prev => ({ ...prev, [category.id]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddItem(category.id)}
                    className={`flex-1 p-2 rounded-lg text-sm border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-300'}`}
                  />
                  <button
                    onClick={() => handleAddItem(category.id)}
                    className="p-2 text-white rounded-lg hover:opacity-90 transition-opacity" style={{ backgroundColor: primaryColorLight }}
                  >
                    <Plus size={18} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-2">
                  {(metadata[category.id] || []).map((item: string) => (
                    <div
                      key={item}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${
                        isDarkMode ? 'bg-zinc-800 text-zinc-200' : 'bg-white text-zinc-700 border border-zinc-200 shadow-sm'
                      }`}
                    >
                      {item}
                      <button
                        onClick={() => handleRemoveItem(category.id, item)}
                        className="text-red-500 hover:text-red-600 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  {(metadata[category.id] || []).length === 0 && (
                    <p className="text-xs text-zinc-500 italic py-2">No items added yet.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex justify-between items-center bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <MessageSquare className="text-green-500" size={20} /> WhatsApp Groups
              </h2>
              <p className="text-xs text-zinc-500 uppercase font-bold tracking-widest mt-1">Manage academy broadcast channels</p>
            </div>
            {onAddGroup && (
              <button 
                onClick={onAddGroup}
                className="bg-[#25D366] hover:bg-[#20bd5a] text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-green-500/20"
              >
                <Plus size={18} /> New Group
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allWhatsAppGroups.map(group => (
              <div key={group.id} className={`p-6 rounded-3xl border transition-all hover:scale-[1.02] ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-white border-zinc-200 shadow-sm'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center">
                      <Users size={24} />
                    </div>
                    <div>
                      <h3 className="font-black text-lg">{group.name}</h3>
                      <p className="text-xs text-zinc-500 truncate max-w-[150px]">{group.description}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {onEditGroup && (
                      <button onClick={() => onEditGroup(group)} className="p-2 text-zinc-500 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg"><Edit2 size={16} /></button>
                    )}
                    {onDeleteGroup && (
                      <button onClick={() => onDeleteGroup(group.id, 'academyWhatsAppGroups')} className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 size={16} /></button>
                    )}
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex flex-wrap gap-1">
                    {group.linkedBranches?.map(bid => {
                      const branch = allBranches.find(b => b.id === bid);
                      return <span key={bid} className="px-2 py-0.5 bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase rounded">{branch?.name || 'Unknown'}</span>;
                    })}
                    {group.linkedTeams?.map(tid => {
                      const team = allTeams.find(t => t.id === tid);
                      return <span key={tid} className="px-2 py-0.5 bg-blue-500/10 text-blue-500 text-[10px] font-bold uppercase rounded">{team?.name || 'Unknown'}</span>;
                    })}
                    {(!group.linkedBranches?.length && !group.linkedTeams?.length) && <span className="text-[10px] text-zinc-500 italic uppercase font-bold tracking-tight">Direct Access Only</span>}
                  </div>

                  <div className={`p-3 rounded-2xl text-[10px] font-bold border truncate ${isDarkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-500' : 'bg-zinc-50 border-zinc-200 text-zinc-400'}`}>
                    {group.link || 'No Invite Link Attached'}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => group.link && window.open(group.link, '_blank')}
                    disabled={!group.link}
                    className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                      group.link 
                        ? isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-white' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900'
                        : 'bg-zinc-500/10 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <ExternalLink size={14} /> Join
                  </button>
                  {onBroadcastTarget && (
                    <button 
                      onClick={() => onBroadcastTarget({ title: '', details: '', branchIds: group.linkedBranches, teamIds: group.linkedTeams })}
                      className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all border ${isDarkMode ? 'border-green-500/20 text-green-500 hover:bg-green-500/10' : 'border-green-500/20 text-green-600 hover:bg-green-50'}`}
                    >
                      <Share2 size={14} /> Broadcast
                    </button>
                  )}
                </div>
              </div>
            ))}

            {allWhatsAppGroups.length === 0 && (
              <div className="col-span-full py-20 text-center">
                <div className="inline-flex w-20 h-20 rounded-full bg-zinc-900 items-center justify-center text-zinc-500 mb-4 scale-110">
                  <MessageSquare size={40} />
                </div>
                <h3 className="text-xl font-bold">No WhatsApp Groups Configured</h3>
                <p className="text-zinc-500 max-w-xs mx-auto mt-2">Add your academy WhatsApp groups here to quickly share updates with coaching staff, parents, or teams.</p>
              </div>
            )}
          </div>
        </div>
      )}

            {activeView !== 'communications' && (
        <div className="pt-8 mt-8 border-t border-zinc-500/10 flex items-center justify-end gap-4">
          {showNotification && (
            <div className="text-sm font-medium flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-300 mr-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle size={16} />
              Settings updated successfully
            </div>
          )}
          <button 
            onClick={handleSave}
            style={{ backgroundColor: primaryColorLight }}
            className="flex items-center justify-center gap-2 text-white hover:brightness-110 px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-black/10 active:scale-95"
          >
            <Save size={18} />
            Save Configuration
          </button>
        </div>
      )}
    </div>
  );
};


