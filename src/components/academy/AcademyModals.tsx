import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { db, storage } from '../../firebase';
import { collection, addDoc, updateDoc, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { X, Search, Plus, Trash2, Edit2, Upload, AlertTriangle, PlaySquare, Calendar, ChevronRight, Video, Target, Users, Map, Shield, ArrowLeft, Bell, Check, DollarSign, Download, ExternalLink, Eye, FileText, Loader2, MapPin, Rocket, Save, Send, Trophy, Activity } from 'lucide-react';

export const AcademyModals = (props: any) => {
  const {
    academyGames,
    academyMetadata,
    activeBranches,
    activeButtonColor,
    activeCoaches,
    activePlayers,
    activeStaff,
    activeSuppliers,
    activeTeams,
    ageCategories,
    alertForm,
    allPlayers,
    allWhatsAppGroups,
    branchCourts,
    branchGoogleMapLink,
    branchManagerId,
    branchSchedule,
    broadcastShowAll,
    broadcastTarget,
    classes,
    coachAuthMethod,
    coachDetailsEndDate,
    coachDetailsStartDate,
    coachPaymentAmount,
    coachPayments,
    coachPortalAccess,
    coachPreviousAcademies,
    colorMap,
    currentUser,
    editingItem,
    eventFormType,
    executeDelete,
    gameType,
    getEmbedUrl,
    handleAddBranch,
    handleAddClass,
    handleAddCoach,
    handleAddEvent,
    handleAddExpense,
    handleAddGame,
    handleAddMeeting,
    handleAddMerch,
    handleAddOrder,
    handleAddPayment,
    handleAddPlayer,
    handleAddPurchase,
    handleAddSeminar,
    handleAddStaff,
    handleAddSupplier,
    handleAddTeam,
    handleAddWhatsAppGroup,
    handleSendAlert,
    hasPermission,
    isDarkMode,
    isFormSaving,
    isRecurrent,
    isUpgradeModalOpen,
    merchandise,
    merchItems,
    merchSupplierId,
    orderItems,
    orderPlayerId,
    orderPlayerSearch,
    paymentPlayerId,
    paymentPlayerSearch,
    players,
    purchaseAmountPaid,
    purchaseItems,
    purchaseMerchId,
    purchaseSupplierId,
    recurrenceWeeks,
    removeDemoData,
    selectedBranchForDetails,
    selectedBroadcastGroups,
    selectedCoachForDetails,
    selectedSeminarCoachIds,
    seminarCoachSearch,
    sessionBranchId,
    sessionCourtId,
    setAlertForm,
    setBranchCourts,
    setBranchGoogleMapLink,
    setBranchManagerId,
    setBranchSchedule,
    setBroadcastShowAll,
    setBroadcastTarget,
    setCoachAuthMethod,
    setCoachDetailsEndDate,
    setCoachDetailsStartDate,
    setCoachPaymentAmount,
    setCoachPortalAccess,
    setCoachPreviousAcademies,
    setDeleteTarget,
    setEditingItem,
    setEventAttendanceEnabled,
    setEventCustomFields,
    setEventFormType,
    setEventIsPaid,
    setGameType,
    setIsRecurrent,
    setIsUpgradeModalOpen,
    setMerchItems,
    setMerchSupplierId,
    setOrderItems,
    setOrderPlayerId,
    setOrderPlayerSearch,
    setPaymentPlayerId,
    setPaymentPlayerSearch,
    setPurchaseAmountPaid,
    setPurchaseItems,
    setPurchaseMerchId,
    setPurchaseSupplierId,
    setRecurrenceWeeks,
    setSelectedBranchForDetails,
    setSelectedBroadcastGroups,
    setSelectedCoachForDetails,
    setSelectedEventBranches,
    setSelectedEventCoaches,
    setSelectedEventStaff,
    setSelectedEventTeams,
    setSelectedPlayerMerch,
    setSelectedSeminarCoachIds,
    setSeminarCoachSearch,
    setSessionBranchId,
    setSessionCourtId,
    setShowAddAlert,
    setShowAddBranch,
    setShowAddClass,
    setShowAddCoach,
    setShowAddEvent,
    setShowAddExpense,
    setShowAddGame,
    setShowAddMeeting,
    setShowAddMerch,
    setShowAddOrder,
    setShowAddPayment,
    setShowAddPlayer,
    setShowAddPurchase,
    setShowAddSeminar,
    setShowAddStaff,
    setShowAddSupplier,
    setShowAddTeam,
    setShowAddWhatsAppGroup,
    setShowDeleteConfirm,
    setShowDemoDeleteConfirm,
    setSupplierItems,
    setTeamBranchIds,
    setTeamFormAgeCategory,
    setTeamFormGender,
    setTeamFormPlayerSearch,
    setTeamPlayerIds,
    setTeamPrimaryBranchId,
    showAddAlert,
    showAddBranch,
    showAddClass,
    showAddCoach,
    showAddEvent,
    showAddExpense,
    showAddGame,
    showAddMeeting,
    showAddMerch,
    showAddOrder,
    showAddPayment,
    showAddPlayer,
    showAddPurchase,
    showAddSeminar,
    showAddStaff,
    showAddSupplier,
    showAddTeam,
    showAddWhatsAppGroup,
    showDeleteConfirm,
    showDemoDeleteConfirm,
    staff,
    supplierItems,
    suppliers,
    teamBranchIds,
    teamFormAgeCategory,
    teamFormGender,
    teamFormPlayerSearch,
    teamPlayerIds,
    teamPrimaryBranchId,
    teams,
    userData,
  } = props;
  return (
    <>
          {showAddEvent && (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>

            <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Create'} Academy Event</h2>
            <button type="button" onClick={() => { 
              setEditingItem(null); 
              setShowAddEvent(false); 
              setEventFormType(''); 
              setSelectedEventTeams([]); 
              setSelectedEventBranches([]); 
              setSelectedEventStaff([]); 
              setSelectedEventCoaches([]); 
              setEventCustomFields([]); 
              setEventAttendanceEnabled(false);
              setEventIsPaid(false);
            }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
              <ArrowLeft size={16} /> Back
            </button>
          
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddEvent} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Event Title</label>
      <input name="title" defaultValue={editingItem?.title} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Event Type</label>
      <select name="type" value={eventFormType} onChange={(e) => setEventFormType(e.target.value)} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Type</option>
        {academyMetadata?.eventTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Location</label>
      <input name="location" defaultValue={editingItem?.location} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">WhatsApp Link (Optional)</label>
      <input name="whatsappLink" type="url" defaultValue={editingItem?.whatsappLink} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Start Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">End Date (Optional)</label>
      <input type="date" name="endDate" defaultValue={editingItem?.endDate} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Time</label>
      <input type="time" name="time" defaultValue={editingItem?.time} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Fees ({userData?.currency || 'USD'})</label>
      <input name="fees" type="number" step="0.01" defaultValue={editingItem?.fees} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Discount / Offers</label>
      <input name="discountRange" defaultValue={editingItem?.discountRange} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2 md:col-span-2 lg:col-span-3">
      <label className="text-sm font-medium">Description</label>
      <textarea name="description" rows={3} defaultValue={editingItem?.description} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddEvent(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Event</button>
  </div>
</form>
            </div>
          </div>
        </div>
    )}
      {showAddBranch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Branch</h2>
              <button type="button" onClick={() => { setEditingItem(null); setBranchCourts([]); setShowAddBranch(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddBranch} className="space-y-6">
  <div className="grid grid-cols-1 gap-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Branch Name</label>
        <input name="name" defaultValue={editingItem?.name} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
      <div className="space-y-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>City</label>
        <input name="city" defaultValue={editingItem?.city} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Full Address</label>
        <input name="address" defaultValue={editingItem?.address} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Google Map Link / ID</label>
        <input name="googleMapLink" value={branchGoogleMapLink} onChange={(e) => setBranchGoogleMapLink(e.target.value)} placeholder="Paste Google Map URL, iframe code, or ID..." className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
        <p className="text-xs text-zinc-500">Used for Coach Portal geofence. The preview below will update when valid.</p>
        {branchGoogleMapLink && (
          <div className="mt-4 rounded-xl border overflow-hidden h-48 bg-zinc-100 dark:bg-zinc-800">
             <iframe src={getEmbedUrl(branchGoogleMapLink)} className="w-full h-full border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        )}
      </div>
      <div className="space-y-2">
        <label className={`text-sm font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-700'}`}>Branch Manager</label>
        <select value={branchManagerId} onChange={(e) => setBranchManagerId(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
          <option value="">None / General Admin</option>
          {staff.map(m => (
             <option key={m.id} value={m.uid}>{m.firstName} {m.lastName}</option>
          ))}
        </select>
      </div>
    </div>
    
    <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-bold flex items-center gap-2"><MapPin size={16} className="text-blue-500" /> Branch Courts</h4>
        <button type="button" onClick={() => setBranchCourts([...branchCourts, { id: crypto.randomUUID(), name: '', schedule: [] }])} className="text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg">
           + Add Court
        </button>
      </div>
      
      {branchCourts.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 border-b border-dashed dark:border-zinc-700 mb-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Main Contact Person</label>
            <input name="contactPerson" defaultValue={editingItem?.contactPerson} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Main Contact Phone</label>
            <input name="phone" defaultValue={editingItem?.phone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
          </div>
          <div className="md:col-span-2 mt-4">
            <div className="flex justify-between items-center mb-2">
               <label className="text-sm font-medium">Branch Schedule</label>
               <button type="button" onClick={() => setBranchSchedule([...branchSchedule, { day: 'Monday', startTime: '09:00', endTime: '17:00' }])} className="text-xs bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 px-2 py-1 rounded">Add Time</button>
            </div>
            {branchSchedule.map((sch, i) => (
               <div key={i} className="flex gap-2 mb-2 items-center">
                 <select value={sch.day} onChange={e => { const ns = [...branchSchedule]; ns[i].day = e.target.value; setBranchSchedule(ns); }} className="p-2 text-sm rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 flex-1">
                    {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
                 </select>
                 <input type="time" value={sch.startTime} onChange={e => { const ns = [...branchSchedule]; ns[i].startTime = e.target.value; setBranchSchedule(ns); }} className="p-2 text-sm rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 w-24" />
                 <span>-</span>
                 <input type="time" value={sch.endTime} onChange={e => { const ns = [...branchSchedule]; ns[i].endTime = e.target.value; setBranchSchedule(ns); }} className="p-2 text-sm rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 w-24" />
                 <button type="button" onClick={() => setBranchSchedule(branchSchedule.filter((_, idx) => idx !== i))} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 size={14}/></button>
               </div>
            ))}
            {branchSchedule.length === 0 && <p className="text-xs text-zinc-500 italic">No schedule defined.</p>}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
           {branchCourts.map((court, i) => (
              <div key={court.id || i} className={`p-4 rounded-lg border relative ${isDarkMode ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-200 bg-white'}`}>
                 <button type="button" onClick={() => setBranchCourts(branchCourts.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 text-red-500 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded">
                    <Trash2 size={14} />
                 </button>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Court Name</label>
                      <input value={court.name} onChange={e => { const nc = [...branchCourts]; nc[i].name = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" placeholder="e.g. Court A" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Court Manager</label>
                      <select value={court.managerId || ''} onChange={e => { const nc = [...branchCourts]; nc[i].managerId = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200">
                        <option value="">Inherit from Branch</option>
                        {staff.map(m => (
                           <option key={m.id} value={m.uid}>{m.firstName} {m.lastName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Contact Person</label>
                      <input value={court.contactPerson || ''} onChange={e => { const nc = [...branchCourts]; nc[i].contactPerson = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" required />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-zinc-500">Contact Phone</label>
                      <input value={court.phone || ''} onChange={e => { const nc = [...branchCourts]; nc[i].phone = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" required />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-medium text-zinc-500">Google Map Link / ID</label>
                      <input value={court.googleMapLink || ''} onChange={e => { const nc = [...branchCourts]; nc[i].googleMapLink = e.target.value; setBranchCourts(nc); }} className="w-full text-sm p-2 rounded-lg border dark:bg-zinc-950 dark:border-zinc-800 bg-zinc-50 border-zinc-200" placeholder="Paste Google Map URL, iframe code, or ID..." />
                      {court.googleMapLink && (
                        <div className="mt-2 rounded-xl border overflow-hidden h-32 bg-zinc-100 dark:bg-zinc-800">
                           <iframe src={getEmbedUrl(court.googleMapLink)} className="w-full h-full border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-2 mt-2 pt-2 border-t dark:border-zinc-800">
                      <div className="flex justify-between items-center mb-2">
                         <label className="text-xs font-medium text-zinc-500">Court Schedule</label>
                         <button type="button" onClick={() => { const nc = [...branchCourts]; if(!nc[i].schedule) nc[i].schedule = []; nc[i].schedule!.push({ day: 'Monday', startTime: '09:00', endTime: '17:00' }); setBranchCourts(nc); }} className="text-[10px] bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 px-2 py-1 rounded">Add Time</button>
                      </div>
                      {(court.schedule || []).map((sch, sIdx) => (
                         <div key={sIdx} className="flex gap-2 mb-2 items-center">
                           <select value={sch.day} onChange={e => { const nc = [...branchCourts]; nc[i].schedule![sIdx].day = e.target.value; setBranchCourts(nc); }} className="p-1.5 text-xs rounded-md border dark:bg-zinc-950 dark:border-zinc-800 flex-1">
                              {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
                           </select>
                           <input type="time" value={sch.startTime} onChange={e => { const nc = [...branchCourts]; nc[i].schedule![sIdx].startTime = e.target.value; setBranchCourts(nc); }} className="p-1.5 text-xs rounded-md border dark:bg-zinc-950 dark:border-zinc-800 w-20" />
                           <span className="text-xs">-</span>
                           <input type="time" value={sch.endTime} onChange={e => { const nc = [...branchCourts]; nc[i].schedule![sIdx].endTime = e.target.value; setBranchCourts(nc); }} className="p-1.5 text-xs rounded-md border dark:bg-zinc-950 dark:border-zinc-800 w-20" />
                           <button type="button" onClick={() => { const nc = [...branchCourts]; nc[i].schedule = nc[i].schedule!.filter((_, xIdx) => xIdx !== sIdx); setBranchCourts(nc); }} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md"><Trash2 size={12}/></button>
                         </div>
                      ))}
                      {(!court.schedule || court.schedule.length === 0) && <p className="text-[10px] text-zinc-400 italic">No specific schedule.</p>}
                    </div>
                 </div>
              </div>
           ))}
        </div>
      )}
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddBranch(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Branch</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {selectedBranchForDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <div>
                <h2 className="text-2xl font-bold">{selectedBranchForDetails.name}</h2>
                <p className="text-zinc-500">{selectedBranchForDetails.city}</p>
              </div>
              <button type="button" onClick={() => setSelectedBranchForDetails(null)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="space-y-6">
              <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <h3 className="font-bold mb-4 flex items-center gap-2"><MapPin size={18} className="text-orange-500" /> Branch Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-zinc-500 mb-1">Address</p>
                    <p className="font-medium">{selectedBranchForDetails.address}</p>
                  </div>
                  {(!Array.isArray(selectedBranchForDetails.courts) || selectedBranchForDetails.courts.length === 0) ? (
                    <>
                      <div>
                        <p className="text-zinc-500 mb-1">Branch Representative</p>
                        <p className="font-medium">{selectedBranchForDetails.contactPerson || 'None'}</p>
                      </div>
                      <div>
                        <p className="text-zinc-500 mb-1">Phone</p>
                        <p className="font-medium">{selectedBranchForDetails.phone}</p>
                      </div>
                    </>
                  ) : (
                    <div className="col-span-1 md:col-span-2 mt-4 space-y-4">
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">Courts & Contacts</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Array.isArray(selectedBranchForDetails.courts) && selectedBranchForDetails.courts.map((c, i: number) => (
                           <div key={i} className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-sm">
                             <p className="font-medium mb-1 text-zinc-900 dark:text-white">{c.name}</p>
                             <p className="text-zinc-500">Contact: {c.contactPerson || selectedBranchForDetails.contactPerson || 'None'}</p>
                             <p className="text-zinc-500">Phone: {c.phone || selectedBranchForDetails.phone}</p>
                           </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-zinc-500 mb-1">Manager</p>
                    <p className="font-medium">{staff.find(s => s.id === selectedBranchForDetails.managerId)?.firstName || 'None'} {staff.find(s => s.id === selectedBranchForDetails.managerId)?.lastName || ''}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <h3 className="font-bold mb-4 flex items-center gap-2"><Activity size={18} className="text-blue-500" /> Team Sessions (All Time)</h3>
                <div className="space-y-3">
                  {teams.filter(t => t.primaryBranchId === selectedBranchForDetails.id || t.branchIds?.includes(selectedBranchForDetails.id)).map(team => {
                    const teamClasses = classes.filter(c => c.teamId === team.id && c.branchId === selectedBranchForDetails.id).length;
                    const teamGames = academyGames.filter(g => g.teamId === team.id && g.status === 'completed').length; // Assuming games don't have branchId, or we just count all games for the team
                    return (
                      <div key={team.id} className="flex justify-between items-center p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800">
                        <span className="font-medium">{team.name}</span>
                        <div className="flex gap-4 text-sm">
                          <span className="text-blue-600 dark:text-blue-400 font-bold">{teamClasses} Trainings</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{teamGames} Games</span>
                        </div>
                      </div>
                    );
                  })}
                  {teams.filter(t => t.primaryBranchId === selectedBranchForDetails.id || t.branchIds?.includes(selectedBranchForDetails.id)).length === 0 && (
                    <p className="text-sm text-zinc-500 italic">No teams assigned to this branch.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

      {selectedCoachForDetails && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-5xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <div>
                <h2 className="text-2xl font-bold">{selectedCoachForDetails.firstName} {selectedCoachForDetails.lastName}</h2>
                <p className="text-zinc-500">{selectedCoachForDetails.role}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => { setCoachPreviousAcademies(selectedCoachForDetails.previousAcademies || []); setEditingItem(selectedCoachForDetails); setSelectedCoachForDetails(null); setShowAddCoach(true); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                  <Edit2 size={16} /> Edit Profile
                </button>
                <button type="button" onClick={() => setSelectedCoachForDetails(null)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                  <ArrowLeft size={16} /> Back
                </button>
              </div>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                <h3 className="font-bold mb-4 border-b border-zinc-100 dark:border-zinc-800 pb-2">Coach Data</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center"><span className="text-zinc-500">Email</span><span className="font-bold">{selectedCoachForDetails.email || 'N/A'}</span></div>
                  <div className="flex justify-between items-center"><span className="text-zinc-500">Phone</span><span className="font-bold">{selectedCoachForDetails.phone || 'N/A'}</span></div>
                  <div className="flex justify-between items-center"><span className="text-zinc-500">Level</span><span className="font-bold">{selectedCoachForDetails.level || 'Standard'}</span></div>
                  <div className="flex justify-between items-center"><span className="text-zinc-500">Experience</span><span className="font-bold">{selectedCoachForDetails.experience ? `${selectedCoachForDetails.experience} Years` : 'N/A'}</span></div>
                  {selectedCoachForDetails.previousAcademies && selectedCoachForDetails.previousAcademies.length > 0 && (
                    <div className="pt-3 mt-3 border-t border-zinc-100 dark:border-zinc-800">
                      <span className="text-zinc-500 block mb-2 font-semibold">Previous Academies</span>
                      {selectedCoachForDetails.previousAcademies.map((pa, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <span className="font-bold">{pa.name}</span>
                          <span className="text-zinc-500">{pa.role} {pa.years ? `(${pa.years} yrs)` : ''}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {(selectedCoachForDetails.cvUrl || selectedCoachForDetails.idUrl) && (
                <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                  <h3 className="font-bold mb-4 border-b border-zinc-100 dark:border-zinc-800 pb-2">Attachments</h3>
                  <div className="space-y-4">
                    {selectedCoachForDetails.cvUrl && (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                        <div className="flex items-center gap-3">
                          <FileText className="text-blue-500" size={24} />
                          <div>
                            <p className="font-bold text-sm dark:text-blue-100">CV File</p>
                            <p className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">PDF/Doc</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a href={selectedCoachForDetails.cvUrl} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white dark:bg-zinc-800 text-blue-600 hover:text-blue-700 hover:scale-105 transition-all text-xs font-bold" title="View CV">
                            <Eye size={16} />
                          </a>
                          <a href={selectedCoachForDetails.cvUrl} download target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 transition-all text-xs font-bold" title="Download CV">
                            <Download size={16} />
                          </a>
                        </div>
                      </div>
                    )}
                    {selectedCoachForDetails.idUrl && selectedCoachForDetails.idUrl.split(',').map((url: string, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20">
                        <div className="flex items-center gap-3">
                          <FileText className="text-orange-500" size={24} />
                          <div>
                            <p className="font-bold text-sm dark:text-orange-100">ID / Passport {selectedCoachForDetails.idUrl.split(',').length > 1 ? `#${idx + 1}` : ''}</p>
                            <p className="text-[10px] text-orange-600 dark:text-orange-400 font-medium">Document</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a href={url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white dark:bg-zinc-800 text-orange-600 hover:text-orange-700 hover:scale-105 transition-all text-xs font-bold" title="View Document">
                            <Eye size={16} />
                          </a>
                          <a href={url} download target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700 hover:scale-105 transition-all text-xs font-bold" title="Download Document">
                            <Download size={16} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <h3 className="text-lg font-bold mb-4">Financial Ledger & Performance</h3>
            <div className="mb-6 flex items-end gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">Start Date</label>
                <input type="date" value={coachDetailsStartDate} onChange={(e) => setCoachDetailsStartDate(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-500">End Date</label>
                <input type="date" value={coachDetailsEndDate} onChange={(e) => setCoachDetailsEndDate(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() - d.getDay());
                  setCoachDetailsStartDate(d.toISOString().split('T')[0]);
                  const d2 = new Date();
                  d2.setDate(d2.getDate() - d2.getDay() + 6);
                  setCoachDetailsEndDate(d2.toISOString().split('T')[0]);
                }} className="px-4 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-medium">This Week</button>
                <button onClick={() => {
                  const d = new Date();
                  setCoachDetailsStartDate(new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0]);
                  setCoachDetailsEndDate(new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0]);
                }} className="px-4 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-medium">This Month</button>
              </div>
            </div>

            {(() => {
              const start = new Date(coachDetailsStartDate);
              const end = new Date(coachDetailsEndDate);
              end.setHours(23, 59, 59, 999);

              const coachClasses = classes.filter(c => {
                const cDate = new Date(c.date);
                return cDate >= start && cDate <= end && c.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid);
              });

              const coachGames = academyGames.filter(g => {
                const gDate = new Date(g.date);
                return gDate >= start && gDate <= end && g.status === 'completed' && g.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid);
              });

              const totalSessions = coachClasses.length;
              const totalGames = coachGames.length;
              const totalCount = totalSessions + totalGames;
              const estimatedBalance = totalCount * (selectedCoachForDetails.feePerSession || 0);

              let headCoachCount = 0;
              let assistantCoachCount = 0;
              
              [...coachClasses, ...coachGames].forEach(session => {
                const team = teams.find(t => t.id === session.teamId);
                if (team?.headCoachId === selectedCoachForDetails.id) headCoachCount++;
                else if (team?.assistantCoachId === selectedCoachForDetails.id) assistantCoachCount++;
              });

              let wins = 0;
              let losses = 0;
              let draws = 0;
              coachGames.forEach(g => {
                if (g.score) {
                  if (g.score.our > g.score.opponent) wins++;
                  else if (g.score.our < g.score.opponent) losses++;
                  else draws++;
                }
              });

              const totalPaid = coachPayments.filter(p => p.coachId === selectedCoachForDetails.id).reduce((sum, p) => sum + p.amount, 0);
              const allTimeClasses = classes.filter(c => c.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid)).length;
              const allTimeGames = academyGames.filter(g => g.status === 'completed' && g.coachAttendance?.some(a => a.coachId === selectedCoachForDetails.uid)).length;
              const allTimeEarned = (allTimeClasses + allTimeGames) * (selectedCoachForDetails.feePerSession || 0);
              const currentBalance = allTimeEarned - totalPaid;

              return (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
                      <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">Training Sessions</p>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{totalSessions}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
                      <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-1">Games</p>
                      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{totalGames}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20">
                      <p className="text-sm text-purple-600 dark:text-purple-400 font-medium mb-1">As Head Coach</p>
                      <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{headCoachCount}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20">
                      <p className="text-sm text-orange-600 dark:text-orange-400 font-medium mb-1">As Assistant</p>
                      <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{assistantCoachCount}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                      <h3 className="font-bold mb-4 flex items-center gap-2"><Trophy size={18} className="text-amber-500" /> Game Record (Selected Period)</h3>
                      <div className="flex justify-around text-center">
                        <div>
                          <p className="text-3xl font-black text-green-500">{wins}</p>
                          <p className="text-xs font-bold text-zinc-500 uppercase mt-1">Wins</p>
                        </div>
                        <div>
                          <p className="text-3xl font-black text-red-500">{losses}</p>
                          <p className="text-xs font-bold text-zinc-500 uppercase mt-1">Losses</p>
                        </div>
                        <div>
                          <p className="text-3xl font-black text-zinc-400">{draws}</p>
                          <p className="text-xs font-bold text-zinc-500 uppercase mt-1">Draws</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                      <h3 className="font-bold mb-4 flex items-center gap-2"><DollarSign size={18} className="text-emerald-500" /> Financials</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
                          <span className="text-zinc-500">Fee per Session/Game</span>
                          <span className="font-bold">{selectedCoachForDetails.feePerSession || 0} {userData?.currency || 'USD'}</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
                          <span className="text-zinc-500">Estimated Earnings (Selected Period)</span>
                          <span className="font-bold text-emerald-600">{estimatedBalance} {userData?.currency || 'USD'}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                          <span className="text-zinc-500 font-medium">Current Outstanding Balance</span>
                          <span className="font-black text-xl text-red-500">{currentBalance > 0 ? currentBalance : 0} {userData?.currency || 'USD'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {hasPermission('personnel', 'edit') && (
                    <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                      <h3 className="font-bold mb-4">Record Payment</h3>
                      <div className="flex gap-4 items-end">
                        <div className="flex-1 space-y-1">
                          <label className="text-xs font-medium text-zinc-500">Amount to Pay</label>
                          <input 
                            type="number" 
                            value={coachPaymentAmount} 
                            onChange={(e) => setCoachPaymentAmount(e.target.value)} 
                            placeholder={`e.g. ${currentBalance > 0 ? currentBalance : 100}`}
                            className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} 
                          />
                        </div>
                        <button 
                          onClick={async () => {
                            if (!coachPaymentAmount || isNaN(Number(coachPaymentAmount)) || Number(coachPaymentAmount) <= 0) {
                              toast.error('Please enter a valid amount');
                              return;
                            }
                            try {
                              await addDoc(collection(db, 'coachPayments'), {
                                coachId: selectedCoachForDetails.id,
                                amount: Number(coachPaymentAmount),
                                date: new Date().toISOString(),
                                uid: currentUser.uid
                              });
                              toast.success('Payment recorded successfully');
                              setCoachPaymentAmount('');
                            } catch (error) {
                              console.error("Error recording payment", error);
                              toast.error('Failed to record payment');
                            }
                          }}
                          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors"
                        >
                          Confirm Payment
                        </button>
                      </div>
                      <p className="text-xs text-zinc-500 mt-2">You can pay the full balance or a partial amount. The remaining balance will be kept on account.</p>
                      
                      {coachPayments.filter(p => p.coachId === selectedCoachForDetails.id).length > 0 && (
                        <div className="mt-6">
                          <h4 className="text-sm font-bold mb-3 text-zinc-500 uppercase">Payment History</h4>
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {coachPayments.filter(p => p.coachId === selectedCoachForDetails.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(payment => (
                              <div key={payment.id} className="flex justify-between items-center p-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800">
                                <div className="flex items-center gap-2">
                                  <Check className="text-emerald-500" size={16} />
                                  <span className="text-sm font-medium">{new Date(payment.date).toLocaleString()}</span>
                                </div>
                                <span className="font-bold text-emerald-600">{payment.amount} {userData?.currency || 'USD'}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    )}

      {showAddCoach && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Coach</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddCoach(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddCoach} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Phone</label>
      <input name="phone" defaultValue={editingItem?.phone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Role</label>
      <select name="role" defaultValue={editingItem?.role || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Role</option>
        {academyMetadata?.coachRoles?.map((r: string) => <option key={r} value={r}>{r}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Fee Per Session ({userData?.currency || 'USD'})</label>
      <input type="number" step="0.01" name="feePerSession" defaultValue={editingItem?.feePerSession} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Level</label>
      <input name="level" defaultValue={editingItem?.level} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Experience (Years)</label>
      <input name="experience" defaultValue={editingItem?.experience} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">CV File (PDF/Doc)</label>
      <input type="file" name="cvFile" className={`w-full p-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2 lg:col-span-2">
      <label className="text-sm font-medium">ID/Passport Files</label>
      <input type="file" name="idFiles" multiple className={`w-full p-2 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>

  <div className={`p-5 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
    <div className="flex justify-between items-center mb-4">
      <h3 className="font-semibold text-sm">Previous Academies</h3>
      <button type="button" onClick={() => setCoachPreviousAcademies([...coachPreviousAcademies, { name: '', role: '', years: '' }])} className="text-blue-500 hover:text-blue-600 text-xs font-bold flex items-center gap-1">
        <Plus size={14} /> Add Academy
      </button>
    </div>
    <div className="space-y-3">
      {coachPreviousAcademies.map((acad, idx) => (
        <div key={idx} className="flex gap-3">
          <input 
            placeholder="Academy Name"
            value={acad.name}
            onChange={e => {
              const newA = [...coachPreviousAcademies];
              newA[idx].name = e.target.value;
              setCoachPreviousAcademies(newA);
            }}
            required
            className={`flex-1 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
          />
          <input 
            placeholder="Role"
            value={acad.role || ''}
            onChange={e => {
              const newA = [...coachPreviousAcademies];
              newA[idx].role = e.target.value;
              setCoachPreviousAcademies(newA);
            }}
            className={`w-1/3 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
          />
          <input 
            placeholder="Years (e.g. 2)"
            value={acad.years || ''}
            onChange={e => {
              const newA = [...coachPreviousAcademies];
              newA[idx].years = e.target.value;
              setCoachPreviousAcademies(newA);
            }}
            className={`w-24 p-2 text-sm rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
          />
          <button type="button" onClick={() => {
            const newA = [...coachPreviousAcademies];
            newA.splice(idx, 1);
            setCoachPreviousAcademies(newA);
          }} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg">
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      {coachPreviousAcademies.length === 0 && <p className="text-xs text-zinc-500">No previous academies added.</p>}
    </div>
  </div>

  <div className={`p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
    <label className="flex items-center gap-3 cursor-pointer mb-4">
      <input type="checkbox" checked={coachPortalAccess} onChange={e => setCoachPortalAccess(e.target.checked)} className="w-5 h-5 rounded" />
      <span className="font-semibold">Enable Coach Portal Access</span>
    </label>
    {coachPortalAccess && (
      <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="authMethod" checked={coachAuthMethod === 'username'} onChange={() => setCoachAuthMethod('username')} />
            Username/Password
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="authMethod" checked={coachAuthMethod === 'gmail'} onChange={() => setCoachAuthMethod('gmail')} />
            Gmail Sign-in
          </label>
        </div>
        {coachAuthMethod === 'username' ? (
          <div className="grid grid-cols-2 gap-4">
            <input name="portalUsername" placeholder="Username" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
            <input name="portalPassword" type="password" placeholder="Password (min 6 chars)" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
          </div>
        ) : (
          <input name="portalGmail" placeholder="Gmail Address" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
        )}
      </div>
    )}
  </div>

  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddCoach(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Coach</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddTeam && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Team</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddTeam(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddTeam} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team Name</label>
      <input name="name" defaultValue={editingItem?.name} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Age Category</label>
      <select name="ageCategory" value={teamFormAgeCategory} onChange={(e) => setTeamFormAgeCategory(e.target.value)} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Age Category</option>
        {ageCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Head Coach</label>
      <select name="headCoachId" defaultValue={editingItem?.headCoachId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Head Coach</option>
        {activeCoaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Assistant Coach (Optional)</label>
      <select name="assistantCoachId" defaultValue={editingItem?.assistantCoachId || ""} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="">None</option>
        {activeCoaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Manager (Optional)</label>
      <select name="managerId" defaultValue={editingItem?.managerId || ""} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="">None</option>
        {activeStaff.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
      </select>
    </div>
    <div className="space-y-4 md:col-span-2">
      <label className="text-sm font-medium">Branch Assignments</label>
      <div className="flex flex-wrap gap-2">
        {activeBranches.map(b => (
          <label key={b.id} className="flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
            <input type="checkbox" name="branchIds" value={b.id} checked={teamBranchIds.includes(b.id)} onChange={(e) => {
              if (e.target.checked) setTeamBranchIds(prev => [...prev, b.id]);
              else setTeamBranchIds(prev => prev.filter(id => id !== b.id));
            }} className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
            <span>{b.name}</span>
          </label>
        ))}
      </div>
      {teamBranchIds.length > 1 && (
        <div className="mt-2 text-sm text-amber-600 dark:text-amber-400 font-medium">
          Select primary branch for location rendering
          <select name="branchId" value={teamPrimaryBranchId} onChange={e => setTeamPrimaryBranchId(e.target.value)} className="ml-2 p-1 rounded-md border bg-white dark:bg-zinc-950 dark:border-zinc-800 text-black dark:text-white">
            <option value="">No Primary</option>
            {activeBranches.filter(b => teamBranchIds.includes(b.id)).map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      )}
      {teamBranchIds.length === 1 && (
        <input type="hidden" name="branchId" value={teamBranchIds[0]} />
      )}
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Type</label>
      <select name="genderFilter" value={teamFormGender} onChange={(e) => setTeamFormGender(e.target.value)} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="boys">Boys</option>
        <option value="girls">Girls</option>
        <option value="mixed">Mixed</option>
      </select>
    </div>
    <div className="space-y-4 md:col-span-2">
      <label className="text-sm font-medium">Assign Players from Members</label>
      
      <div className={`p-4 rounded-xl border min-h-[60px] flex flex-wrap gap-2 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
        {teamPlayerIds.length === 0 && <p className="text-sm text-zinc-500 my-auto">No players selected.</p>}
        {teamPlayerIds.map(id => {
          const p = allPlayers.find(p => p.id === id);
          if (!p) return null;
          return (
            <div key={id} className="flex items-center gap-1 bg-blue-500 text-white px-3 py-1.5 rounded-full text-xs font-bold font-sans">
              {p.firstName} {p.lastName}
              <button type="button" onClick={() => setTeamPlayerIds(prev => prev.filter(pid => pid !== id))} className="ml-1 text-white hover:text-blue-200 transition-colors"><X size={12}/></button>
            </div>
          )
        })}
      </div>

      <div className="relative">      
        <input 
          type="text" 
          placeholder="Search to add players..." 
          value={teamFormPlayerSearch} 
          onChange={e => setTeamFormPlayerSearch(e.target.value)} 
          className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
        />
        {teamFormPlayerSearch.length > 0 && (
          <div className={`absolute top-full mt-2 w-full max-h-48 overflow-y-auto p-2 gap-1 rounded-xl border shadow-lg z-10 ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-200'}`}>
             {activePlayers.filter(p => {
               if (teamPlayerIds.includes(p.id)) return false;
               const matchSearch = (p.firstName + ' ' + p.lastName).toLowerCase().includes(teamFormPlayerSearch.toLowerCase());
               if(!matchSearch) return false;
               if (teamFormGender === 'boys' && p.gender !== 'male') return false;
               if (teamFormGender === 'girls' && p.gender !== 'female') return false;
               if (teamFormAgeCategory && p.dob) {
                 const selectedCat = ageCategories.find(c => c.name === teamFormAgeCategory);
                 if (selectedCat && new Date(p.dob).getFullYear() < selectedCat.startYear) return false;
               }
               return true;
             }).map(p => (
                <button
                  type="button"
                  key={p.id} 
                  onClick={() => {
                     setTeamPlayerIds(prev => [...prev, p.id]);
                     setTeamFormPlayerSearch('');
                  }}
                  className="w-full text-left flex items-center gap-2 text-sm cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 p-2 rounded-lg"
                >
                   <span className="truncate flex-1">{p.firstName} {p.lastName} {p.gender === 'male' ? '(B)' : p.gender === 'female' ? '(G)' : ''}</span>
                   {p.dob && <span className="text-xs text-zinc-500 font-medium">({new Date(p.dob).getFullYear()})</span>}
                </button>
             ))}
             {allPlayers.filter(p => !teamPlayerIds.includes(p.id) && (p.firstName + ' ' + p.lastName).toLowerCase().includes(teamFormPlayerSearch.toLowerCase())).length === 0 && (
                <p className="text-zinc-500 text-sm py-2 px-2 text-center">No matching unassigned players.</p>
             )}
          </div>
        )}
      </div>
      <p className="text-xs text-zinc-500 mt-1">Showing players matching Age Category ({teamFormAgeCategory || 'Any'}) and Type ({teamFormGender}).</p>
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddTeam(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Team</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddPlayer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Player</h2>
              <button type="button" onClick={() => { setEditingItem(null); setSelectedPlayerMerch([]); setShowAddPlayer(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddPlayer} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Gender</label>
      <select name="gender" defaultValue={editingItem?.gender || "male"} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="male">Male (Boy)</option>
        <option value="female">Female (Girl)</option>
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date of Birth</label>
      <input type="date" name="dob" defaultValue={editingItem?.dob} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Age Category</label>
      <select name="ageCategory" defaultValue={editingItem?.ageCategory || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Age Category</option>
        {ageCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Team</option>
        {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Branch</label>
      <select name="branchId" defaultValue={editingItem?.branchId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Branch</option>
        {activeBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Height (cm)</label>
      <input name="height" defaultValue={editingItem?.height} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Weight (kg)</label>
      <input name="weight" defaultValue={editingItem?.weight} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Primary Contact (Parent Name)</label>
      <input name="primaryContact" defaultValue={editingItem?.primaryContact} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Primary Phone</label>
      <input name="primaryPhone" defaultValue={editingItem?.primaryPhone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Secondary Contact (Optional)</label>
      <input name="secondaryContact" defaultValue={editingItem?.secondaryContact} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Secondary Phone (Optional)</label>
      <input name="secondaryPhone" defaultValue={editingItem?.secondaryPhone} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">School</label>
      <input name="school" defaultValue={editingItem?.school} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="space-y-2">
    <label className="text-sm font-medium">Address</label>
    <input name="address" defaultValue={editingItem?.address} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
  </div>
  <div className={`flex gap-6 items-center p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-zinc-200 bg-zinc-50'}`}>
    <label className="flex items-center gap-3 cursor-pointer">
      <input type="checkbox" name="monthlyFeeEnabled" defaultChecked={editingItem?.monthlyFeeEnabled ?? true} className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
      <span className="text-sm font-medium">Enable Monthly Fee</span>
    </label>
    <div className="flex items-center gap-3 flex-1 max-w-xs">
      <label className="text-sm font-medium whitespace-nowrap">Fee Amount: {userData?.currency || 'USD'}</label>
      <input type="number" step="0.01" name="monthlyFeeAmount" defaultValue={editingItem?.monthlyFeeAmount ?? 0} className={`w-full p-2 rounded-lg border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddPlayer(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Player</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddClass && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Schedule Class</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddClass(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddClass} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Team</option>
        {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Branch</label>
      <select 
        name="branchId" 
        value={sessionBranchId} 
        onChange={(e) => {
          setSessionBranchId(e.target.value);
          setSessionCourtId(''); // Reset court when branch changes
        }}
        required 
        className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
      >
        <option value="" disabled>Select Branch</option>
        {activeBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
    </div>
    {sessionBranchId && (() => {
      const b = activeBranches.find(b => b.id === sessionBranchId);
      return Array.isArray(b?.courts) && b.courts.length > 0;
    })() && (
      <div className="space-y-2">
        <label className="text-sm font-medium">Court / Field</label>
        <select 
          name="courtId" 
          value={sessionCourtId} 
          onChange={(e) => setSessionCourtId(e.target.value)}
          required 
          className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
        >
          <option value="" disabled>Select Court</option>
          {(() => {
            const b = activeBranches.find(b => b.id === sessionBranchId);
            return Array.isArray(b?.courts) ? b.courts.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            )) : null;
          })()}
        </select>
      </div>
    )}
    {(!sessionBranchId || (() => {
      const b = activeBranches.find(b => b.id === sessionBranchId);
      return !Array.isArray(b?.courts) || b.courts.length === 0;
    })()) && (
      <div className="space-y-2">
        <label className="text-sm font-medium">Location / Field Name</label>
        <input 
          name="fieldId" 
          defaultValue={editingItem?.fieldId} 
          placeholder="Enter location"
          className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
        />
      </div>
    )}
    <div className="space-y-2">
      <label className="text-sm font-medium">Coaches</label>
      <select name="coachIds" multiple defaultValue={editingItem?.coachIds || []} required className={`w-full p-3 rounded-xl border min-h-[100px] ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        {activeCoaches.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
      </select>
      <p className="text-[10px] text-zinc-500 mt-1">Hold Cmd/Ctrl to select multiple</p>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Start Time</label>
      <input type="time" name="startTime" defaultValue={editingItem?.startTime} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">End Time</label>
      <input type="time" name="endTime" defaultValue={editingItem?.endTime} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  
  <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/30 border-zinc-700/50' : 'bg-zinc-50 border-zinc-200'} space-y-4`}>
    <label className="flex items-center gap-3 cursor-pointer">
      <input 
        type="checkbox" 
        checked={isRecurrent} 
        onChange={(e) => setIsRecurrent(e.target.checked)} 
        className="w-5 h-5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500" 
      />
      <span className="text-sm font-bold uppercase tracking-tight">Set as Recurrent Training</span>
    </label>
    
    {isRecurrent && (
      <div className="flex items-center gap-4 animate-in fade-in slide-in-from-left-2 transition-all">
        <div className="flex-1">
          <label className="text-[10px] font-black uppercase text-zinc-500 block mb-1">Repeat for (Weeks)</label>
          <input 
            type="number" 
            min="1" 
            max="52" 
            value={recurrenceWeeks} 
            onChange={(e) => setRecurrenceWeeks(Number(e.target.value))} 
            className={`w-full p-2.5 rounded-lg border font-bold text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
          />
        </div>
        <div className="flex-1 text-xs text-zinc-500 italic pt-4">
          This will schedule identical sessions every 7 days from the start date.
        </div>
      </div>
    )}
  </div>

  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddClass(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Class</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddGame && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Schedule Game</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddGame(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddGame} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Team</label>
      <select name="teamId" defaultValue={editingItem?.teamId || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Team</option>
        {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Opponent Team</label>
      <input name="opponentTeam" defaultValue={editingItem?.opponentTeam} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Location / Court</label>
      <input name="location" defaultValue={editingItem?.location} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input type="date" name="date" defaultValue={editingItem?.date} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Time</label>
      <input type="time" name="time" defaultValue={editingItem?.time} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Game Type</label>
      <select name="gameType" value={gameType} onChange={e => setGameType(e.target.value)} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Type</option>
        {academyMetadata?.gameTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
    {gameType.toLowerCase() === 'tournament' && (
      <div className="space-y-2 md:col-span-2 lg:col-span-2">
        <label className="text-sm font-medium">Tournament Name</label>
        <input name="tournamentName" defaultValue={editingItem?.tournamentName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
    )}
    {gameType.toLowerCase() === 'league' && (
      <div className="space-y-2 md:col-span-2 lg:col-span-2">
        <label className="text-sm font-medium">League Name</label>
        <input name="leagueName" defaultValue={editingItem?.leagueName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
      </div>
    )}
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddGame(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Game</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddExpense && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-xl p-6 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'}`}>
            <h2 className="text-2xl font-bold mb-6">{editingItem ? 'Edit' : 'Record'} Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <input name="title" defaultValue={editingItem?.title} placeholder="Expense Title (e.g. Rent, Electricity)" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Category</label>
                  <select name="category" defaultValue={editingItem?.category} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    {academyMetadata.expenseCategories?.map((cat: string) => (
                      <option key={cat} value={cat}>{cat.replace('_', ' ').charAt(0).toUpperCase() + cat.replace('_', ' ').slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Branch</label>
                  <select name="branchId" defaultValue={editingItem?.branchId} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">Select Branch</option>
                    {activeBranches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Relates to Team (Optional)</label>
                  <select name="teamId" defaultValue={editingItem?.teamId} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">N/A</option>
                    {activeTeams.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Relates to Coach (Optional)</label>
                  <select name="coachId" defaultValue={editingItem?.coachId} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">N/A</option>
                    {activeCoaches.map(c => (
                      <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Pay out to Supplier (Optional)</label>
                  <select name="supplierId" defaultValue={editingItem?.supplierId} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                    <option value="">N/A</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.firstName} {s.lastName} {(s as any).companyName ? `(${(s as any).companyName})` : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Amount ($)</label>
                  <input name="amount" defaultValue={editingItem?.amount} type="number" step="0.01" placeholder="0.00" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 opacity-50 uppercase">Date</label>
                  <input name="date" defaultValue={editingItem?.date || new Date().toISOString().split('T')[0]} type="date" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                </div>
              </div>
              <textarea name="description" defaultValue={editingItem?.description} placeholder="Notes or description..." rows={3} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} resize-none`} />
              <div className="flex gap-4 pt-2">
                <button type="button" onClick={() => { setEditingItem(null); setShowAddExpense(false); }} className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
                <button type="submit" className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold`}>{editingItem ? 'Update' : 'Confirm'} Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddPayment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Record Payment</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddPayment(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddPayment} className="space-y-6">
                {!editingItem && (
                  <div className="space-y-2 relative" style={{ zIndex: 60 }}>
                    <label className="text-sm font-medium">Select Player</label>
                    <input 
                      type="text" 
                      placeholder="Search player name..." 
                      value={paymentPlayerSearch}
                      onChange={(e) => {
                        setPaymentPlayerSearch(e.target.value);
                        setPaymentPlayerId('');
                      }}
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    />
                    {paymentPlayerSearch && !paymentPlayerId && (
                      <div className={`absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-xl border shadow-xl z-50 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                        {activePlayers.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(paymentPlayerSearch.toLowerCase())).slice(0, 5).map(p => (
                          <div 
                            key={p.id}
                            onClick={() => {
                              setPaymentPlayerId(p.id);
                              setPaymentPlayerSearch(`${p.firstName} ${p.lastName}`);
                            }}
                            className={`p-3 cursor-pointer transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-50'}`}
                          >
                            <div className="font-medium">{p.firstName} {p.lastName}</div>
                            <div className="text-xs text-zinc-500">{p.primaryPhone}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">Payment Type</label>
      <select name="type" defaultValue={editingItem?.type || ""} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        <option value="" disabled>Select Type</option>
        {academyMetadata?.paymentTypes?.map((t: string) => <option key={t} value={t}>{t.replace('-', ' ').toUpperCase()}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Amount ({userData?.currency || 'USD'})</label>
      <input name="amount" type="number" step="0.01" defaultValue={editingItem?.amount || (paymentPlayerId ? players.find(p => p.id === paymentPlayerId)?.monthlyFeeAmount : '')} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date</label>
      <input name="date" type="date" defaultValue={editingItem?.date || new Date().toISOString().split("T")[0]} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Status</label>
      <select name="status" defaultValue={editingItem?.status || "paid"} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
        {academyMetadata?.orderStatuses?.map((s: string) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
      </select>
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Months to Pay</label>
      <input name="monthsToPay" type="number" defaultValue="1" min="1" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Sessions Included</label>
      <input name="sessionsIncluded" type="number" defaultValue={editingItem?.sessionsIncluded || ""} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setPaymentPlayerId(''); setPaymentPlayerSearch(''); setShowAddPayment(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Payment</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddSupplier && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Supplier</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddSupplier(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddSupplier} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input name="firstName" defaultValue={editingItem?.firstName} placeholder="First Name" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                  <input name="lastName" defaultValue={editingItem?.lastName} placeholder="Last Name" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input name="phone" defaultValue={editingItem?.phone} placeholder="Phone" required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                  <select 
                    name="type" 
                    defaultValue={editingItem?.type} 
                    required 
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                  >
                    <option value="" disabled>Supplier Type</option>
                    {academyMetadata?.supplierTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <input name="address" defaultValue={editingItem?.address} placeholder="Address" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
                
                <div className="space-y-2">
                  <label className="text-sm font-bold flex items-center justify-between">
                    Item Types Provided
                    <p className="text-[10px] text-zinc-500 normal-case font-normal">Add types like Jerseys, Balls, etc.</p>
                  </label>
                  <div className="flex gap-2">
                    <select 
                      id="newItemType"
                      className={`flex-1 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="" disabled selected>Select from Merch Types</option>
                      {academyMetadata?.merchTypes?.map((t: string) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <button 
                      type="button"
                      onClick={() => {
                        const val = (document.getElementById('newItemType') as HTMLSelectElement).value;
                        if(val && !supplierItems.includes(val)) {
                          setSupplierItems([...supplierItems, val]);
                        }
                      }}
                      className="p-3 bg-zinc-800 text-white rounded-xl"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {supplierItems.map(item => (
                      <div key={item} className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 text-blue-500 rounded-lg text-sm font-bold">
                        {item}
                        <button type="button" onClick={() => setSupplierItems(supplierItems.filter(i => i !== item))}><X size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>

                <button type="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl">Save Supplier</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddMerch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">Add Merchandise Products</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddMerch(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="mb-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-widest text-zinc-500">Main Supplier</label>
                  <select 
                    value={merchSupplierId}
                    onChange={(e) => setMerchSupplierId(e.target.value)}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                  >
                    <option value="">Select Supplier...</option>
                    {activeSuppliers.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                  </select>
                </div>
              </div>

              <form onSubmit={handleAddMerch} className="space-y-6">
                 <div className="flex justify-between items-center">
                   <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500">Product List</h3>
                   <button 
                     type="button" 
                     onClick={() => setMerchItems([...merchItems, {name: '', type: 'kit', wholesalePrice: 0, price: 0}])}
                     className="text-xs font-bold text-orange-500 flex items-center gap-1"
                   >
                     <Plus size={14} /> Add Product
                   </button>
                 </div>

                 {merchItems.map((item, index) => (
                    <div key={index} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700' : 'bg-zinc-50 border-zinc-200'} space-y-4 relative`}>
                       {merchItems.length > 1 && (
                         <button 
                           type="button" 
                           onClick={() => setMerchItems(merchItems.filter((_, i) => i !== index))}
                           className="absolute top-2 right-2 p-1 text-zinc-400 hover:text-red-500"
                         >
                           <Trash2 size={16} />
                         </button>
                       )}
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Product Name</label>
                            <input 
                              placeholder="e.g. Home Jersey 2024" 
                              value={item.name} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].name = e.target.value;
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Category / Type</label>
                            <select 
                              value={item.type} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].type = e.target.value;
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            >
                               {academyMetadata?.merchTypes?.map((t: string) => (
                                 <option key={t} value={t}>{t}</option>
                               ))}
                            </select>
                          </div>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Wholesale Cost</label>
                            <input 
                              type="number"
                              value={item.wholesalePrice} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].wholesalePrice = Number(e.target.value);
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Selling Price</label>
                            <input 
                              type="number"
                              value={item.price} 
                              onChange={e => {
                                const newItems = [...merchItems];
                                newItems[index].price = Number(e.target.value);
                                setMerchItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                       </div>
                    </div>
                 ))}
                 <button type="submit" disabled={!merchSupplierId} className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all">Save Products</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddPurchase && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Record'} Purchase</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddPurchase(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddPurchase} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Supplier</label>
                    <select 
                      name="supplierId" 
                      value={purchaseSupplierId} 
                      onChange={(e) => setPurchaseSupplierId(e.target.value)}
                      required 
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="">Select Supplier...</option>
                    {activeSuppliers.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Merchandise Item</label>
                    <select 
                      name="merchandiseId" 
                      value={purchaseMerchId}
                      onChange={(e) => setPurchaseMerchId(e.target.value)}
                      required 
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    >
                      <option value="">Select Item...</option>
                      {merchandise.filter(m => (purchaseSupplierId ? m.supplierId === purchaseSupplierId : true)).map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date</label>
                    <input 
                      name="purchaseDate" 
                      type="date" 
                      defaultValue={new Date().toISOString().split('T')[0]} 
                      required 
                      className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500">Purchase Items</h3>
                    <button type="button" onClick={() => setPurchaseItems([...purchaseItems, { size: '', color: '', quantity: 1, cost: 0 }])} className="text-xs font-bold text-orange-500 flex items-center gap-1"><Plus size={14} /> Add Line</button>
                  </div>
                  
                  <div className="space-y-3">
                    {purchaseItems.map((item, index) => (
                      <div key={index} className="flex gap-3">
                        <input 
                          placeholder="Size (e.g., S, M, L)" 
                          value={item.size} 
                          required
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].size = e.target.value;
                            setPurchaseItems(newItems);
                          }}
                          className={`flex-1 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        <input 
                          placeholder="Color (Optional)" 
                          value={item.color} 
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].color = e.target.value;
                            setPurchaseItems(newItems);
                          }}
                          className={`flex-1 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        <input 
                          type="number" 
                          placeholder="Qty" 
                          required
                          value={item.quantity} 
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].quantity = Number(e.target.value);
                            setPurchaseItems(newItems);
                          }}
                          className={`w-24 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        <input 
                          type="number" 
                          step="0.01"
                          placeholder="Cost per item" 
                          required
                          value={item.cost} 
                          onChange={(e) => {
                            const newItems = [...purchaseItems];
                            newItems[index].cost = Number(e.target.value);
                            setPurchaseItems(newItems);
                          }}
                          className={`w-32 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                        />
                        {purchaseItems.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => {
                              const newItems = [...purchaseItems];
                              newItems.splice(index, 1);
                              setPurchaseItems(newItems);
                            }}
                            className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                          >
                            <Trash2 size={20} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 mt-4 pt-4 border-t dark:border-zinc-800">
                  <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border dark:border-zinc-800">
                    <div className="flex flex-col">
                      <label className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-1">Amount Paid to Supplier</label>
                      <input 
                        type="number" 
                        step="0.01"
                        value={purchaseAmountPaid} 
                        onChange={(e) => setPurchaseAmountPaid(Number(e.target.value))}
                        className={`w-40 p-3 text-lg font-black rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Total Po Cost</p>
                      <p className="text-2xl font-black text-emerald-500">
                        {userData?.currency || '$'} {purchaseItems.reduce((sum, item) => sum + (item.quantity * item.cost), 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
                  <button type="button" onClick={() => { setEditingItem(null); setShowAddPurchase(false); setPurchaseItems([{ size: '', color: '', quantity: 1, cost: 0 }]); setPurchaseSupplierId(''); setPurchaseMerchId(''); setPurchaseAmountPaid(0); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
                  <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Purchase</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showAddOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Record'} Player Order</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddOrder(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddOrder} className="space-y-6">
                {/* Player Search Section */}
                <div className="space-y-2">
                  <label className="text-sm font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Player Search</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search size={18} className="text-zinc-400" />
                    </div>
                    <input 
                      type="text"
                      placeholder="Search player name..."
                      value={orderPlayerSearch}
                      onChange={(e) => setOrderPlayerSearch(e.target.value)}
                      className={`w-full pl-10 p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                    />
                    {orderPlayerSearch && !orderPlayerId && (
                      <div className={`absolute z-10 w-full mt-1 border rounded-xl shadow-xl overflow-hidden ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                        {activePlayers.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(orderPlayerSearch.toLowerCase())).slice(0, 5).map(p => (
                          <div 
                            key={p.id}
                            onClick={() => {
                              setOrderPlayerId(p.id);
                              setOrderPlayerSearch(`${p.firstName} ${p.lastName}`);
                            }}
                            className={`p-3 cursor-pointer hover:bg-blue-500 hover:text-white transition-colors flex justify-between items-center`}
                          >
                            <span className="font-bold">{p.firstName} {p.lastName}</span>
                            <span className="text-[10px] uppercase font-black opacity-60">{p.ageCategory}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Order Items</h3>
                    <button 
                      type="button" 
                      onClick={() => setOrderItems([...orderItems, { merchandiseId: '', size: '', color: '', quantity: 1, cost: 0, isPrinting: false, printingCost: 0, printingDetails: '' }])}
                      className="text-xs font-bold text-orange-500 flex items-center gap-1"
                    >
                      <Plus size={14} /> Add Product
                    </button>
                  </div>

                  {orderItems.map((item, index) => {
                    const merch = merchandise.find(m => m.id === item.merchandiseId);
                    const sizes = merch?.inventory ? Object.keys(merch.inventory) : [];
                    const colors = (merch?.inventory && item.size) ? Object.keys(merch.inventory[item.size] || {}) : [];
                    
                    return (
                      <div key={index} className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-800/30 border-zinc-700/50' : 'bg-zinc-50 border-zinc-200'} space-y-4 relative`}>
                        {orderItems.length > 1 && (
                          <button 
                            type="button" 
                            onClick={() => setOrderItems(orderItems.filter((_, i) => i !== index))}
                            className="absolute top-4 right-4 text-zinc-400 hover:text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Product</label>
                            <select 
                              value={item.merchandiseId}
                              onChange={(e) => {
                                const newId = e.target.value;
                                const m = merchandise.find(i => i.id === newId);
                                const newItems = [...orderItems];
                                newItems[index] = { ...newItems[index], merchandiseId: newId, cost: m?.price || 0, size: '', color: '' };
                                setOrderItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            >
                              <option value="">Select Item...</option>
                              {merchandise.map(m => <option key={m.id} value={m.id}>{m.name} - {m.price} {userData?.currency}</option>)}
                            </select>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold uppercase text-zinc-500">Size</label>
                              <select 
                                value={item.size}
                                onChange={(e) => {
                                  const newItems = [...orderItems];
                                  newItems[index].size = e.target.value;
                                  newItems[index].color = ''; // reset color when size changes
                                  setOrderItems(newItems);
                                }}
                                className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                              >
                                <option value="">Size...</option>
                                {sizes.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold uppercase text-zinc-500">Color</label>
                              <select 
                                value={item.color}
                                onChange={(e) => {
                                  const newItems = [...orderItems];
                                  newItems[index].color = e.target.value;
                                  setOrderItems(newItems);
                                }}
                                className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                              >
                                <option value="">Color...</option>
                                {colors.map(c => <option key={c} value={c}>{c}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Quantity</label>
                            <input 
                              type="number"
                              value={item.quantity}
                              min="1"
                              onChange={(e) => {
                                const newItems = [...orderItems];
                                newItems[index].quantity = Math.max(1, Number(e.target.value));
                                setOrderItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Unit Price</label>
                            <input 
                              type="number"
                              value={item.cost}
                              onChange={(e) => {
                                const newItems = [...orderItems];
                                newItems[index].cost = Number(e.target.value);
                                setOrderItems(newItems);
                              }}
                              className={`w-full p-2.5 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase text-zinc-500">Total</label>
                            <div className={`w-full p-2.5 rounded-lg border text-sm font-bold flex items-center ${isDarkMode ? 'bg-zinc-800/50 border-zinc-700 text-white' : 'bg-zinc-100 border-zinc-200'}`}>
                              {(item.cost * item.quantity + (item.isPrinting ? item.printingCost : 0)).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-500/10">
                          <label className="flex items-center gap-2 cursor-pointer mb-2">
                            <input 
                              type="checkbox"
                              checked={item.isPrinting}
                              onChange={(e) => {
                                const newItems = [...orderItems];
                                newItems[index].isPrinting = e.target.checked;
                                setOrderItems(newItems);
                              }}
                              className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-600">Enable Printing</span>
                          </label>

                          {item.isPrinting && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 animate-in fade-in duration-200">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase text-zinc-400">Jersey Number</label>
                                <div className="flex flex-col gap-1">
                                  <input 
                                    placeholder="#"
                                    value={item.jerseyNumber}
                                    onChange={(e) => {
                                      const newItems = [...orderItems];
                                      newItems[index].jerseyNumber = e.target.value;
                                      setOrderItems(newItems);
                                    }}
                                    className={`w-full p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                                  />
                                  {orderPlayerId && (
                                    <div className="text-[8px] text-zinc-500 leading-tight">
                                      {(() => {
                                        const player = allPlayers.find(p => p.id === orderPlayerId);
                                        const teamPlayers = allPlayers.filter(p => player && p.teamId === player.teamId && p.id !== player.id);
                                        const takenNumbers = teamPlayers.map(p => (p as any).jerseyNumber).filter(Boolean);
                                        return takenNumbers.length > 0 ? `Taken in team: ${[...new Set(takenNumbers)].join(', ')}` : 'No numbers taken in team';
                                      })()}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase text-zinc-400">Printing Cost</label>
                                <input 
                                  type="number"
                                  value={item.printingCost}
                                  onChange={(e) => {
                                    const newItems = [...orderItems];
                                    newItems[index].printingCost = Number(e.target.value);
                                    setOrderItems(newItems);
                                  }}
                                  className={`w-full p-2 rounded-lg border text-sm ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase text-zinc-400">Printing Details</label>
                                <textarea 
                                  placeholder="Name, Family name, etc..."
                                  value={item.printingDetails}
                                  onChange={(e) => {
                                    const newItems = [...orderItems];
                                    newItems[index].printingDetails = e.target.value;
                                    setOrderItems(newItems);
                                  }}
                                  className={`w-full p-2 rounded-lg border text-sm font-medium ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} h-9 resize-none`}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-6 border-t border-zinc-500/20">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-sm font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Order Total</span>
                    <span className="text-2xl font-black text-orange-500">
                      {orderItems.reduce((acc, item) => acc + (item.cost * item.quantity + (item.isPrinting ? item.printingCost : 0)), 0).toFixed(2)} {userData?.currency}
                    </span>
                  </div>
                  <button 
                    type="submit" 
                    disabled={!orderPlayerId || isFormSaving} 
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    {isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                    Record Order
                  </button>
                </div>
              </form> 
            </div>
          </div>
        </div>
      )}

      {showAddStaff && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-4xl rounded-xl flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100' : 'bg-white border border-zinc-200 text-zinc-900' } overflow-hidden shadow-xl`}>
            <div className={`p-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-2xl font-bold mb-2">{editingItem ? 'Edit' : 'Add'} Staff</h2>
              <button type="button" onClick={() => { setEditingItem(null); setShowAddStaff(false); }} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}>
                <ArrowLeft size={16} /> Back
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form onSubmit={handleAddStaff} className="space-y-6">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="space-y-2">
      <label className="text-sm font-medium">First Name</label>
      <input name="firstName" defaultValue={editingItem?.firstName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Last Name</label>
      <input name="lastName" defaultValue={editingItem?.lastName} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Date of Birth</label>
      <input type="date" name="dob" defaultValue={editingItem?.dob} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Phone</label>
      <input name="phone" defaultValue={editingItem?.phone} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2">
      <label className="text-sm font-medium">Email</label>
      <input type="email" name="email" defaultValue={editingItem?.email} required className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
    </div>
    <div className="space-y-2 lg:col-span-3">
      <label className="text-sm font-medium">Roles</label>
      <div className="flex flex-wrap gap-2">
        {academyMetadata?.staffRoles?.map((r: string) => (
          <label key={r} className="flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
            <input type="checkbox" name="roles" value={r} defaultChecked={editingItem?.roles?.includes(r) || editingItem?.role === r} className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
            <span>{r}</span>
          </label>
        ))}
      </div>
    </div>
    <div className="space-y-2 lg:col-span-3">
      <label className="text-sm font-medium">Branch Assignments (Leave empty for all branches)</label>
      <div className="flex flex-wrap gap-2">
        {activeBranches.map(b => (
          <label key={b.id} className="flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
            <input type="checkbox" name="branchIds" value={b.id} defaultChecked={editingItem?.branchIds?.includes(b.id) || editingItem?.branchId === b.id} className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
            <span>{b.name}</span>
          </label>
        ))}
      </div>
    </div>
  </div>
  <div className="flex justify-end gap-3 pt-6 border-t dark:border-zinc-800">
    <button type="button" onClick={() => { setEditingItem(null); setShowAddStaff(false); }} className={`px-6 py-3 rounded-xl font-medium ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
    <button type="submit" disabled={isFormSaving} className="px-6 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">{isFormSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Save Staff</button>
  </div>
</form>
            </div>
          </div>
        </div>
      )}

      {showAddMeeting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md rounded-xl p-6 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'}`}>
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Online Meeting' : 'Schedule Online Meeting'}</h2>
            <form onSubmit={handleAddMeeting} className="space-y-4">
              <input 
                name="title" 
                placeholder="Meeting Title" 
                required 
                defaultValue={editingItem?.title}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  name="date" 
                  type="date" 
                  required 
                  defaultValue={editingItem?.date}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
                <input 
                  name="time" 
                  type="time" 
                  required 
                  defaultValue={editingItem?.time}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
              </div>
              <input 
                name="link" 
                type="url" 
                placeholder="Google Meet / Zoom Link" 
                required 
                defaultValue={editingItem?.link}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              
              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => { setShowAddMeeting(false); setEditingItem(null); }} 
                  className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold`}
                >
                  {editingItem ? 'Save Changes' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddSeminar && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md rounded-xl p-6 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-zinc-900'}`}>
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Seminar' : 'Schedule Seminar'}</h2>
            <form onSubmit={handleAddSeminar} className="space-y-4">
              <input 
                name="title" 
                placeholder="Seminar Title" 
                required 
                defaultValue={editingItem?.title}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              <textarea 
                name="description" 
                placeholder="Seminar Description" 
                required 
                defaultValue={editingItem?.description}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} h-24`} 
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  name="date" 
                  type="date" 
                  required 
                  defaultValue={editingItem?.date}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
                <input 
                  name="time" 
                  type="time" 
                  required 
                  defaultValue={editingItem?.time}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
              </div>
              <input 
                name="location" 
                placeholder="Location" 
                required 
                defaultValue={editingItem?.location}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
              />
              
              <div className="space-y-2">
                <label className="block text-sm font-medium opacity-70">Add Coaches</label>
                <input 
                  type="text" 
                  placeholder="Search coaches..." 
                  value={seminarCoachSearch}
                  onChange={e => setSeminarCoachSearch(e.target.value)}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} 
                />
                {seminarCoachSearch && (
                  <div className={`max-h-40 overflow-y-auto rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'}`}>
                    {activeCoaches.filter(c => 
                      !selectedSeminarCoachIds.includes(c.id) && 
                      (`${c.firstName} ${c.lastName}`.toLowerCase().includes(seminarCoachSearch.toLowerCase()))
                    ).map(c => (
                      <div key={c.id} className="flex justify-between items-center p-2 hover:bg-zinc-500/10 cursor-pointer" onClick={() => {
                        setSelectedSeminarCoachIds([...selectedSeminarCoachIds, c.id]);
                        setSeminarCoachSearch('');
                      }}>
                        <span>{c.firstName} {c.lastName}</span>
                        <Plus size={16} />
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedSeminarCoachIds.map(id => {
                    const c = activeCoaches.find(coach => coach.id === id);
                    if (!c) return null;
                    return (
                      <div key={id} className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
                        {c.firstName} {c.lastName}
                        <button type="button" onClick={() => setSelectedSeminarCoachIds(selectedSeminarCoachIds.filter(pid => pid !== id))}><X size={12} /></button>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => { setShowAddSeminar(false); setEditingItem(null); setSelectedSeminarCoachIds([]); setSeminarCoachSearch(''); }} 
                  className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold`}
                >
                  {editingItem ? 'Save Changes' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddWhatsAppGroup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`w-full max-w-lg rounded-3xl p-6 ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white shadow-2xl overflow-hidden'}`}>
            <h2 className="text-2xl font-black mb-1">{editingItem ? 'Edit' : 'New'} WhatsApp Group</h2>
            <p className="text-xs text-zinc-500 uppercase font-black mb-6 tracking-widest">Broadcasting Management</p>
            <form onSubmit={handleAddWhatsAppGroup} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Group Name</label>
                <input name="name" defaultValue={editingItem?.name} placeholder="e.g. U14 WhatsApp Group" required className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Invite Link</label>
                <input name="link" defaultValue={editingItem?.link} placeholder="https://chat.whatsapp.com/..." required className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Description (Internal)</label>
                <input name="description" defaultValue={editingItem?.description} placeholder="Group purpose..." className={`w-full p-4 rounded-xl border font-bold ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Link to Branches</label>
                  <div className={`p-4 rounded-xl border max-h-32 overflow-y-auto ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                    {activeBranches.map(b => (
                      <label key={b.id} className="flex items-center gap-2 py-1 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={teamBranchIds?.includes(b.id)} 
                          onChange={e => setTeamBranchIds(prev => e.target.checked ? [...(prev || []), b.id] : (prev || []).filter(id => id !== b.id))}
                          className="rounded border-zinc-300 bg-zinc-900 text-orange-500 focus:ring-orange-500"
                        />
                        <span className="text-xs font-bold">{b.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-zinc-500 ml-1">Link to Teams</label>
                  <div className={`p-4 rounded-xl border max-h-32 overflow-y-auto ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                    {activeTeams.map(t => (
                      <label key={t.id} className="flex items-center gap-2 py-1 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={teamPlayerIds?.includes(t.id)} 
                          onChange={e => setTeamPlayerIds(prev => e.target.checked ? [...(prev || []), t.id] : (prev || []).filter(id => id !== t.id))}
                          className="rounded border-zinc-300 bg-zinc-900 text-blue-500 focus:ring-blue-500"
                        />
                        <span className="text-xs font-bold">{t.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                <button type="button" onClick={() => { setShowAddWhatsAppGroup(false); setEditingItem(null); setTeamBranchIds([]); setTeamPlayerIds([]); }} className={`flex-1 p-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500'}`}>Cancel</button>
                <button type="submit" className={`flex-1 p-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all text-white ${colorMap[activeButtonColor]}`}>Save Group</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {broadcastTarget && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-lg flex items-center justify-center z-[100] p-4">
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className={`w-full max-w-md rounded-[40px] p-6 ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white shadow-2xl'}`}>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-2xl font-black tracking-tight">WhatsApp Broadcast</h3>
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Notification Preview</p>
                </div>
                <button onClick={() => setBroadcastTarget(null)} className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-red-500 transition-colors"><X size={20} /></button>
              </div>

              <div className="space-y-6">
                <div className={`p-6 rounded-3xl border-2 border-dashed ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
                   <p className="text-xs text-zinc-400 font-bold uppercase mb-4 tracking-tighter">Message Content</p>
                   <div className="space-y-2">
                     <p className="font-black text-lg text-green-500">{broadcastTarget.title}</p>
                     <p className="text-sm dark:text-zinc-300 font-medium whitespace-pre-wrap">{broadcastTarget.details}</p>
                     {broadcastTarget.link && <p className="text-xs text-blue-500 font-black italic break-all mt-3">🔗 {broadcastTarget.link}</p>}
                   </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest ml-1 mb-2">Filters</p>
                  <div className="flex items-center justify-between px-1 mb-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        onChange={(e) => setBroadcastShowAll(e.target.checked)}
                        checked={broadcastShowAll}
                        className="rounded border-zinc-800 bg-zinc-900"
                      />
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Show all groups</span>
                    </label>
                    <button 
                      onClick={() => {
                        const filtered = allWhatsAppGroups.filter(g => {
                          if (broadcastShowAll) return true;
                          if (broadcastTarget.branchIds?.length || broadcastTarget.teamIds?.length) {
                             const matchBranch = (g.linkedBranches || []).some(id => broadcastTarget.branchIds?.includes(id));
                             const matchTeam = (g.linkedTeams || []).some(id => broadcastTarget.teamIds?.length && (broadcastTarget.teamIds || []).includes(id));
                             return matchBranch || matchTeam;
                          }
                          return true;
                        });
                        setSelectedBroadcastGroups(filtered.map(g => g.id));
                      }}
                      className="text-[10px] font-black uppercase text-blue-500 hover:underline"
                    >
                      Select All
                    </button>
                  </div>

                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest ml-1">Select Active Channels</p>
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-2 mt-2">
                    {allWhatsAppGroups
                      .filter(g => {
                        if (broadcastShowAll) return true;
                        // If broadcast has specific targets, match them
                        if (broadcastTarget.branchIds?.length || broadcastTarget.teamIds?.length) {
                           const matchBranch = (g.linkedBranches || []).some(id => broadcastTarget.branchIds?.includes(id));
                           const matchTeam = (g.linkedTeams || []).some(id => broadcastTarget.teamIds?.length && (broadcastTarget.teamIds || []).includes(id));
                           // Note: teamIds might be a single string or array depend on where it comes from
                           // In our handlers we pass arrays.
                           return matchBranch || matchTeam;
                        }
                        return true; 
                      })
                      .map(group => (
                        <div 
                          key={group.id}
                          className={`w-full p-3 rounded-xl flex items-center justify-between transition-all group border ${selectedBroadcastGroups.includes(group.id) ? 'border-green-500/50 bg-green-500/5' : isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}
                        >
                          <div className="flex items-center gap-3">
                            <input 
                              type="checkbox" 
                              checked={selectedBroadcastGroups.includes(group.id)}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedBroadcastGroups([...selectedBroadcastGroups, group.id]);
                                else setSelectedBroadcastGroups(selectedBroadcastGroups.filter(id => id !== group.id));
                              }}
                              className="rounded border-zinc-800 bg-zinc-900 text-green-500"
                            />
                            <div className="flex flex-col">
                              <span className="font-bold text-sm tracking-tight">{group.name}</span>
                              {group.description && <span className="text-[10px] opacity-50 truncate max-w-[150px]">{group.description}</span>}
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              const message = `${broadcastTarget.title}\n\n${broadcastTarget.details}${broadcastTarget.link ? `\n\nLink: ${broadcastTarget.link}` : ''}`;
                              navigator.clipboard.writeText(message);
                              
                              let waLink = group.link;
                              if (!waLink) {
                                waLink = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
                                toast.success('Select the target group(s) in WhatsApp to share the pre-filled message!');
                              } else if (waLink.includes('chat.whatsapp.com')) {
                                // For group invite links, directly open the group chat. WhatsApp cannot pre-fill text for groups.
                                toast.success('Copied to clipboard! Paste the message inside the group chat.');
                                if (!waLink.startsWith('http')) waLink = 'https://' + waLink;
                              } else {
                                toast.success('Copied to clipboard! Paste it inside the chat.');
                                if (!waLink.includes('text=')) {
                                  waLink = `${waLink}${waLink.includes('?') ? '&' : '?'}text=${encodeURIComponent(message)}`;
                                }
                              }
                              window.open(waLink, '_blank');
                            }}
                            className="p-2 rounded-xl hover:bg-green-500/10 text-zinc-500 hover:text-green-500"
                          >
                            <ExternalLink size={16} />
                          </button>
                        </div>
                      ))}
                      {allWhatsAppGroups.length === 0 && (
                        <div className="text-center py-6">
                           <p className="text-sm text-zinc-500 italic">No groups found for these targets.</p>
                        </div>
                      )}
                  </div>

                  {selectedBroadcastGroups.length > 0 && (
                    <button 
                      onClick={() => {
                        const message = `${broadcastTarget.title}\n\n${broadcastTarget.details}${broadcastTarget.link ? `\n\nLink: ${broadcastTarget.link}` : ''}`;
                        navigator.clipboard.writeText(message);
                        
                        if (selectedBroadcastGroups.length === 1) {
                          const group = allWhatsAppGroups.find(g => g.id === selectedBroadcastGroups[0]);
                          if (group?.link) {
                            toast.success(`Message copied! (WhatsApp blocks auto-filling for groups). Please Ctrl+V/Paste it in the chat.`, { duration: 6000 });
                            window.open(group.link, '_blank');
                            return;
                          }
                        }
                        
                        toast.success(`Select the groups in WhatsApp to forward this message to!`);
                        // Because opening multiple tabs gets blocked, and we can pre-fill the message
                        // using whatsapp's forward intent, we just open it once!
                        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
                      }}
                      className="w-full py-4 mt-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 active:scale-95 transition-all"
                    >
                      <Send size={16} /> Open WhatsApp to Broadcast
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      
      {showAddAlert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-white border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'} border p-6 rounded-3xl max-w-sm w-full shadow-2xl`}
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
                  <Bell size={24} />
                </div>
                <h2 className="text-xl font-bold tracking-tight">Send Push Alert</h2>
                <p className="text-sm text-zinc-500 mt-1">Broadcast an instant notification</p>
              </div>
              <button type="button" onClick={() => setShowAddAlert(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSendAlert} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Alert Type</label>
                <select value={alertForm.type} onChange={(e) => setAlertForm({...alertForm, type: e.target.value})} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`}>
                  <option value="info">General Info</option>
                  <option value="urgent">Urgent / Rained Out</option>
                  <option value="billing">Billing / Due</option>
                  <option value="system">System Notification</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Title</label>
                <input required value={alertForm.title} onChange={(e) => setAlertForm({...alertForm, title: e.target.value})} placeholder="E.g. Training Canceled" className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Message</label>
                <textarea required value={alertForm.message} onChange={(e) => setAlertForm({...alertForm, message: e.target.value})} placeholder="Provide details..." rows={3} className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all font-medium shadow-inner' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all font-medium'}`} />
              </div>
              
              <button type="submit" className="w-full py-3 px-4 rounded-xl text-white font-bold transition-all relative overflow-hidden group" style={{ backgroundColor: activeButtonColor }}>
                <span className="relative z-10 flex items-center justify-center gap-2">Broadcast Alert</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
</AnimatePresence>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-sm rounded-xl shadow-xl overflow-hidden ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}>
            <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-lg font-bold text-red-500">Confirm Delete</h2>
              <button onClick={() => { setShowDeleteConfirm(false); setDeleteTarget(null); }} className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}><X size={16} /></button>
            </div>
            <div className="p-6">
              <p className="text-sm opacity-80 mb-6">Are you sure you want to delete this item? This action cannot be undone.</p>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => { setShowDeleteConfirm(false); setDeleteTarget(null); }} className={`px-4 py-2 rounded-lg text-sm font-medium ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}>Cancel</button>
                <button type="button" onClick={executeDelete} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isUpgradeModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}>
            <div className={`p-6 border-b flex justify-between items-center ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
              <h2 className="text-xl font-black tracking-tight">Upgrade Your Plan</h2>
              <button onClick={() => setIsUpgradeModalOpen(false)} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-200'}`}><X size={20} /></button>
            </div>
            <div className="p-8 overflow-y-auto space-y-6">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 rotate-3"><Rocket size={32} /></div>
                <h3 className="text-2xl font-black mb-2">Ready to take the next step?</h3>
                <p className="text-zinc-500 text-sm max-w-sm mx-auto">Your trial allows you to experience the full scale of BAM. Upgrade to a paid plan today so you never miss a beat.</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className={`p-6 rounded-2xl border-2 transition-all cursor-pointer ${isDarkMode ? 'border-zinc-800 hover:border-zinc-700 bg-zinc-950' : 'border-zinc-200 hover:border-blue-500 bg-white'}`}>
                   <h4 className="font-bold text-lg mb-1">Pro Plan</h4>
                   <p className="text-sm text-zinc-500 mb-4">£249 / month</p>
                   <ul className="text-xs space-y-2 mb-6">
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Up to 500 Players</li>
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Advanced Reports</li>
                   </ul>
                   <button type="button" className="block text-center w-full py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700">Select Pro</button>
                 </div>
                 <div className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative ${isDarkMode ? 'border-zinc-800 border-zinc-700 bg-zinc-950' : 'border-zinc-200 hover:border-zinc-300 bg-zinc-50'}`}>
                   <h4 className="font-bold text-lg mb-1">Elite Plan</h4>
                   <p className="text-sm text-zinc-500 mb-4">£499 / month</p>
                   <ul className="text-xs space-y-2 mb-6">
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Unlimited Players</li>
                     <li className="flex gap-2 items-center"><Check size={14} className="text-emerald-500" /> Priority Support</li>
                   </ul>
                   <button type="button" className="block text-center w-full py-2 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-zinc-800">Contact Sales</button>
                 </div>
              </div>
            </div>
            <div className={`p-4 border-t text-center ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-100 bg-zinc-50'}`}>
               <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Secure checkout via Stripe</p>
            </div>
          </div>
        </div>
      )}

      {showDemoDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`w-full max-w-sm rounded-xl shadow-xl overflow-hidden ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-zinc-200'}`}>
            <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? 'border-zinc-800' : 'border-zinc-100'}`}>
              <h2 className="text-lg font-bold text-red-500">Remove Demo Data</h2>
              <button onClick={() => setShowDemoDeleteConfirm(false)} className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}><X size={16} /></button>
            </div>
            <div className="p-6">
              <p className="text-sm opacity-80 mb-6">Are you sure you want to remove all demo data? This will delete all records in your academy.</p>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowDemoDeleteConfirm(false)} className={`px-4 py-2 rounded-lg text-sm font-medium ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}>Cancel</button>
                <button type="button" onClick={() => { removeDemoData(); setShowDemoDeleteConfirm(false); }} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium">Remove All</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
