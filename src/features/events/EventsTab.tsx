import React from 'react';
import { Edit2, Plus, Trash2, Send, PartyPopper, Calendar, Clock, MapPin, MessageSquare } from 'lucide-react';

export const EventsTab = (props: any) => {
  const { 
        activeTab,
    features,
    hasPermission,
    setEditingItem,
    setShowAddEvent,
    colorMap,
    activeButtonColor,
    events,
    isDarkMode,
    setEventFormType,
    setSelectedEventTeams,
    setSelectedEventBranches,
    setSelectedEventStaff,
    setSelectedEventCoaches,
    setEventCustomFields,
    setEventAttendanceEnabled,
    setEventIsPaid,
    deleteDocHandler,
    handleSendEventNotification,
  } = props;
  return (
    <>
                {activeTab === 'events' && (
            features.events ? (
              <div className="flex flex-col gap-4 mb-6 mt-2">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Academy Events</h2>
                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Special Programs</p>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                  <div className="flex-1"></div>
                  <div className="flex items-center gap-2">
                    {hasPermission(activeTab, 'create') && (
                      <button onClick={() => { setEditingItem(null); setShowAddEvent(true); }} className={`h-9 px-4 rounded-lg flex items-center gap-2 font-bold text-xs transition-all shadow-sm whitespace-nowrap text-white ${colorMap?.[activeButtonColor] || "bg-orange-500 hover:bg-orange-600"}`}>
                        <Plus size={16} strokeWidth={3} /> Create Event
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map(event => (
                  <div key={event.id} className={`p-4 rounded-xl shadow-sm border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                        <PartyPopper size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg leading-tight mb-1">{event.title}</h3>
                        <p className="text-sm text-zinc-500 line-clamp-2">{event.description}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-zinc-500 mb-6">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} /> {event.date}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} /> {event.time}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} /> {event.location}
                      </div>
                    </div>
                    <div className="space-y-4 pt-4 border-t border-zinc-500/10">
                      <div className="flex gap-2">
                        {hasPermission(activeTab, 'edit') && (
                          <button 
                            onClick={() => { 
                              setEditingItem(event); 
                              setEventFormType(event.type); 
                              setSelectedEventTeams(event.teamIds || []); 
                              setSelectedEventBranches(event.branchIds || []); 
                              setSelectedEventStaff(event.staffIds || []); 
                              setSelectedEventCoaches(event.coachIds || []); 
                              setEventCustomFields(event.customFields || []); 
                              setEventAttendanceEnabled(event.attendanceEnabled || false); 
                              setEventIsPaid(event.isPaid || false); 
                              setShowAddEvent(true); 
                            }} 
                            className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-bold transition-colors ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}
                          >
                            <Edit2 size={14} /> Edit
                          </button>
                        )}
                        {hasPermission(activeTab, 'delete') && (
                          <button onClick={() => deleteDocHandler('academyEvents', event.id)} className={`flex items-center justify-center p-2 rounded-lg text-red-500 transition-colors ${isDarkMode ? 'bg-red-500/10 hover:bg-red-500/20' : 'bg-red-50 hover:bg-red-100'}`}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <button 
                        onClick={() => handleSendEventNotification(event)}
                        className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-bold transition-colors ${isDarkMode ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600'}`}
                      >
                        <Send size={14} /> Broadcast to WhatsApp
                      </button>
                      {event.whatsappLink && (
                        <a 
                          href={event.whatsappLink.startsWith('http') 
                            ? event.whatsappLink 
                            : (event.whatsappLink.includes('chat.whatsapp.com') 
                              ? `https://${event.whatsappLink}` 
                              : `https://wa.me/${event.whatsappLink.replace(/\\D/g, '')}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg text-xs font-bold transition-colors ${isDarkMode ? 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-500' : 'bg-blue-50 hover:bg-blue-100 text-blue-600'}`}
                        >
                          <MessageSquare size={14} /> Join WhatsApp Group
                        </a>
                      )}
                    </div>
                  </div>
                ))}
                {events.length === 0 && (
                  <div className="col-span-full py-12 text-center text-zinc-500">
                    No events scheduled yet.
                  </div>
                )}
                </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                  <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
                    <PartyPopper size={48} className="mx-auto mb-4 text-zinc-400" />
                    <h3 className="text-xl font-bold mb-2">Feature not included in your plan</h3>
                    <p className="text-zinc-500 max-w-xs mx-auto">Please contact your system administrator to enable the Events module.</p>
                  </div>
                </div>
              )
            )}
    </>
  );
};
