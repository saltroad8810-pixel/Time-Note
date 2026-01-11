
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Plus, Home, Users, Folder, Trash2, Cake, ArrowLeft, Clock, Repeat, Check, X,
  AlignLeft, Sparkles, Briefcase, GraduationCap, Heart, ShoppingCart, Coffee,
  Dumbbell, Plane, Music, Gamepad, Code, Camera, Palette, Book, Leaf, Star,
  Car, Smartphone, Sun, Gift, Utensils, Paperclip, FileText, Image as ImageIcon,
  Download, CalendarDays, MessageCircle, Send, User, MapPin, ExternalLink,
  Search, Loader2, ToggleLeft as ToggleOff, ToggleRight as ToggleOn, Settings,
  Smile, Ghost, Rocket, Gamepad2, Zap, GripVertical, ChevronRight
} from 'lucide-react';
import { Calendar, ThemeColor, FamilyState, Tag, CalendarEvent, RecurrenceType, Attachment, EventMessage, FamilyMember } from '../types';
import { getThemeClasses } from '../utils/themeUtils';
import { format, isBefore, parse, addDays, differenceInDays } from 'date-fns';
import { suggestEventDetails, searchLocation } from '../services/geminiService';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: FamilyMember;
  calendars: Calendar[];
  activeCalendarIds: string[];
  onSelectCalendar: (id: string) => void;
  onAddCalendar: (name: string, color: ThemeColor, icon?: string) => void;
  onReorderCalendars: (startIndex: number, endIndex: number) => void;
  onUpdateCalendar: (id: string, name: string, color: ThemeColor, icon?: string) => void;
  onDeleteCalendar: (id: string) => void;
  onOpenSettings: () => void;
  tags: Tag[];
  onSaveTag: (tag: Tag) => void;
  onDeleteTag: (id: string) => void;
  family: FamilyState;
  onLeaveFamily: () => void;
  events: CalendarEvent[];
  onSaveEvent: (event: CalendarEvent, exitEdit?: boolean) => void;
  onDeleteEvent: (id: string) => void;
  onEditEvent: (event: CalendarEvent) => void;
  isEditing?: boolean;
  editingEvent?: CalendarEvent;
  onCancelEdit?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen, onClose, currentUser, calendars, activeCalendarIds, onSelectCalendar,
  onAddCalendar, onReorderCalendars, onOpenSettings, tags, family, events, onSaveEvent, onDeleteEvent, 
  isEditing, editingEvent, onCancelEdit
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'chat'>('details');
  const [isAddingCalendar, setIsAddingCalendar] = useState(false);
  const [newCalendarName, setNewCalendarName] = useState('');
  const [newCalendarColor, setNewCalendarColor] = useState<ThemeColor>('indigo');

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [editTagId, setEditTagId] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editLocationUri, setEditLocationUri] = useState('');
  const [editCalendarIds, setEditCalendarIds] = useState<string[]>([]);
  const [editRecurrence, setEditRecurrence] = useState<RecurrenceType>('none');
  const [editAttachments, setEditAttachments] = useState<Attachment[]>([]);
  const [editMessages, setEditMessages] = useState<EventMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [autoCloseChat, setAutoCloseChat] = useState(false);
  
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [locationOptions, setLocationOptions] = useState<{title: string, uri: string}[]>([]);
  const [isLocationConfirmed, setIsLocationConfirmed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeTab, editMessages]);

  useEffect(() => {
    if (editingEvent) {
      setEditTitle(editingEvent.title);
      setEditDate(editingEvent.date);
      setEditEndDate(editingEvent.endDate || editingEvent.date);
      setEditStartTime(editingEvent.startTime || '09:00');
      setEditEndTime(editingEvent.endTime || '10:00');
      setEditTagId(editingEvent.tagId || (tags[0]?.id || ''));
      setEditDesc(editingEvent.description);
      setEditLocation(editingEvent.location || '');
      setEditLocationUri(editingEvent.locationUri || '');
      setEditCalendarIds(editingEvent.calendarIds || []);
      setEditRecurrence(editingEvent.recurrence || 'none');
      setEditAttachments(editingEvent.attachments || []);
      setEditMessages(editingEvent.messages || []);
      setIsLocationConfirmed(!!editingEvent.locationUri);
      setLocationOptions([]);
    }
  }, [editingEvent, tags, isOpen]);

  const handleLocationSearch = async () => {
    if (!editLocation.trim()) return;
    setIsSearchingLocation(true);
    setLocationOptions([]);
    try {
      const options = await searchLocation(editLocation);
      if (options && options.length > 0) {
        setLocationOptions(options);
        setIsLocationConfirmed(false);
      }
    } catch (e) {} finally { setIsSearchingLocation(false); }
  };

  const selectLocation = (opt: {title: string, uri: string}) => {
    setEditLocation(opt.title);
    setEditLocationUri(opt.uri);
    setIsLocationConfirmed(true);
    setLocationOptions([]);
  };

  const handleSmartSuggest = async () => {
    if (!editTitle && !editDesc) return;
    setIsSuggesting(true);
    const res = await suggestEventDetails(editTitle || editDesc, tags);
    if (res) {
      setEditTitle(res.title);
      setEditDesc(res.description);
      if (res.tagId) setEditTagId(res.tagId);
    }
    setIsSuggesting(false);
  };

  const handleSave = () => {
    if (!editTitle.trim()) return;
    const finalEndDate = isBefore(parse(editEndDate, 'yyyy-MM-dd', new Date()), parse(editDate, 'yyyy-MM-dd', new Date())) ? editDate : editEndDate;
    onSaveEvent({
      id: editingEvent?.id || Math.random().toString(36).substr(2, 9),
      title: editTitle, date: editDate, endDate: finalEndDate, startTime: editStartTime, endTime: editEndTime,
      tagId: editTagId, description: editDesc, location: editLocation, locationUri: editLocationUri,
      calendarIds: editCalendarIds.length > 0 ? editCalendarIds : ['personal'],
      recurrence: editRecurrence, attachments: editAttachments, messages: editMessages
    }, true);
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const msg: EventMessage = {
      id: Date.now().toString(), senderId: currentUser.id, senderName: currentUser.name,
      text: chatInput, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      readBy: [currentUser.id]
    };
    const updated = [...editMessages, msg];
    setEditMessages(updated);
    setChatInput('');
    onSaveEvent({ ...editingEvent!, messages: updated }, autoCloseChat);
  };

  const onDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    const target = e.currentTarget as HTMLElement;
    setTimeout(() => { target.style.opacity = '0.5'; target.style.transform = 'scale(1.02)'; }, 0);
  };

  const onDragEnd = (e: React.DragEvent) => {
    const target = e.currentTarget as HTMLElement;
    target.style.opacity = '1';
    target.style.transform = 'scale(1)';
    setDraggedId(null);
    setDragOverId(null);
  };

  const onDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (id !== draggedId) setDragOverId(id);
  };

  const onDrop = (e: React.DragEvent, dropId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === dropId) return;
    const startIndex = calendars.findIndex(c => c.id === draggedId);
    const endIndex = calendars.findIndex(c => c.id === dropId);
    if (startIndex !== -1 && endIndex !== -1) {
      onReorderCalendars(startIndex, endIndex);
    }
  };

  const getIcon = (name?: string, size = 18) => {
    const icons: any = { Home, Users, Briefcase, GraduationCap, Heart, ShoppingCart, Coffee, Dumbbell, Plane, Music, Gamepad, Code, Camera, Palette, Book, Leaf, Star, Car, Smartphone, Sun, Gift, Utensils, Folder, Cake };
    const Icon = icons[name || 'Folder'] || Folder;
    return <Icon size={size} />;
  };

  const renderAvatar = (avatar: string | undefined, size = 16) => {
    if (!avatar) return <User size={size} />;
    if (avatar.startsWith('data:image')) {
      return <img src={avatar} className="w-full h-full object-cover rounded-full" alt="Profile" />;
    }
    const icons: any = { User, Smile, Ghost, Heart, Rocket, Gamepad2, Coffee, Camera, Sparkles, Zap };
    const Icon = icons[avatar] || User;
    return <Icon size={size} />;
  };

  const currentPrimaryColor = calendars.find(c => activeCalendarIds.includes(c.id))?.color || 'indigo';
  const t = getThemeClasses(currentPrimaryColor);

  return (
    <aside className={`h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-500 ease-in-out z-40 relative flex flex-col overflow-hidden shrink-0 ${isOpen ? 'w-80 p-6' : 'w-0 opacity-0 pointer-events-none'}`}>
      <div className="flex items-center gap-3 mb-8 shrink-0">
        <div className={`w-10 h-10 ${t.bg} rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/10`}>
          <CalendarDays size={22} className="text-white" />
        </div>
        <div>
          <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tighter leading-none">Time Note</h2>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">Calendar App</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {isEditing ? (
          <div className="flex flex-col space-y-6 animate-in slide-in-from-left-4 duration-500 pb-10">
            <button onClick={onCancelEdit} className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 dark:text-slate-600 hover:text-slate-800 dark:hover:text-slate-200 uppercase transition-colors">
              <ArrowLeft size={14} /> 戻る
            </button>
            <div className="flex bg-slate-100 dark:bg-slate-950 rounded-xl p-1 shrink-0 border border-slate-200 dark:border-slate-800">
              <button onClick={() => setActiveTab('details')} className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'details' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm' : 'text-slate-400 dark:text-slate-600'}`}>詳細</button>
              <button onClick={() => setActiveTab('chat')} className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeTab === 'chat' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm' : 'text-slate-400 dark:text-slate-600'}`}>チャット</button>
            </div>

            {activeTab === 'details' ? (
              <div className="space-y-5 px-1">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">保存先</label>
                  <div className="flex flex-wrap gap-2">
                    {calendars.filter(c => c.id !== 'birthday').map(c => (
                      <button key={c.id} onClick={() => setEditCalendarIds(prev => prev.includes(c.id) ? (prev.length > 1 ? prev.filter(id => id !== c.id) : prev) : [...prev, c.id])} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all ${editCalendarIds.includes(c.id) ? `${getThemeClasses(c.color).bg} text-white border-transparent shadow-md` : 'bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'}`}>
                        {getIcon(c.icon, 12)} {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">タイトル</label>
                    <button onClick={handleSmartSuggest} disabled={isSuggesting} className={`text-indigo-500 dark:text-indigo-400 transition-all ${isSuggesting ? 'animate-spin' : 'hover:scale-110 active:scale-90'}`}><Sparkles size={14}/></button>
                  </div>
                  <input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 dark:text-white rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="何をする？" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">場所</label>
                    {editLocationUri && (
                      <a href={editLocationUri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[9px] font-black text-indigo-500 uppercase hover:underline">
                        <ExternalLink size={10} /> Mapsで開く
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <input value={editLocation} onChange={e => {setEditLocation(e.target.value); setIsLocationConfirmed(false);}} onKeyDown={e => e.key === 'Enter' && handleLocationSearch()} className={`w-full pl-10 pr-10 py-3 text-sm bg-slate-50 dark:bg-slate-800 border dark:text-white rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 ${isLocationConfirmed ? 'border-emerald-500' : 'border-slate-100 dark:border-slate-700'}`} placeholder="どこで？" />
                    <MapPin size={16} className={`absolute left-3 top-3.5 ${isLocationConfirmed ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-600'}`} />
                    <button onClick={handleLocationSearch} className="absolute right-2 top-2 p-1.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
                      {isSearchingLocation ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                    </button>
                  </div>
                  {locationOptions.length > 0 && (
                    <div className="mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-1 z-50">
                      {locationOptions.map((opt, idx) => (
                        <button key={idx} onClick={() => selectLocation(opt)} className="w-full text-left px-4 py-2.5 text-[11px] font-bold hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between group">
                          <span className="truncate flex-1">{opt.title}</span>
                          <ChevronRight size={12} className="text-slate-300 group-hover:text-indigo-500" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">開始日</label>
                    <input type="date" value={editDate} onChange={e => {
                      const oldDiff = differenceInDays(parse(editEndDate, 'yyyy-MM-dd', new Date()), parse(editDate, 'yyyy-MM-dd', new Date()));
                      setEditDate(e.target.value);
                      if (oldDiff >= 0) {
                        const newEnd = addDays(parse(e.target.value, 'yyyy-MM-dd', new Date()), oldDiff);
                        setEditEndDate(format(newEnd, 'yyyy-MM-dd'));
                      }
                    }} className="w-full px-3 py-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 dark:text-white rounded-2xl outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">終了日</label>
                    <input type="date" value={editEndDate} onChange={e => setEditEndDate(e.target.value)} className={`w-full px-3 py-3 text-xs bg-slate-50 dark:bg-slate-800 border dark:text-white rounded-2xl outline-none ${isBefore(parse(editEndDate, 'yyyy-MM-dd', new Date()), parse(editDate, 'yyyy-MM-dd', new Date())) ? 'border-rose-500' : 'border-slate-100 dark:border-slate-700'}`} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">メモ</label>
                  <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={3} placeholder="詳細を記入..." className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 dark:text-white rounded-2xl resize-none outline-none" />
                </div>

                <div className="flex gap-2 pt-4 sticky bottom-0 bg-white dark:bg-slate-900 py-4 transition-colors duration-500">
                  <button onClick={handleSave} className="flex-1 py-4 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl text-sm font-black shadow-xl hover:bg-indigo-700 active:scale-95 transition-all">保存</button>
                  {editingEvent?.id && (
                    <button onClick={() => onDeleteEvent(editingEvent.id)} className="p-4 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 hover:text-red-500 rounded-2xl transition-all"><Trash2 size={20}/></button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 px-1 py-2 bg-slate-50/50 dark:bg-slate-950/20 rounded-3xl mb-4 transition-colors">
                  {editMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full opacity-20 gap-3">
                      <MessageCircle size={48} className="text-slate-300 dark:text-slate-700" /><p className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-600">会話がありません</p>
                    </div>
                  ) : (
                    editMessages.map(msg => {
                      const isMine = msg.senderId === currentUser.id;
                      return (
                        <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                          <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-[11px] font-bold shadow-sm ${isMine ? `${t.bg} text-white rounded-tr-none` : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700 rounded-tl-none'}`}>
                            {msg.text}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>
                <div className="relative">
                  <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendChat()} className="w-full pl-4 pr-12 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-2xl text-[11px] font-bold outline-none" placeholder="メッセージ..." />
                  <button onClick={handleSendChat} disabled={!chatInput.trim()} className="absolute right-1.5 top-1.5 p-2.5 bg-indigo-600 text-white rounded-xl shadow-md disabled:opacity-30 transition-all active:scale-90"><Send size={18} /></button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8 flex flex-col h-full animate-in fade-in duration-500">
            <section className="flex-1 overflow-y-auto no-scrollbar">
              <div className="flex items-center justify-between px-2 mb-4">
                <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">カレンダー</h3>
                <button onClick={() => setIsAddingCalendar(!isAddingCalendar)} className={`p-1.5 rounded-lg transition-all active:scale-125 ${isAddingCalendar ? 'bg-red-50 text-red-500' : 'text-slate-400 dark:text-slate-600 hover:text-indigo-600 dark:hover:text-indigo-400'}`}><Plus size={18}/></button>
              </div>

              {isAddingCalendar && (
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl mb-4 space-y-4 animate-in slide-in-from-top-2">
                  <input value={newCalendarName} onChange={e => setNewCalendarName(e.target.value)} placeholder="カレンダー名" className="w-full px-3 py-2 text-sm font-bold bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 dark:text-white rounded-xl outline-none" />
                  <button onClick={() => { onAddCalendar(newCalendarName, newCalendarColor); setIsAddingCalendar(false); setNewCalendarName(''); }} className="w-full py-3 bg-indigo-600 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-500/10 transition-all active:scale-95">追加</button>
                </div>
              )}

              <div className="space-y-2">
                {calendars.filter(c => c.id !== 'birthday').map((cal) => {
                  const ct = getThemeClasses(cal.color);
                  const active = activeCalendarIds.includes(cal.id);
                  const isBeingDragged = draggedId === cal.id;
                  const isDragOver = dragOverId === cal.id;

                  return (
                    <div 
                      key={cal.id} 
                      draggable 
                      onDragStart={(e) => onDragStart(e, cal.id)}
                      onDragEnd={onDragEnd}
                      onDragOver={(e) => onDragOver(e, cal.id)}
                      onDrop={(e) => onDrop(e, cal.id)}
                      className={`relative group transition-all duration-200 select-none ${isDragOver ? 'pt-6' : ''}`}
                    >
                      {isDragOver && <div className="absolute top-2 left-0 right-0 h-1 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />}
                      <div 
                        onClick={() => onSelectCalendar(cal.id)} 
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                          active 
                            ? `${ct.bgLight} dark:bg-slate-800 ${ct.text} shadow-sm border border-slate-100 dark:border-slate-700` 
                            : 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        } ${isBeingDragged ? 'opacity-20 scale-95 grayscale' : 'opacity-100 shadow-none'}`}
                      >
                        <GripVertical size={14} className="text-slate-300 dark:text-slate-700 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing shrink-0" />
                        {getIcon(cal.icon)}
                        <span className="truncate flex-1 text-left">{cal.name}</span>
                        {active && <Check size={16}/>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border-2 border-white dark:border-slate-800 shadow-sm overflow-hidden shrink-0">
                  {renderAvatar(currentUser.avatar, 18)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[8px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">ログイン中</p>
                  <p className="text-xs font-black text-slate-800 dark:text-slate-100 truncate">{currentUser.name}</p>
                </div>
                <button 
                  onClick={onOpenSettings}
                  className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 rounded-xl transition-all"
                >
                  <Settings size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
