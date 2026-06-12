import React, { useState, useEffect } from 'react';
import { Presentation, Plus, Link as LinkIcon, Share2, Copy, Check, MapPin, Users, Calendar, Clock, Trash2, Edit2, X, UserCheck, UserMinus } from 'lucide-react';
import { collection, onSnapshot, query, where, orderBy, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';

import { deleteDoc, setDoc, updateDoc } from '../../utils/audit';

// ... (OperationType and FirestoreErrorInfo remain the same)

export default function SeminarSetup({ 
  currentUser, 
  isDarkMode, 
  colorMap, 
  activeButtonColor,
  seminars,
  coaches,
  onAdd,
  onEdit,
  onDelete
}: any) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [coachSearch, setCoachSearch] = useState<{ [key: string]: string }>({});
  const [showAttendance, setShowAttendance] = useState<string | null>(null);

  const getConfirmationLink = (seminarId: string) => {
    return `${window.location.origin}/confirm-presence/${seminarId}`;
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const shareOnWhatsApp = (seminar: any) => {
    const link = getConfirmationLink(seminar.id);
    const text = `Join our upcoming seminar: *${seminar.title}*\n\nDescription: ${seminar.description}\nDate: ${seminar.date} at ${seminar.time}\nLocation: ${seminar.location}\n\nPlease confirm your presence here: ${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleAddCoachToSeminar = async (seminarId: string, coachId: string) => {
    const seminar = seminars.find((s: any) => s.id === seminarId);
    if (!seminar) return;

    const currentCoachIds = seminar.coachIds || [];
    if (currentCoachIds.includes(coachId)) {
      toast.error('Coach already added to this seminar');
      return;
    }

    try {
      const seminarRef = doc(db, 'academySeminars', seminarId);
      await updateDoc(seminarRef, {
        coachIds: [...currentCoachIds, coachId]
      });
      setCoachSearch(prev => ({ ...prev, [seminarId]: '' }));
      toast.success('Coach added to seminar');
    } catch (error) {
      toast.error('Failed to add coach');
    }
  };

  const handleRemoveCoachFromSeminar = async (seminarId: string, coachId: string) => {
    const seminar = seminars.find((s: any) => s.id === seminarId);
    if (!seminar) return;

    try {
      const seminarRef = doc(db, 'academySeminars', seminarId);
      await updateDoc(seminarRef, {
        coachIds: (seminar.coachIds || []).filter((id: string) => id !== coachId),
        coachAttendance: (seminar.coachAttendance || []).filter((a: any) => a.coachId !== coachId)
      });
      toast.success('Coach removed from seminar');
    } catch (error) {
      toast.error('Failed to remove coach');
    }
  };

  const handleToggleAttendance = async (seminarId: string, coachId: string, status: 'on time' | 'did not attend', reason?: string) => {
    const seminar = seminars.find((s: any) => s.id === seminarId);
    if (!seminar) return;

    const currentAttendance = seminar.coachAttendance || [];
    const existingIndex = currentAttendance.findIndex((a: any) => a.coachId === coachId);

    let newAttendance;
    if (existingIndex > -1 && currentAttendance[existingIndex].status === status) {
      // Remove attendance if clicking the same status
      newAttendance = currentAttendance.filter((a: any) => a.coachId !== coachId);
    } else if (existingIndex > -1) {
      // Update status
      newAttendance = [...currentAttendance];
      newAttendance[existingIndex] = {
        ...newAttendance[existingIndex],
        status,
        reason: reason || ''
      };
    } else {
      // Add attendance
      newAttendance = [
        ...currentAttendance,
        {
          coachId,
          checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status,
          reason: reason || ''
        }
      ];
    }

    try {
      const seminarRef = doc(db, 'academySeminars', seminarId);
      await updateDoc(seminarRef, {
        coachAttendance: newAttendance
      });
    } catch (error) {
      toast.error('Failed to update attendance');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Seminar Setup</h2>
        <button 
          onClick={onAdd}
          className={`${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}
        >
          <Plus size={16} /> Add Seminar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {seminars.map((seminar: any) => (
          <div key={seminar.id} className={`p-6 rounded-2xl border flex flex-col ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                  <Presentation size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight mb-1">{seminar.title}</h3>
                  <p className="text-sm text-zinc-500 flex items-center gap-1 line-clamp-2">{seminar.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => onEdit(seminar)}
                  className="p-2 text-zinc-400 hover:text-blue-500 transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => onDelete(seminar.id)}
                  className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm">
                <Calendar size={16} className="text-zinc-400" />
                <span>{seminar.date}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock size={16} className="text-zinc-400" />
                <span>{seminar.time}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin size={16} className="text-zinc-400" />
                <span>{seminar.location}</span>
              </div>
            </div>

            <div className="mb-6 flex-1">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold uppercase text-zinc-500">Coaches & Attendance</h4>
                <button 
                  onClick={() => setShowAttendance(showAttendance === seminar.id ? null : seminar.id)}
                  className="text-xs text-blue-500 hover:underline"
                >
                  {showAttendance === seminar.id ? 'Hide' : 'Manage'}
                </button>
              </div>

              <div className="space-y-2">
                {(seminar.coachIds || []).map((coachId: string) => {
                  const coach = coaches.find((c: any) => c.id === coachId);
                  if (!coach) return null;
                  const attendance = (seminar.coachAttendance || []).find((a: any) => a.coachId === coachId);
                  
                  return (
                    <div key={coachId} className={`flex flex-col p-2 rounded-lg ${isDarkMode ? 'bg-zinc-950' : 'bg-zinc-50'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${attendance?.status === 'on time' ? 'bg-green-500' : attendance?.status === 'did not attend' ? 'bg-red-500' : 'bg-zinc-300'}`} />
                          <span className="text-sm font-medium">{coach.firstName} {coach.lastName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleToggleAttendance(seminar.id, coachId, 'on time')}
                            title="Attended"
                            className={`p-1.5 rounded-lg transition-colors ${attendance?.status === 'on time' ? 'text-green-500 bg-green-500/10' : 'text-zinc-400 hover:bg-zinc-200'}`}
                          >
                            <UserCheck size={14} />
                          </button>
                          <button 
                            onClick={() => {
                              const reason = window.prompt('Reason for not attending:');
                              if (reason !== null) {
                                handleToggleAttendance(seminar.id, coachId, 'did not attend', reason);
                              }
                            }}
                            title="Did Not Attend"
                            className={`p-1.5 rounded-lg transition-colors ${attendance?.status === 'did not attend' ? 'text-red-500 bg-red-500/10' : 'text-zinc-400 hover:bg-zinc-200'}`}
                          >
                            <X size={14} />
                          </button>
                          <button 
                            onClick={() => handleRemoveCoachFromSeminar(seminar.id, coachId)}
                            title="Remove from Seminar"
                            className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <UserMinus size={14} />
                          </button>
                        </div>
                      </div>
                      {attendance?.status === 'did not attend' && attendance.reason && (
                        <p className="text-xs text-red-500 mt-1 ml-4 italic">Reason: {attendance.reason}</p>
                      )}
                    </div>
                  );
                })}

                {showAttendance === seminar.id && (
                  <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="relative">
                      <input 
                        type="text"
                        placeholder="Add coach..."
                        value={coachSearch[seminar.id] || ''}
                        onChange={(e) => setCoachSearch({ ...coachSearch, [seminar.id]: e.target.value })}
                        className={`w-full p-2 pl-8 rounded-lg text-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                      />
                      <Plus size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                      
                      {coachSearch[seminar.id] && (
                        <div className={`absolute z-10 w-full mt-1 max-h-40 overflow-y-auto rounded-lg border shadow-lg ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                          {coaches
                            .filter((c: any) => 
                              !(seminar.coachIds || []).includes(c.id) && 
                              (`${c.firstName} ${c.lastName}`.toLowerCase().includes(coachSearch[seminar.id].toLowerCase()))
                            )
                            .map((c: any) => (
                              <button
                                key={c.id}
                                onClick={() => handleAddCoachToSeminar(seminar.id, c.id)}
                                className="w-full text-left p-2 hover:bg-zinc-500/10 text-sm"
                              >
                                {c.firstName} {c.lastName}
                              </button>
                            ))
                          }
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className={`p-3 rounded-xl mb-4 text-sm ${isDarkMode ? 'bg-zinc-950' : 'bg-zinc-50'}`}>
              <div className="text-xs font-bold text-zinc-500 uppercase mb-1">Presence Confirmation Link</div>
              <div className="flex items-center gap-2 overflow-hidden mb-3">
                <LinkIcon size={14} className="text-zinc-400 shrink-0" />
                <span className="text-zinc-500 truncate flex-1">{getConfirmationLink(seminar.id)}</span>
              </div>
              
              {seminar.presence && seminar.presence.length > 0 && (
                <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="text-xs font-bold text-zinc-500 uppercase mb-2">Link Responses</div>
                  <div className="space-y-2">
                    {seminar.presence.map((p: any, idx: number) => (
                      <div key={idx} className={`p-2 rounded-lg text-xs flex flex-col gap-1 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{p.name} <span className="font-normal text-zinc-500">({p.email})</span></span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            p.status === 'on_time' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                          }`}>
                            {p.status === 'on_time' ? 'Attending' : 'Interested (Unavailable)'}
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-400">Responded on: {new Date(p.confirmedAt).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => copyToClipboard(getConfirmationLink(seminar.id), seminar.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border transition-colors ${copiedId === seminar.id ? 'bg-green-500/10 text-green-500 border-green-500/20' : isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}
              >
                {copiedId === seminar.id ? <Check size={16} /> : <Copy size={16} />}
                {copiedId === seminar.id ? 'Copied' : 'Copy Link'}
              </button>
              <button 
                onClick={() => shareOnWhatsApp(seminar)}
                className="flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 bg-[#25D366] text-white hover:bg-[#20bd5a] transition-colors"
              >
                <Share2 size={16} />
                WhatsApp
              </button>
            </div>
          </div>
        ))}
        {seminars.length === 0 && (
          <div className="col-span-full py-12 text-center text-zinc-500">
            No seminars scheduled yet.
          </div>
        )}
      </div>
    </div>
  );
}
