
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  addDays, addWeeks, addMonths, addYears, eachDayOfInterval, 
  endOfMonth, endOfWeek, format, isSameMonth, isToday, 
  isAfter, parse, startOfMonth, startOfWeek, startOfDay, 
  endOfDay, isBefore, isSameDay, eachMonthOfInterval, startOfYear, endOfYear
} from 'date-fns';
import { ja } from 'date-fns/locale';

import { CalendarEvent, Tag, ViewMode, ThemeMode, FamilyState, Calendar, FamilyMember, ThemeColor } from './types';
import { DEFAULT_TAGS } from './constants';
import CalendarHeader from './components/CalendarHeader';
import Sidebar from './components/Sidebar';
import RightChatSidebar from './components/RightChatSidebar';
import TagManagementModal from './components/TagManagementModal';
import Login from './components/Login';
import { getThemeClasses } from './utils/themeUtils';
import { Plus, Calendar as CalendarIcon, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [auth, setAuth] = useState<{name: string, isAuthenticated: boolean} | null>(() => {
    const saved = localStorage.getItem('timenote_auth');
    return saved ? JSON.parse(saved) : null;
  });

  const getUserKey = (base: string) => auth ? `${base}_${auth.name}` : base;

  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>(() => (localStorage.getItem(getUserKey('timenote_view_mode')) as ViewMode) || 'month');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => (localStorage.getItem(getUserKey('timenote_theme_mode'))) as ThemeMode || 'auto');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [isRightChatOpen, setIsRightChatOpen] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const [fabPos, setFabPos] = useState(() => {
    const saved = localStorage.getItem(getUserKey('timenote_fab_pos'));
    return saved ? JSON.parse(saved) : { x: window.innerWidth - 80, y: window.innerHeight - 100 };
  });
  
  const [isDraggingFab, setIsDraggingFab] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const hasMoved = useRef(false);

  const [currentUser, setCurrentUser] = useState<FamilyMember>(() => {
    const saved = localStorage.getItem(getUserKey('timenote_current_user'));
    return saved ? JSON.parse(saved) : { id: `user-${Date.now()}`, name: auth?.name || '', role: 'none', avatar: 'User' };
  });

  const [families, setFamilies] = useState<FamilyState[]>(() => {
    const saved = localStorage.getItem(getUserKey('timenote_families'));
    return saved ? JSON.parse(saved) : [];
  });

  const [calendars, setCalendars] = useState<Calendar[]>(() => {
    const saved = localStorage.getItem(getUserKey('timenote_calendars'));
    const initial = [
      { id: 'personal', name: 'マイカレンダー', type: 'personal', color: 'indigo', icon: 'Home' },
      { id: 'birthday', name: '誕生日', type: 'custom', color: 'amber', icon: 'Cake' }
    ] as Calendar[];
    return saved ? JSON.parse(saved) : initial;
  });
  
  const [activeCalendarIds, setActiveCalendarIds] = useState<string[]>(() => {
    const saved = localStorage.getItem(getUserKey('timenote_active_calendars'));
    return saved ? JSON.parse(saved) : ['personal'];
  });

  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem(getUserKey('timenote_events'));
    return saved ? JSON.parse(saved) : [];
  });

  const [tags, setTags] = useState<Tag[]>(() => {
    const saved = localStorage.getItem(getUserKey('timenote_tags'));
    return saved ? JSON.parse(saved) : DEFAULT_TAGS;
  });

  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | undefined>(undefined);
  const [isEditingInSidebar, setIsEditingInSidebar] = useState(false);

  useEffect(() => {
    if (!auth?.isAuthenticated) return;
    localStorage.setItem('timenote_auth', JSON.stringify(auth));
    localStorage.setItem(getUserKey('timenote_view_mode'), viewMode);
    localStorage.setItem(getUserKey('timenote_theme_mode'), themeMode);
    localStorage.setItem(getUserKey('timenote_fab_pos'), JSON.stringify(fabPos));
    localStorage.setItem(getUserKey('timenote_current_user'), JSON.stringify(currentUser));
    localStorage.setItem(getUserKey('timenote_events'), JSON.stringify(events));
    localStorage.setItem(getUserKey('timenote_families'), JSON.stringify(families));
    localStorage.setItem(getUserKey('timenote_tags'), JSON.stringify(tags));
    localStorage.setItem(getUserKey('timenote_active_calendars'), JSON.stringify(activeCalendarIds));
    localStorage.setItem(getUserKey('timenote_calendars'), JSON.stringify(calendars));
  }, [auth, viewMode, themeMode, fabPos, currentUser, events, families, tags, activeCalendarIds, calendars]);

  useEffect(() => {
    const isDark = themeMode === 'dark' || (themeMode === 'auto' && (new Date().getHours() >= 18 || new Date().getHours() < 6));
    document.documentElement.classList.toggle('dark', isDark);
  }, [themeMode]);

  const navigate = (direction: 'next' | 'prev') => {
    const amount = direction === 'next' ? 1 : -1;
    setCurrentDate(prev => {
      if (viewMode === 'day') return addDays(prev, amount);
      if (viewMode === 'week') return addWeeks(prev, amount);
      if (viewMode === 'year') return addYears(prev, amount);
      return addMonths(prev, amount);
    });
    setAnimationKey(k => k + 1);
  };

  const calendarDays = useMemo(() => {
    let start, end;
    if (viewMode === 'month' || viewMode === 'list') {
      start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 0 });
      end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 0 });
    } else if (viewMode === 'week') {
      start = startOfWeek(currentDate, { weekStartsOn: 0 });
      end = endOfWeek(currentDate, { weekStartsOn: 0 });
    } else if (viewMode === 'day') {
      start = startOfDay(currentDate);
      end = endOfDay(currentDate);
    } else {
      return [];
    }
    return eachDayOfInterval({ start, end }).map(date => {
      const dayEvents = events.filter(e => {
        const evStart = parse(e.date, 'yyyy-MM-dd', new Date());
        const evEnd = e.endDate ? parse(e.endDate, 'yyyy-MM-dd', new Date()) : evStart;
        const matchesDate = (isSameDay(date, evStart) || isAfter(date, evStart)) && (isSameDay(date, evEnd) || isBefore(date, evEnd));
        const matchesCalendar = e.calendarIds.some(cid => activeCalendarIds.includes(cid));
        return matchesDate && matchesCalendar;
      });
      return { date, isCurrentMonth: isSameMonth(date, currentDate), isToday: isToday(date), events: dayEvents };
    });
  }, [currentDate, events, viewMode, activeCalendarIds]);

  const onFabPointerDown = (e: React.PointerEvent) => {
    setIsDraggingFab(true);
    hasMoved.current = false;
    dragStartPos.current = { x: e.clientX - fabPos.x, y: e.clientY - fabPos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onFabPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingFab) return;
    const newX = e.clientX - dragStartPos.current.x;
    const newY = e.clientY - dragStartPos.current.y;
    if (Math.abs(newX - fabPos.x) > 5 || Math.abs(newY - fabPos.y) > 5) hasMoved.current = true;
    setFabPos({ x: Math.max(10, Math.min(newX, window.innerWidth - 70)), y: Math.max(10, Math.min(newY, window.innerHeight - 70)) });
  };
  const onFabPointerUp = (e: React.PointerEvent) => {
    setIsDraggingFab(false);
    if (!hasMoved.current) {
       setSelectedEvent({ 
        id: Math.random().toString(36).substr(2, 9), 
        calendarIds: [activeCalendarIds[0] || 'personal'], 
        title: '', description: '', 
        date: format(currentDate, 'yyyy-MM-dd'), 
        endDate: format(currentDate, 'yyyy-MM-dd'),
        tagId: tags[0]?.id || '', attachments: [] 
      }); 
      setIsEditingInSidebar(true); setIsSidebarOpen(true);
    }
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const renderView = () => {
    const primaryCalendar = calendars.find(c => activeCalendarIds.includes(c.id)) || calendars[0] || { color: 'indigo' };
    const t = getThemeClasses(primaryCalendar.color);

    switch (viewMode) {
      case 'month':
        return (
          <div className="flex-1 flex flex-col overflow-hidden select-none">
            <div className="grid grid-cols-7 border-b dark:border-slate-800">
              {['日', '月', '火', '水', '木', '金', '土'].map(day => <div key={day} className="py-2 text-center text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">{day}</div>)}
            </div>
            <div className="flex-1 grid grid-cols-7 overflow-y-auto no-scrollbar bg-slate-50 dark:bg-slate-900">
              {calendarDays.map((day, i) => (
                <div 
                  key={i} 
                  onClick={() => {
                    setSelectedEvent({ 
                      id: Math.random().toString(36).substr(2, 9), 
                      calendarIds: [activeCalendarIds[0] || 'personal'], 
                      title: '', description: '', 
                      date: format(day.date, 'yyyy-MM-dd'), 
                      endDate: format(day.date, 'yyyy-MM-dd'),
                      tagId: tags[0]?.id || '', attachments: [] 
                    });
                    setIsEditingInSidebar(true);
                    setIsSidebarOpen(true);
                  }}
                  className={`min-h-[100px] p-2 border-r border-b border-slate-100 dark:border-slate-800 flex flex-col gap-1 transition-colors hover:bg-white dark:hover:bg-slate-800/30 ${!day.isCurrentMonth ? 'opacity-30' : ''}`}
                >
                  <span className={`text-[11px] font-black w-6 h-6 flex items-center justify-center rounded-full ${day.isToday ? `${t.bg} text-white` : 'text-slate-500 dark:text-slate-500'}`}>{format(day.date, 'd')}</span>
                  <div className="flex-1 space-y-1 overflow-hidden">
                    {day.events.slice(0, 4).map(e => {
                      const tagColor = tags.find(tg => tg.id === e.tagId)?.color || '#94a3b8';
                      return (
                        <div key={e.id} onClick={(ev) => { ev.stopPropagation(); setSelectedEvent(e); setIsEditingInSidebar(true); setIsSidebarOpen(true); }} className="px-1.5 py-1 text-[9px] font-bold rounded-md truncate dark:text-slate-100 shadow-sm border-l-2" style={{ borderLeftColor: tagColor, backgroundColor: `${tagColor}15` }}>
                          {e.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'list':
        const listEvents = calendarDays.flatMap(d => d.events).filter((v, i, a) => a.findIndex(t => t.id === v.id) === i).sort((a, b) => a.date.localeCompare(b.date));
        return (
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 bg-slate-50 dark:bg-slate-950/30 custom-scrollbar">
            {listEvents.length === 0 ? <div className="h-full flex flex-col items-center justify-center opacity-20 gap-4 dark:text-white"><CalendarIcon size={64}/><p className="text-sm font-black uppercase tracking-widest">予定なし</p></div> : listEvents.map(e => {
              const tag = tags.find(tg => tg.id === e.tagId);
              const evDate = parse(e.date, 'yyyy-MM-dd', new Date());
              return (
                <div key={e.id} onClick={() => { setSelectedEvent(e); setIsEditingInSidebar(true); setIsSidebarOpen(true); }} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                  <div className="flex flex-col items-center justify-center w-12 h-12 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shrink-0">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{format(evDate, 'M月')}</span>
                    <span className="text-lg font-black text-slate-800 dark:text-white">{format(evDate, 'd')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <div className="w-2 h-2 rounded-full" style={{backgroundColor: tag?.color || '#94a3b8'}}/>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tag?.name || 'タグなし'}</span>
                    </div>
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-600 transition-colors">{e.title}</h3>
                  </div>
                  <ChevronRight size={20} className="text-slate-300 dark:text-slate-700 shrink-0"/>
                </div>
              );
            })}
          </div>
        );
      default: return <div className="p-10 text-center opacity-20 font-black uppercase tracking-widest">近日公開...</div>;
    }
  };

  if (!auth?.isAuthenticated) return <Login onLogin={(name) => setAuth({ name, isAuthenticated: true })} />;

  const primaryColor = calendars.find(c => activeCalendarIds.includes(c.id))?.color || 'indigo';

  return (
    <div className="flex h-screen bg-white dark:bg-slate-950 overflow-hidden font-inter relative transition-colors duration-500">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        currentUser={currentUser} 
        calendars={calendars} 
        activeCalendarIds={activeCalendarIds} 
        onSelectCalendar={(id) => setActiveCalendarIds(prev => prev.includes(id) ? (prev.length > 1 ? prev.filter(cid => cid !== id) : prev) : [...prev, id])} 
        onAddCalendar={(name, color) => setCalendars(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), name, type: 'custom', color }])} 
        onReorderCalendars={(start, end) => {}}
        onUpdateCalendar={() => {}}
        onDeleteCalendar={(id) => setCalendars(prev => prev.filter(c => c.id !== id))}
        onOpenSettings={() => setIsTagModalOpen(true)}
        tags={tags} 
        onSaveTag={(tag) => setTags(prev => {
          const idx = prev.findIndex(t => t.id === tag.id);
          if (idx > -1) { const upd = [...prev]; upd[idx] = tag; return upd; }
          return [...prev, tag];
        })}
        onDeleteTag={(id) => setTags(prev => prev.filter(t => t.id !== id))}
        family={families[0] || {id:'', name:'', role:'none', shareCode:'', members:[]}} 
        events={events} 
        onSaveEvent={(e, exit) => {
          setEvents(prev => {
            const idx = prev.findIndex(ev => ev.id === e.id);
            if (idx > -1) { const upd = [...prev]; upd[idx] = e; return upd; }
            return [...prev, e];
          });
          if (exit) setIsEditingInSidebar(false); else setSelectedEvent(e);
        }} 
        onDeleteEvent={(id) => {
          setEvents(prev => prev.filter(e => e.id !== id));
          setIsEditingInSidebar(false);
        }} 
        isEditing={isEditingInSidebar} 
        editingEvent={selectedEvent} 
        onCancelEdit={() => setIsEditingInSidebar(false)} 
        onLeaveFamily={() => {}}
        onEditEvent={(e) => { setSelectedEvent(e); setIsEditingInSidebar(true); setIsSidebarOpen(true); }}
      />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <header className="px-6 py-2 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 z-20">
          <CalendarHeader currentDate={currentDate} viewMode={viewMode} onViewModeChange={setViewMode} onPrev={() => navigate('prev')} onNext={() => navigate('next')} onToday={() => setCurrentDate(new Date())} currentTheme={primaryColor} family={families[0] || {id:'', name:'', role:'none', shareCode:'', members:[]}} isSidebarOpen={isSidebarOpen} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} isRightChatOpen={isRightChatOpen} onToggleRightChat={() => setIsRightChatOpen(!isRightChatOpen)} />
        </header>
        <main className="flex-1 overflow-hidden bg-white dark:bg-slate-900 shadow-2xl transition-colors duration-500">
             {renderView()}
        </main>
      </div>
      <RightChatSidebar isOpen={isRightChatOpen} onToggle={() => setIsRightChatOpen(!isRightChatOpen)} events={events} tags={tags} onOpenEvent={(id) => { const e = events.find(ev => ev.id === id); if (e) { setSelectedEvent(e); setIsEditingInSidebar(true); setIsSidebarOpen(true); } }} />
      <TagManagementModal 
        isOpen={isTagModalOpen} onClose={() => setIsTagModalOpen(false)} 
        currentTheme={primaryColor} 
        onThemeChange={(theme) => setCalendars(prev => prev.map(c => activeCalendarIds.includes(c.id) ? { ...c, color: theme } : c))} 
        themeMode={themeMode} onThemeModeChange={setThemeMode} 
        currentUser={currentUser} onUserChange={setCurrentUser}
        families={families} onCreateFamily={() => {}} onJoinFamily={() => false} onDeleteFamily={() => {}} onLeaveFamily={() => {}} onUpdateFamilyName={() => {}}
        tags={tags} 
        onSaveTag={(tag) => setTags(prev => {
          const idx = prev.findIndex(t => t.id === tag.id);
          if (idx > -1) { const upd = [...prev]; upd[idx] = tag; return upd; }
          return [...prev, tag];
        })} 
        onDeleteTag={(id) => setTags(prev => prev.filter(t => t.id !== id))} 
        onLogout={() => {setAuth(null); localStorage.removeItem('timenote_auth');}}
      />
      <button onPointerDown={onFabPointerDown} onPointerMove={onFabPointerMove} onPointerUp={onFabPointerUp} className={`fixed w-16 h-16 rounded-full ${getThemeClasses(primaryColor).bg} text-white shadow-2xl flex items-center justify-center z-[100] ring-4 ring-white/10 select-none ${isDraggingFab ? 'scale-110 opacity-70 cursor-grabbing' : 'hover:scale-105 active:scale-95 transition-all cursor-grab'}`} style={{ left: `${fabPos.x}px`, top: `${fabPos.y}px`, touchAction: 'none' }}>
        <Plus size={32} strokeWidth={3} />
      </button>
    </div>
  );
};

export default App;
