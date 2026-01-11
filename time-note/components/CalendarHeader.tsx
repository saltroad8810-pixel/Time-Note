
import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List, Play, Sparkles, LayoutGrid, Columns, Square, CalendarDays, ChevronDown, Check } from 'lucide-react';
import { MONTHS } from '../constants';
import { ThemeColor, ViewMode, FamilyState } from '../types';
import { getThemeClasses } from '../utils/themeUtils';

interface CalendarHeaderProps {
  currentDate: Date;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  currentTheme: ThemeColor;
  family: FamilyState;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isRightChatOpen: boolean;
  onToggleRightChat: () => void;
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentDate, viewMode, onViewModeChange, onPrev, onNext, onToday, 
  currentTheme, isSidebarOpen, onToggleSidebar, 
  isRightChatOpen, onToggleRightChat
}) => {
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const t = getThemeClasses(currentTheme);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsViewMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getTitle = () => {
    const year = currentDate.getFullYear();
    const month = MONTHS[currentDate.getMonth()];
    const day = currentDate.getDate();
    return viewMode === 'day' ? `${year}年 ${month}${day}日` : viewMode === 'year' ? `${year}年` : `${year}年 ${month}`;
  };

  const views: { id: ViewMode; icon: any; label: string }[] = [
    { id: 'day', icon: Square, label: '日' },
    { id: 'week', icon: Columns, label: '週' },
    { id: 'month', icon: CalendarIcon, label: '月' },
    { id: 'year', icon: LayoutGrid, label: '年' },
    { id: 'list', icon: List, label: 'リスト' },
  ];

  const currentView = views.find(v => v.id === viewMode) || views[2];

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4 w-full h-auto sm:h-14 bg-transparent py-1 sm:py-0 transition-all duration-500">
      
      {/* Row 1 (モバイルでは上段、PCでは左側) */}
      <div className="flex items-center justify-between sm:justify-start gap-3 sm:pr-4 sm:border-r border-slate-100 dark:border-slate-800 h-10 sm:h-8 shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onToggleSidebar} className={`p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all ${!isSidebarOpen ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>
            <Play size={14} className={`${isSidebarOpen ? 'rotate-180' : ''} fill-current transition-transform duration-300`} />
          </button>
          <div onClick={onToday} className="flex items-center gap-2 cursor-pointer group active:scale-95 transition-all">
            <div className={`w-7 h-7 sm:w-8 sm:h-8 ${t.bg} rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform`}><CalendarDays size={16} className="text-white" /></div>
            <span className="text-xs sm:text-base font-black text-slate-800 dark:text-slate-100 tracking-tighter">Time Note</span>
          </div>
        </div>

        {/* モバイル専用: 右側アクション */}
        <div className="flex sm:hidden items-center gap-2">
          <div className="relative" ref={menuRef}>
            <button onClick={() => setIsViewMenuOpen(!isViewMenuOpen)} className="w-9 h-9 flex items-center justify-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
              <currentView.icon size={14} className={t.text} />
            </button>
            {isViewMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-32 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl py-2 z-[100]">
                {views.map(mode => (
                  <button key={mode.id} onClick={() => { onViewModeChange(mode.id); setIsViewMenuOpen(false); }} className={`w-full flex items-center justify-between px-4 py-3 text-[10px] font-bold ${viewMode === mode.id ? `${t.bgLight} dark:bg-slate-800 ${t.text}` : 'text-slate-500'}`}>
                    <div className="flex items-center gap-2"><mode.icon size={12} />{mode.label}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={onToggleRightChat} className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${isRightChatOpen ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/40' : 'text-slate-400 bg-slate-100 dark:bg-slate-800'}`}><Sparkles size={14}/></button>
        </div>
      </div>

      {/* Row 2 (モバイルでは下段、PCでは中央〜右) */}
      <div className="flex items-center justify-between flex-1 min-w-0 gap-2">
        <div className="flex items-center gap-2 sm:flex-1 min-w-0">
          <h1 className="text-sm sm:text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight sm:ml-2 truncate whitespace-nowrap">{getTitle()}</h1>
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 rounded-xl p-0.5 sm:ml-4 shrink-0 border border-slate-200 dark:border-slate-700">
            <button onClick={onPrev} className="p-1 sm:p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all text-slate-600 dark:text-slate-400"><ChevronLeft size={14}/></button>
            <button onClick={onToday} className="px-2 sm:px-3 text-[8px] sm:text-[9px] font-black uppercase text-slate-400 dark:text-slate-500">今日</button>
            <button onClick={onNext} className="p-1 sm:p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all text-slate-600 dark:text-slate-400"><ChevronRight size={14}/></button>
          </div>
        </div>

        {/* PC専用: アクションボタン */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setIsViewMenuOpen(!isViewMenuOpen)}
              className={`flex items-center gap-2 pl-3 pr-2 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isViewMenuOpen ? 'ring-2 ring-indigo-500/20 border-indigo-500/50' : ''}`}
            >
              <currentView.icon size={14} className={t.text} />
              <span className="text-slate-700 dark:text-slate-200">{currentView.label}</span>
              <ChevronDown size={14} className={`text-slate-400 transition-transform ${isViewMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {isViewMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl py-2 z-[100] animate-in fade-in zoom-in duration-200">
                {views.map(mode => (
                  <button key={mode.id} onClick={() => { onViewModeChange(mode.id); setIsViewMenuOpen(false); }} className={`w-full flex items-center justify-between px-4 py-2 text-[10px] font-bold transition-all ${viewMode === mode.id ? `${t.bgLight} dark:bg-slate-800 ${t.text}` : 'text-slate-500 hover:bg-slate-50'}`}>
                    <div className="flex items-center gap-2"><mode.icon size={14} />{mode.label}</div>
                    {viewMode === mode.id && <Check size={12} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={onToggleRightChat} className={`p-2 rounded-xl transition-all ${isRightChatOpen ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/40' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}><Sparkles size={16}/></button>
        </div>
      </div>
    </div>
  );
};

export default CalendarHeader;
