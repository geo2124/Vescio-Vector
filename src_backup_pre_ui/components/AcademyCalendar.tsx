import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List, LayoutGrid } from 'lucide-react';

interface AcademyEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  type: string;
  location: string;
  opponentTeam?: string;
}

interface AcademyCalendarProps {
  events: AcademyEvent[];
  onEventClick: (event: AcademyEvent) => void;
  onEventDrop?: (event: AcademyEvent, newDate: string) => void;
  isDarkMode: boolean;
}

export const AcademyCalendar: React.FC<AcademyCalendarProps> = ({ events, onEventClick, onEventDrop, isDarkMode }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');

  const handleDragStart = (e: React.DragEvent, event: AcademyEvent) => {
    e.dataTransfer.setData('text/plain', JSON.stringify(event));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault();
    const eventData = e.dataTransfer.getData('text/plain');
    if (eventData && onEventDrop) {
      try {
        const event = JSON.parse(eventData);
        if (event.date !== dateStr) {
          onEventDrop(event, dateStr);
        }
      } catch (err) {
        console.error("Failed to parse dragged event", err);
      }
    }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    // 0 is Sunday, 1 is Monday. Let's adjust for Monday start.
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const getStartOfWeek = (date: Date) => {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.getFullYear(), date.getMonth(), diff);
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const handlePrev = () => {
    if (view === 'month') setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    else if (view === 'week') setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 7));
    else setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 1));
  };

  const handleNext = () => {
    if (view === 'month') setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    else if (view === 'week') setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 7));
    else setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1));
  };

  const getEventColor = (type: string) => {
    if (type === 'training') return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-l-2 border-blue-500';
    if (type === 'game') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-l-2 border-green-500';
    if (type === 'meeting') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-l-2 border-amber-500';
    return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-l-2 border-purple-500';
  };

  const renderCalendarDays = () => {
    const days = [];
    const today = new Date();
    
    // Empty cells
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-[100px] border-b border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50"></div>);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayEvents = events.filter(e => e.date === dateStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
      
      const isToday = today.getDate() === i && today.getMonth() === currentDate.getMonth() && today.getFullYear() === currentDate.getFullYear();
      const isSelected = view === 'day' && currentDate.getDate() === i;

      days.push(
        <div 
          key={i} 
          onClick={() => { setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), i)); setView('day'); }}
          onDragOver={onEventDrop ? handleDragOver : undefined}
          onDrop={onEventDrop ? (e) => handleDrop(e, dateStr) : undefined}
          className={`min-h-[100px] p-1.5 border-b border-r border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer group ${
            isToday ? (isDarkMode ? 'bg-orange-500/10' : 'bg-orange-50') : 
            isDarkMode ? 'hover:bg-zinc-800/50' : 'hover:bg-zinc-50'
          }`}
        >
          <div className={`text-xs font-bold mb-1.5 p-1 rounded-full w-7 h-7 flex items-center justify-center ${
            isToday ? 'bg-orange-500 text-white' : 
            isSelected ? (isDarkMode ? 'bg-zinc-700 text-white' : 'bg-zinc-200 text-zinc-900') : 'text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100'
          }`}>{i}</div>
          <div className="space-y-1">
            {dayEvents.slice(0, 3).map(event => (
              <div 
                key={event.id}
                draggable={!!onEventDrop}
                onDragStart={onEventDrop ? (e) => handleDragStart(e, event) : undefined}
                onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
                className={`text-[9px] font-bold p-1 px-1.5 rounded truncate transition-all hover:opacity-80 ${getEventColor(event.type)} ${onEventDrop ? 'cursor-grab active:cursor-grabbing' : ''}`}
                title={`${event.startTime} - ${event.title}`}
              >
                {event.startTime} - {event.title || event.opponentTeam || 'Event'}
              </div>
            ))}
            {dayEvents.length > 3 && (
              <div className="text-[10px] font-medium text-zinc-400 pl-1">
                +{dayEvents.length - 3} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const renderDayView = () => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
    const dayEvents = events.filter(e => e.date === dateStr).sort((a, b) => a.startTime.localeCompare(b.startTime));

    return (
      <div className={`p-4 md:p-8 min-h-[400px] ${isDarkMode ? 'bg-zinc-900/20' : 'bg-zinc-50/50'}`}>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
                {currentDate.getDate()} {monthNames[currentDate.getMonth()]}
                {currentDate.getDate() === new Date().getDate() && 
                 currentDate.getMonth() === new Date().getMonth() && 
                 currentDate.getFullYear() === new Date().getFullYear() && (
                  <span className="text-[10px] font-black uppercase tracking-widest bg-orange-500 text-white px-2 py-0.5 rounded-full">Today</span>
                )}
              </h3>
              <p className={`text-sm font-bold uppercase tracking-widest mt-1 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                {currentDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric' })}
              </p>
            </div>
            <div className={`px-4 py-2 rounded-xl text-center ${isDarkMode ? 'bg-zinc-800' : 'bg-white shadow-sm'}`}>
              <span className="block text-2xl font-black">{dayEvents.length}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Events</span>
            </div>
          </div>

          {dayEvents.length === 0 ? (
            <div className={`p-12 text-center rounded-2xl border-2 border-dashed ${isDarkMode ? 'border-zinc-800 text-zinc-500' : 'border-zinc-200 text-zinc-400'}`}>
              <CalendarIcon size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-lg font-bold">No events scheduled</p>
              <p className="text-sm mt-1 opacity-70">Enjoy your free day!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {dayEvents.map((event, index) => (
                <div 
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className={`relative p-5 md:p-6 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 group ${
                    isDarkMode ? 'bg-zinc-900 shadow-xl shadow-black/20 hover:bg-zinc-800/80' : 'bg-white shadow-xl shadow-zinc-200/40 hover:shadow-2xl hover:shadow-zinc-200/50'
                  }`}
                >
                  {/* Timeline connecting line (optional) */}
                  {index !== dayEvents.length - 1 && (
                    <div className={`absolute left-8 lg:left-10 top-full bottom-[-16px] w-[2px] ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`} />
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 md:gap-6">
                    <div className="flex sm:flex-col items-center sm:items-end sm:min-w-[100px] gap-2 sm:gap-0">
                      <p className="text-xl md:text-2xl font-black tracking-tighter">{event.startTime}</p>
                      <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{event.endTime ? `${event.endTime}` : ''}</p>
                    </div>
                    
                    <div className={`w-2 h-16 rounded-full shrink-0 hidden sm:block ${
                      event.type === 'training' ? 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' :
                      event.type === 'game' ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]' :
                      event.type === 'meeting' ? 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                    }`} />

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${getEventColor(event.type)}`}>
                          {event.type}
                        </span>
                      </div>
                      <h4 className="font-black text-lg md:text-xl text-zinc-900 dark:text-white leading-tight">
                        {event.title || (event.type === 'game' ? `vs ${event.opponentTeam}` : 'Session')}
                      </h4>
                      <div className="flex items-center gap-2 mt-2 text-sm font-medium text-zinc-500">
                        <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800/50 px-2.5 py-1 rounded-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
                          {event.location}
                        </div>
                      </div>
                    </div>
                    
                    <div className="hidden lg:flex items-center justify-center w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors shrink-0">
                      <ChevronRight size={20} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const startOfWeek = getStartOfWeek(currentDate);
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return (
      <div className="flex flex-col overflow-x-auto custom-scrollbar">
        <div className="min-w-[600px] w-full">
          <div className={`grid grid-cols-7 border-b ${isDarkMode ? 'border-zinc-800 bg-zinc-950/50' : 'border-zinc-200 bg-zinc-50/50'}`}>
            {weekDays.map((dayName, idx) => {
              const date = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + idx);
              const isToday = date.getDate() === new Date().getDate() && date.getMonth() === new Date().getMonth() && date.getFullYear() === new Date().getFullYear();
              return (
                <div key={dayName} className={`p-2 lg:p-3 text-center border-r last:border-r-0 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'} ${isToday ? 'text-orange-500' : 'text-zinc-500'}`}>
                  <div className="text-[10px] md:text-xs font-black uppercase tracking-widest">{dayName}</div>
                  <div className={`text-lg md:text-2xl font-black mt-1 ${isToday ? '' : (isDarkMode ? 'text-zinc-300' : 'text-zinc-700')}`}>{date.getDate()}</div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: 7 }).map((_, idx) => {
              const date = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + idx);
              const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
              const dayEvents = events.filter(e => e.date === dateStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
              
              const isToday = date.getDate() === new Date().getDate() && date.getMonth() === new Date().getMonth() && date.getFullYear() === new Date().getFullYear();

              return (
                <div 
                  key={idx}
                  className={`min-h-[250px] md:min-h-[350px] p-1.5 md:p-2 border-r last:border-r-0 cursor-pointer ${isDarkMode ? 'border-zinc-800 hover:bg-zinc-800/20' : 'border-zinc-200 hover:bg-zinc-50'} ${isToday ? (isDarkMode ? 'bg-orange-500/5 hover:bg-orange-500/10' : 'bg-orange-50/50 hover:bg-orange-50') : ''}`}
                  onClick={() => { setCurrentDate(date); setView('day'); }}
                  onDragOver={onEventDrop ? handleDragOver : undefined}
                  onDrop={onEventDrop ? (e) => handleDrop(e, dateStr) : undefined}
                >
                  <div className="space-y-1.5 md:space-y-2">
                    {dayEvents.map(event => (
                      <div 
                        key={event.id}
                        draggable={!!onEventDrop}
                        onDragStart={onEventDrop ? (e) => handleDragStart(e, event) : undefined}
                        onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
                        className={`p-1.5 md:p-2 rounded-lg text-left cursor-pointer transition-all hover:scale-[1.02] border shadow-sm ${getEventColor(event.type)} ${onEventDrop ? 'cursor-grab active:cursor-grabbing' : ''}`}
                        title={`${event.startTime} - ${event.title}`}
                      >
                        <div className="text-[9px] md:text-[10px] font-black tracking-wider opacity-80">{event.startTime}</div>
                        <div className="text-[10px] md:text-xs font-bold truncate leading-tight mt-0.5">{event.title || event.opponentTeam || 'Event'}</div>
                        <div className="hidden md:block text-[9px] font-medium opacity-70 truncate mt-0.5">{event.location}</div>
                      </div>
                    ))}
                    {dayEvents.length === 0 && (
                      <div className="text-[10px] md:text-xs text-zinc-400 text-center mt-4 opacity-50 font-medium">No events</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`rounded-2xl border flex flex-col shadow-sm ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-white border-zinc-200'}`}>
      <div className="flex flex-col lg:flex-row items-center justify-between shrink-0 p-4 md:p-6 border-b border-zinc-200 dark:border-zinc-800 gap-4 md:gap-6">
        <div className="flex items-center justify-between w-full lg:w-auto gap-4">
          <div className="flex items-center gap-2">
            <button onClick={handlePrev} className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-100 text-zinc-600'}`}>
              <ChevronLeft size={20} />
            </button>
            <button onClick={handleNext} className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-100 text-zinc-600'}`}>
              <ChevronRight size={20} />
            </button>
          </div>
          <h3 className="text-lg md:text-2xl font-black text-center whitespace-nowrap">
            {view === 'month' 
              ? `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
              : view === 'week'
              ? (() => {
                  const start = getStartOfWeek(currentDate);
                  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
                  return `${start.getDate()} ${monthNames[start.getMonth()].substring(0,3)} - ${end.getDate()} ${monthNames[end.getMonth()].substring(0,3)} ${end.getFullYear()}`;
                })()
              : currentDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
          </h3>
          <div className="lg:hidden w-20"></div> {/* Spacer for mobile alignment */}
        </div>
        <div className={`flex p-1.5 rounded-xl w-full lg:w-auto shadow-sm ${isDarkMode ? 'bg-zinc-950 border border-zinc-800' : 'bg-zinc-100/80 border border-zinc-200'}`}>
          <button 
            onClick={() => setView('month')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${
              view === 'month' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-md' : 'bg-white text-zinc-900 shadow-md') : 'text-zinc-500 hover:text-zinc-700'
            }`}
          >
            <CalendarIcon size={16} /> <span className="hidden sm:inline">Month</span>
          </button>
          <button 
            onClick={() => setView('week')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${
              view === 'week' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-md' : 'bg-white text-zinc-900 shadow-md') : 'text-zinc-500 hover:text-zinc-700'
            }`}
          >
            <LayoutGrid size={16} /> <span className="hidden sm:inline">Week</span>
          </button>
          <button 
            onClick={() => setView('day')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${
              view === 'day' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-md' : 'bg-white text-zinc-900 shadow-md') : 'text-zinc-500 hover:text-zinc-700'
            }`}
          >
            <List size={16} /> <span className="hidden sm:inline">Day</span>
          </button>
        </div>
      </div>
      
      {view === 'month' ? (
        <div className="flex flex-col overflow-x-auto custom-scrollbar">
          <div className="min-w-[600px] w-full">
            <div className={`grid grid-cols-7 border-b ${isDarkMode ? 'border-zinc-800 bg-zinc-950/50' : 'border-zinc-200 bg-zinc-50/50'}`}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className={`p-2 md:p-3 text-center text-[10px] md:text-xs font-black uppercase tracking-widest text-zinc-500 border-r last:border-r-0 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {renderCalendarDays()}
            </div>
          </div>
        </div>
      ) : view === 'week' ? (
        renderWeekView()
      ) : (
        renderDayView()
      )}
    </div>
  );
};
