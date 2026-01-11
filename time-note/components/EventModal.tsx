
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CalendarEvent, Tag, Attachment, ThemeColor, Calendar } from '../types';
import { X, Paperclip, FileText, Image as ImageIcon, Trash2, Sparkles, Download, Clock, Copy, Home, Users, Folder, AlignLeft, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { suggestEventDetails, analyzeAttachment } from '../services/geminiService';
import { getThemeClasses } from '../utils/themeUtils';
import { isBefore, parse, format, addDays, differenceInDays } from 'date-fns';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
  onDelete?: (id: string) => void;
  initialDate?: string;
  initialTime?: string;
  existingEvent?: CalendarEvent;
  calendarId: string;
  calendars: Calendar[];
  tags: Tag[];
  currentTheme: ThemeColor;
}

const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialDate,
  initialTime,
  existingEvent,
  calendarId,
  calendars,
  tags,
  currentTheme
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [tagId, setTagId] = useState(tags[0]?.id || '');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [targetCalendarId, setTargetCalendarId] = useState(calendarId);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiHighlight, setAiHighlight] = useState(false);
  const [aiMemoHighlight, setAiMemoHighlight] = useState(false);
  const [aiAnalysisSuccess, setAiAnalysisSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = getThemeClasses(currentTheme);

  useEffect(() => {
    if (existingEvent) {
      setTitle(existingEvent.title);
      setDescription(existingEvent.description);
      setDate(existingEvent.date);
      setEndDate(existingEvent.endDate || existingEvent.date);
      setStartTime(existingEvent.startTime || '09:00');
      setEndTime(existingEvent.endTime || '10:00');
      setTagId(existingEvent.tagId);
      setAttachments(existingEvent.attachments);
      setTargetCalendarId(existingEvent.calendarIds?.[0] || '');
    } else if (initialDate) {
      setTitle('');
      setDescription('');
      setDate(initialDate);
      setEndDate(initialDate);
      const sTime = initialTime || '09:00';
      setStartTime(sTime);
      const [h, m] = sTime.split(':').map(Number);
      const nextH = (h + 1) % 24;
      setEndTime(`${String(nextH).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      setTagId(tags[0]?.id || '');
      setAttachments([]);
      setTargetCalendarId(calendarId);
    }
  }, [existingEvent, initialDate, initialTime, tags, calendarId, isOpen]);

  const handleAutoSuggestAll = useCallback(async () => {
    if (!title.trim() || title.length < 3 || isAnalyzing) return;
    const suggestion = await suggestEventDetails(title, tags);
    if (suggestion) {
      if (suggestion.tagId && tags.some(tag => tag.id === suggestion.tagId)) {
        setTagId(suggestion.tagId);
        setAiHighlight(true);
        setTimeout(() => setAiHighlight(false), 2000);
      }
      if (suggestion.description && (!description || description.length < 5)) {
        setDescription(suggestion.description);
        setAiMemoHighlight(true);
        setTimeout(() => setAiMemoHighlight(false), 2000);
      }
    }
  }, [title, tags, description, isAnalyzing]);

  useEffect(() => {
    if (!isOpen || !title.trim()) return;
    const timer = setTimeout(() => {
      handleAutoSuggestAll();
    }, 2000);
    return () => clearTimeout(timer);
  }, [title, isOpen, handleAutoSuggestAll]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const newAttachment: Attachment = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type,
          data: base64String,
        };
        setAttachments(prev => [...prev, newAttachment]);

        if (file.type.startsWith('image/')) {
          handleImageAnalysis(base64String, file.type);
        }
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageAnalysis = async (base64: string, mimeType: string) => {
    setIsAnalyzing(true);
    const suggestion = await analyzeAttachment(base64, mimeType, tags);
    if (suggestion) {
      if (suggestion.title) setTitle(suggestion.title);
      if (suggestion.date) {
        setDate(suggestion.date);
        setEndDate(suggestion.date);
      }
      if (suggestion.startTime) setStartTime(suggestion.startTime);
      if (suggestion.endTime) setEndTime(suggestion.endTime);
      if (suggestion.description) setDescription(suggestion.description);
      if (suggestion.tagId) setTagId(suggestion.tagId);
      
      setAiAnalysisSuccess(true);
      setTimeout(() => setAiAnalysisSuccess(false), 4000);
    }
    setIsAnalyzing(false);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const openAttachment = (att: Attachment) => {
    const link = document.createElement('a');
    link.href = att.data;
    link.download = att.name;
    link.click();
  };

  const handleSmartSuggest = async () => {
    if (!title && !description) return;
    setIsSuggesting(true);
    const suggestion = await suggestEventDetails(title || description, tags);
    if (suggestion) {
      setTitle(suggestion.title);
      setDescription(suggestion.description);
      if (suggestion.tagId && tags.some(tag => tag.id === suggestion.tagId)) {
        setTagId(suggestion.tagId);
        setAiHighlight(true);
        setTimeout(() => setAiHighlight(false), 2000);
      }
      setAiMemoHighlight(true);
      setTimeout(() => setAiMemoHighlight(false), 2000);
    }
    setIsSuggesting(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalEndDate = isBefore(parse(endDate, 'yyyy-MM-dd', new Date()), parse(date, 'yyyy-MM-dd', new Date())) 
      ? date 
      : endDate;

    onSave({
      id: existingEvent?.id || Math.random().toString(36).substr(2, 9),
      calendarIds: [targetCalendarId],
      title,
      description,
      date,
      endDate: finalEndDate,
      startTime,
      endTime,
      tagId,
      attachments
    });
    onClose();
  };

  const getCalendarIcon = (type: string) => {
    if (type === 'personal') return <Home size={14} />;
    if (type === 'family') return <Users size={14} />;
    return <Folder size={14} />;
  };

  const handleStartDateChange = (newDate: string) => {
    const start = parse(date, 'yyyy-MM-dd', new Date());
    const end = parse(endDate, 'yyyy-MM-dd', new Date());
    const diff = differenceInDays(end, start);
    
    setDate(newDate);
    if (diff >= 0) {
      const newEnd = addDays(parse(newDate, 'yyyy-MM-dd', new Date()), diff);
      setEndDate(format(newEnd, 'yyyy-MM-dd'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 transition-all">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-200 dark:border-slate-800 transition-colors">
        <div className="flex items-center justify-between p-6 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              {existingEvent ? '予定を編集' : '予定を追加'}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              {isAnalyzing ? (
                <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-bold animate-pulse">
                  <Loader2 size={14} className="animate-spin" /> AIがファイルを解析中...
                </div>
              ) : aiAnalysisSuccess ? (
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
                  <Sparkles size={14} /> AIが情報を自動入力しました
                </div>
              ) : (
                <p className="text-sm text-slate-500 font-medium">画像から情報を読み取ることができます</p>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-slate-200/50 text-slate-400 hover:text-slate-600 rounded-full transition-all">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">保存先カレンダー</label>
              <div className="flex flex-wrap gap-2">
                {calendars.map(cal => {
                  const active = targetCalendarId === cal.id;
                  const ct = getThemeClasses(cal.color);
                  return (
                    <button
                      key={cal.id}
                      type="button"
                      onClick={() => setTargetCalendarId(cal.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                        active 
                          ? `${ct.bg} text-white shadow-md border-transparent` 
                          : `bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-slate-700 hover:border-slate-300`
                      }`}
                    >
                      {getCalendarIcon(cal.type)}
                      {cal.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">タイトル</label>
              <div className="relative group">
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 ${t.ring} focus:bg-white dark:focus:bg-slate-700 transition-all outline-none dark:text-white font-bold placeholder:text-slate-300 shadow-sm ${isAnalyzing ? 'opacity-50' : ''}`}
                  placeholder="例：出張、旅行、打ち合わせ"
                />
                <button
                  type="button"
                  onClick={handleSmartSuggest}
                  disabled={isSuggesting || isAnalyzing}
                  className={`absolute right-3 top-2.5 p-2 ${t.text} hover:${t.bgLight} rounded-lg transition-colors group-hover:scale-105 active:scale-95`}
                  title="AIで詳細をすべて再生成"
                >
                  <Sparkles size={18} className={isSuggesting ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">期間設定</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-inner">
              <div className="space-y-2">
                <span className="text-[10px] font-black text-slate-400 uppercase ml-1">開始日</span>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="w-full px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm dark:text-white"
                />
              </div>
              <div className="space-y-2">
                <span className="text-[10px] font-black text-slate-400 uppercase ml-1">終了日</span>
                <input
                  required
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={`w-full px-4 py-2 bg-white dark:bg-slate-700 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm dark:text-white ${isBefore(parse(endDate, 'yyyy-MM-dd', new Date()), parse(date, 'yyyy-MM-dd', new Date())) ? 'border-rose-300 text-rose-500' : 'border-slate-200 dark:border-slate-600'}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                タグカテゴリ 
                {aiHighlight && <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full animate-bounce">AI自動選択</span>}
              </label>
              <select
                value={tagId}
                onChange={(e) => setTagId(e.target.value)}
                className={`w-full px-5 py-3 bg-slate-50 dark:bg-slate-800 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-700 transition-all shadow-sm font-bold dark:text-white ${aiHighlight ? 'border-indigo-400 ring-2 ring-indigo-50' : 'border-slate-200 dark:border-slate-700'}`}
              >
                {tags.map(tag => (
                  <option key={tag.id} value={tag.id}>{tag.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">時間（任意）</label>
              <div className="flex items-center gap-2">
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-xs font-bold dark:text-white" />
                <span className="text-slate-300">〜</span>
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-xs font-bold dark:text-white" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">メモ</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-700 transition-all shadow-sm resize-none font-bold dark:text-white placeholder:text-slate-300"
              placeholder="詳細を入力してください..."
            />
          </div>

          <div className="flex items-center justify-between pt-6 gap-4">
            {existingEvent && onDelete && (
              <button
                type="button"
                onClick={() => { onDelete(existingEvent.id); onClose(); }}
                className="flex items-center gap-2 px-5 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all font-bold group"
              >
                <Trash2 size={20} className="group-hover:rotate-12 transition-transform" />
                削除
              </button>
            )}
            <div className="flex gap-3 ml-auto">
              <button type="button" onClick={onClose} className="px-8 py-3 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all font-bold">キャンセル</button>
              <button type="submit" disabled={isAnalyzing} className={`px-10 py-3 ${t.bg} text-white rounded-xl ${t.bgHover} shadow-xl font-bold hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50`}>保存する</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;
