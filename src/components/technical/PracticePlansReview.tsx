import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where, orderBy, doc, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { useFirebase } from '../../contexts/FirebaseContext';
import { AcademyPracticePlan } from '../../types';
import { PracticePlanService } from '../../services/practicePlanService';
import { toast } from 'sonner';
import { Search, Filter, Calendar, ClipboardList, CheckCircle2, XCircle, AlertCircle, Eye, ArrowLeft, Clock, CornerDownLeft, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TacticalBoard } from '../TacticalBoard';

import { deleteDoc, updateDoc } from '../../utils/audit';

type Team = { id: string; name: string };
type Coach = { id: string; uid?: string; firstName: string; lastName: string };

import { handleFirestoreError, OperationType } from '../../utils/firestoreErrorHandler';

interface PracticePlansReviewProps {
  isDarkMode?: boolean;
}

export const PracticePlansReview: React.FC<PracticePlansReviewProps> = ({ isDarkMode = false }) => {
  const { userData, isAuthReady } = useFirebase();
  const [plans, setPlans] = useState<AcademyPracticePlan[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTeam, setFilterTeam] = useState<string>('all');
  const [filterCoach, setFilterCoach] = useState<string>('all');
  const [sport, setSport] = useState<'football' | 'basketball' | 'martial_arts'>('football');
  
  const [selectedPlan, setSelectedPlan] = useState<AcademyPracticePlan | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [technicalFiles, setTechnicalFiles] = useState<any[]>([]);

  useEffect(() => {
    console.log('PracticePlansReview useEffect triggered', { isAuthReady, userData });
    if (!isAuthReady) {
      console.log('PracticePlansReview: auth not ready, skipping');
      return;
    }
    if (!userData) {
      console.log('PracticePlansReview: userData not loaded, skipping');
      return;
    }
    
    console.log('PracticePlansReview: auth ready, initializing queries');
    const unsubTeams = onSnapshot(query(collection(db, 'academyTeams'), where('customerId', '==', userData?.customerId || 'none')), (snap) => {
      setTeams(snap.docs.map(d => ({ ...d.data(), id: d.id } as Team)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'academyTeams'));
    
    // We get coaches from academyCoaches
    const unsubCoaches = onSnapshot(query(collection(db, 'academyCoaches'), where('customerId', '==', userData?.customerId || 'none')), (snap) => {
      setCoaches(snap.docs.map(d => ({ ...d.data(), id: d.id } as Coach)).filter(c => !(c as any).isArchived));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'academyCoaches'));

    const unsubPlans = onSnapshot(query(collection(db, 'academyPracticePlans'), where('customerId', '==', userData?.customerId || 'none')), (snap) => {
      setPlans(snap.docs.map(d => ({ ...d.data(), id: d.id } as AcademyPracticePlan)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'academyPracticePlans'));

    const unsubTechFiles = onSnapshot(query(collection(db, 'technicalFiles'), where('uid', '==', userData?.uid)), (snap) => {
      setTechnicalFiles(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'technicalFiles'));

    // Fetch settings (try doc ID first then query)
    const settingsDocRef = doc(db, 'academySettings', userData.customerId);
    const unsubSettings = onSnapshot(settingsDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const settings = docSnap.data();
        if (settings.sport) setSport(settings.sport);
      } else {
        // Fallback to query
        const qSettings = query(collection(db, 'academySettings'), where('customerId', '==', userData.customerId));
        getDocs(qSettings).then(snap => {
          if (!snap.empty) {
            const settings = snap.docs[0].data();
            if (settings.sport) setSport(settings.sport);
          }
        }).catch(err => handleFirestoreError(err, OperationType.LIST, 'academySettings fallback'));
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academySettings'));

    return () => {
      unsubTeams();
      unsubCoaches();
      unsubPlans();
      unsubTechFiles();
      unsubSettings();
    };
  }, [isAuthReady, userData]);

  const handleOpenPlan = async (plan: AcademyPracticePlan) => {
    setSelectedPlan(plan);
    setReviewComment('');
    
    // Auto-transition to under_review if submitted
    if (plan.status === 'submitted' && userData) {
      try {
        await PracticePlanService.startReview(plan.id, plan.status);
      } catch (error) {
        console.error('Failed to change status to under_review', error);
      }
    }
  };

  const handleApprove = async () => {
    if (!selectedPlan || !userData) return;
    try {
      const { updateData, feedbackEntry } = await PracticePlanService.approvePlan(
        selectedPlan.id, 
        selectedPlan.status, 
        userData.uid, 
        reviewComment
      );
      
      const updatePayload: any = { 
        ...updateData,
        sections: selectedPlan.sections,
        notes: selectedPlan.notes || ''
      };
      
      if (feedbackEntry) {
        updatePayload.feedback = [...(selectedPlan.feedback || []), feedbackEntry];
      }
      
      await updateDoc(doc(db, 'academyPracticePlans', selectedPlan.id), updatePayload);
      
      // Notify coach
      await addDoc(collection(db, 'academyNotifications'), {
        customerId: userData.customerId,
        userId: selectedPlan.coachId, // The coach who submitted the plan
        title: 'Practice Plan Approved',
        message: `Your practice plan for ${getTeamName(selectedPlan.teamId)} has been approved.`,
        read: false,
        type: 'plan',
        date: new Date().toISOString(),
        uid: userData.uid
      });

      toast.success('Practice plan approved');
      setSelectedPlan(null);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleReturn = async () => {
    if (!selectedPlan || !userData) return;
    if (!reviewComment.trim()) {
      toast.error('Coach needs a comment explaining why it was returned.');
      return;
    }
    
    try {
      const { updateData, feedbackEntry } = await PracticePlanService.returnPlan(
        selectedPlan.id, 
        selectedPlan.status, 
        userData.uid, 
        reviewComment
      );
      
      const updatePayload: any = {
        ...updateData,
        sections: selectedPlan.sections,
        notes: selectedPlan.notes || '',
        feedback: [...(selectedPlan.feedback || []), feedbackEntry]
      };
      
      await updateDoc(doc(db, 'academyPracticePlans', selectedPlan.id), updatePayload);
      
      // Notify coach
      await addDoc(collection(db, 'academyNotifications'), {
        customerId: userData.customerId,
        userId: selectedPlan.coachId,
        title: 'Practice Plan Returned',
        message: `Your practice plan for ${getTeamName(selectedPlan.teamId)} has been returned for revisions.`,
        read: false,
        type: 'plan',
        date: new Date().toISOString(),
        uid: userData.uid
      });

      toast.success('Practice plan returned to coach');
      setSelectedPlan(null);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleReject = async () => {
    if (!selectedPlan || !userData) return;
    if (!reviewComment.trim()) {
      toast.error('A rejection reason is required.');
      return;
    }
    
    try {
      const { updateData, feedbackEntry } = await PracticePlanService.rejectPlan(
        selectedPlan.id, 
        selectedPlan.status, 
        userData.uid, 
        reviewComment
      );
      
      const updatePayload: any = {
        ...updateData,
        sections: selectedPlan.sections,
        notes: selectedPlan.notes || '',
        feedback: [...(selectedPlan.feedback || []), feedbackEntry]
      };
      
      await updateDoc(doc(db, 'academyPracticePlans', selectedPlan.id), updatePayload);
      
      // Notify coach
      await addDoc(collection(db, 'academyNotifications'), {
        customerId: userData.customerId,
        userId: selectedPlan.coachId,
        title: 'Practice Plan Rejected',
        message: `Your practice plan for ${getTeamName(selectedPlan.teamId)} has been rejected.`,
        read: false,
        type: 'plan',
        date: new Date().toISOString(),
        uid: userData.uid
      });

      toast.success('Practice plan rejected');
      setSelectedPlan(null);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const getTeamName = (id: string) => teams.find(t => t.id === id)?.name || 'Unknown Team';
  const getCoachName = (id: string) => {
    const c = coaches.find(c => c.id === id); // Sometimes id is uid
    if (c) return `${c.firstName} ${c.lastName}`;
    return 'Unknown Coach';
  };

  const filteredPlans = plans.filter(p => {
    if (p.status === 'draft') return false; // Tech staff shouldn't see drafts
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;
    if (filterTeam !== 'all' && p.teamId !== filterTeam) return false;
    if (filterCoach !== 'all' && p.coachId !== filterCoach) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (selectedPlan) {
    const coachName = getCoachName(selectedPlan.coachId);
    const teamName = getTeamName(selectedPlan.teamId);
    
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col max-h-[800px]">
        {/* Header */}
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950/50">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSelectedPlan(null)}
              className="p-2 bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 active:scale-95 transition-transform"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h2 className="text-xl font-black tracking-tight flex items-center gap-3">
                {selectedPlan.objective}
                <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase ring-1 ${
                    selectedPlan.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' :
                    selectedPlan.status === 'returned' ? 'bg-amber-500/10 text-amber-600 ring-amber-500/20' :
                    selectedPlan.status === 'rejected' ? 'bg-red-500/10 text-red-600 ring-red-500/20' :
                    selectedPlan.status === 'under_review' ? 'bg-orange-500/10 text-orange-600 ring-orange-500/20' :
                    selectedPlan.status === 'draft' ? 'bg-zinc-500/10 text-zinc-500 ring-zinc-500/20' :
                    'bg-blue-500/10 text-blue-600 ring-blue-500/20'
                  }`}>
                    {selectedPlan.status.replace('_', ' ')}
                  </span>
              </h2>
              <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mt-1">
                {coachName} • {teamName} • {selectedPlan.duration} mins
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Scheduled Date</p>
            <p className="font-bold flex items-center justify-end gap-1.5"><Calendar size={14} className="text-zinc-400" /> {new Date(selectedPlan.sessionDate).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-6">
          {/* Left Col: Content */}
          <div className="flex-1 space-y-6">
            <section>
               <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                 Practice Blocks
                 {(selectedPlan.status === 'under_review' || selectedPlan.status === 'submitted') && (
                   <span className="text-orange-500 normal-case tracking-normal font-bold flex items-center gap-1">
                     <AlertCircle size={12} /> You can edit these blocks directly
                   </span>
                 )}
               </h3>
               <div className="space-y-3">
                 {selectedPlan.sections.map((sec, i) => (
                   <div key={i} className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-800/50 relative overflow-hidden group">
                     <div className="absolute top-0 left-0 bottom-0 w-1 bg-blue-500" />
                     {selectedPlan.status === 'under_review' || selectedPlan.status === 'submitted' ? (
                       <input 
                         value={sec.title}
                         onChange={(e) => {
                           const updatedSections = [...selectedPlan.sections];
                           updatedSections[i].title = e.target.value;
                           setSelectedPlan({ ...selectedPlan, sections: updatedSections });
                         }}
                         className="font-bold text-sm bg-transparent border-b border-dashed border-zinc-300 dark:border-zinc-700 focus:border-blue-500 outline-none w-full pb-1 mb-2"
                         placeholder="Block Title"
                       />
                     ) : (
                       <h4 className="font-bold text-sm mb-2">{sec.title || `Block ${i + 1}`}</h4>
                     )}
                     
                     {selectedPlan.status === 'under_review' || selectedPlan.status === 'submitted' ? (
                       <textarea 
                         value={sec.content}
                         onChange={(e) => {
                           const updatedSections = [...selectedPlan.sections];
                           updatedSections[i].content = e.target.value;
                           setSelectedPlan({ ...selectedPlan, sections: updatedSections });
                         }}
                         className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium bg-transparent border border-dashed border-zinc-300 dark:border-zinc-700 focus:border-blue-500 outline-none w-full rounded-lg p-2 resize-none"
                         rows={3}
                         placeholder="Block Content"
                       />
                     ) : (
                       <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium whitespace-pre-wrap">{sec.content}</p>
                     )}
                     
                     {(sec.drawings?.length > 0 || selectedPlan.status === 'under_review' || selectedPlan.status === 'submitted') && (
                       <div className="pt-3 mt-3 border-t border-zinc-200 dark:border-zinc-800">
                         <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block mb-2">Tactical Board</label>
                         <TacticalBoard sport={sport} isDarkMode={isDarkMode} 
                           initialLines={sec.drawings || []}
                           readOnly={selectedPlan.status !== 'under_review' && selectedPlan.status !== 'submitted'}
                           onChange={(lines) => {
                             const updatedSections = [...selectedPlan.sections];
                             updatedSections[i].drawings = lines;
                             setSelectedPlan({ ...selectedPlan, sections: updatedSections });
                           }}
                         />
                       </div>
                     )}
                   </div>
                 ))}
               </div>
            </section>

            <section>
              <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-2">Extra Notes</h3>
              {(selectedPlan.status === 'under_review' || selectedPlan.status === 'submitted') ? (
                <textarea 
                  value={selectedPlan.notes || ''}
                  onChange={(e) => setSelectedPlan({ ...selectedPlan, notes: e.target.value })}
                  className="w-full p-4 bg-orange-50 dark:bg-orange-500/5 text-orange-800 dark:text-orange-200 rounded-2xl text-sm font-medium border border-dashed border-orange-200 dark:border-orange-500/20 focus:border-orange-400 outline-none resize-none"
                  rows={3}
                  placeholder="Extra notes..."
                />
              ) : (
                selectedPlan.notes && (
                  <div className="p-4 bg-orange-50 dark:bg-orange-500/5 text-orange-800 dark:text-orange-200 rounded-2xl text-sm font-medium border border-orange-100 dark:border-orange-500/10">
                    {selectedPlan.notes}
                  </div>
                )
              )}
            </section>
            
            {/* History logs (read only) */}
            {selectedPlan.feedback && selectedPlan.feedback.length > 0 && (
              <section>
                <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-3 mt-8">Reviewer History</h3>
                <div className="space-y-3 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-200 dark:before:via-zinc-800 before:to-transparent">
                  {selectedPlan.feedback.map((fb, i) => (
                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-zinc-900 bg-zinc-100 dark:bg-zinc-800 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                         <Search size={14} className="text-zinc-500" />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-[10px] uppercase font-black ${
                            fb.statusChangedTo === 'approved' ? 'text-emerald-500' :
                            fb.statusChangedTo === 'returned' ? 'text-amber-500' :
                            fb.statusChangedTo === 'rejected' ? 'text-red-500' :
                            fb.statusChangedTo === 'under_review' ? 'text-orange-500' :
                            'text-blue-500'
                          }`}>Marked as {fb.statusChangedTo?.replace('_', ' ')}</span>
                          <time className="text-[10px] font-bold text-zinc-400">{new Date(fb.createdAt).toLocaleDateString()}</time>
                        </div>
                        <div className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">"{fb.comment}"</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Col: Actions */}
          <div className="w-full md:w-80 flex-shrink-0 space-y-6 flex flex-col">
            <div className="p-5 bg-zinc-50 dark:bg-zinc-950/50 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex-1">
              <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4">Technical Action</h3>
              
              {selectedPlan.status === 'under_review' || selectedPlan.status === 'submitted' ? (
                <div className="space-y-4 flex-1 flex flex-col">
                  <div className="flex-1">
                    <label className="text-xs font-bold mb-2 block">Review Note</label>
                    <textarea 
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Add specific feedback or approval remarks..."
                      className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 resize-none h-32 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                    />
                  </div>

                  <div className="space-y-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                     <button 
                       onClick={async () => {
                         try {
                           await updateDoc(doc(db, 'academyPracticePlans', selectedPlan.id), {
                             sections: selectedPlan.sections,
                             notes: selectedPlan.notes || '',
                             updatedAt: new Date().toISOString()
                           });
                           toast.success('Adjustments saved successfully.');
                         } catch (e: any) {
                           toast.error(e.message);
                         }
                       }}
                       className="w-full h-10 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 mb-4"
                     >
                       <CheckCircle2 size={16} /> Save Adjustments
                     </button>
                     <button 
                       onClick={handleApprove}
                       className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-emerald-600/20"
                     >
                       <CheckCircle2 size={18} /> Approve Plan
                     </button>
                     <button 
                       onClick={handleReturn}
                       className="w-full h-12 bg-orange-100 dark:bg-orange-500/10 text-orange-600 hover:bg-orange-200 dark:hover:bg-orange-500/20 rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95"
                     >
                       <CornerDownLeft size={18} /> Return for Fixes
                     </button>
                     <button 
                       onClick={handleReject}
                       className="w-full h-12 text-zinc-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors mt-4"
                     >
                       <XCircle size={18} /> Reject Plan Completely
                     </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 opacity-70">
                  <ClipboardList size={32} className="mx-auto mb-3 text-zinc-400" />
                  <p className="text-sm font-bold">Plan is {selectedPlan.status}</p>
                  <p className="text-xs text-zinc-500 font-medium mt-1">Actions are disabled for this state.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* List View */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="flex bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-1 shadow-sm overflow-hidden">
          {['all', 'submitted', 'under_review', 'approved', 'returned', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 text-[10px] md:text-xs font-black uppercase tracking-widest rounded-lg transition-all ${
                filterStatus === status 
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm' 
                : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            value={filterCoach}
            onChange={(e) => setFilterCoach(e.target.value)}
            className="flex-1 md:w-48 px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Coaches</option>
            {coaches.map(c => <option key={c.id} value={c.uid || c.id}>{c.firstName} {c.lastName}</option>)}
          </select>
          <select 
            value={filterTeam}
            onChange={(e) => setFilterTeam(e.target.value)}
            className="flex-1 md:w-48 px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Teams</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 text-[10px] font-black text-zinc-500 uppercase tracking-widest">
          <div className="col-span-3">Status & Date</div>
          <div className="col-span-3">Objective</div>
          <div className="col-span-2">Coach</div>
          <div className="col-span-2">Team</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
          <AnimatePresence>
            {filteredPlans.map(plan => (
              <motion.div 
                key={plan.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-zinc-50 dark:hover:bg-zinc-950/50 transition-colors"
                onClick={() => handleOpenPlan(plan)}
              >
                <div className="col-span-3 flex flex-col gap-1 items-start cursor-pointer">
                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ring-1 ${
                    plan.status === 'approved' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' :
                    plan.status === 'returned' ? 'bg-amber-500/10 text-amber-600 ring-amber-500/20' :
                    plan.status === 'rejected' ? 'bg-red-500/10 text-red-600 ring-red-500/20' :
                    plan.status === 'under_review' ? 'bg-orange-500/10 text-orange-600 ring-orange-500/20' :
                    plan.status === 'draft' ? 'bg-zinc-500/10 text-zinc-500 ring-zinc-500/20' :
                    'bg-blue-500/10 text-blue-600 ring-blue-500/20'
                  }`}>
                    {plan.status.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-bold flex items-center gap-1.5 text-zinc-600 mt-1"><Calendar size={12}/> {new Date(plan.sessionDate).toLocaleDateString()}</span>
                </div>
                
                <div className="col-span-3 cursor-pointer">
                  <p className="text-sm font-bold truncate">{plan.objective}</p>
                  <p className="text-xs text-zinc-500 truncate">{plan.sections.length} block(s) • {plan.duration} mins</p>
                </div>
                
                <div className="col-span-2 text-sm font-bold cursor-pointer">
                  {getCoachName(plan.coachId)}
                </div>
                
                <div className="col-span-2 text-sm font-bold truncate cursor-pointer">
                  {getTeamName(plan.teamId)}
                </div>
                
                <div className="col-span-2 flex justify-end">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleOpenPlan(plan); }}
                    className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 rounded-xl transition-colors"
                  >
                    <Eye size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredPlans.length === 0 && (
            <div className="p-12 text-center text-zinc-500 flex flex-col items-center">
              <ClipboardList size={32} className="mb-3 opacity-20" />
              <p className="font-bold">No practice plans found.</p>
              <p className="text-[10px] uppercase tracking-widest mt-1">Try adjusting your filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
