
import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  MessageSquare, 
  Send, 
  Sparkles, 
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ToggleLeft as ToggleOff,
  ToggleRight as ToggleOn,
  Power
} from 'lucide-react';
import { CalendarEvent, Tag, ChatMessage } from '../types';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { ja } from 'date-fns/locale';
import { chatWithGemini } from '../services/geminiService';

interface RightChatSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  events: CalendarEvent[];
  tags: Tag[];
  onOpenEvent: (id: string) => void;
}

const RightChatSidebar: React.FC<RightChatSidebarProps> = ({
  isOpen,
  onToggle,
  events,
  tags,
  onOpenEvent
}) => {
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'assistant', content: '予定の確認や今週のまとめ、忙しさの分析などをお手伝いします。「今週をまとめて」と聞いてみてください。' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [autoClose, setAutoClose] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isTyping) return;

    const userMsgId = Date.now().toString();
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: chatInput,
      isRead: false
    };

    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === userMsgId ? { ...m, isRead: true } : m));
    }, 500);

    if (autoClose) {
      setTimeout(() => onToggle(), 300);
    }

    try {
      const now = new Date();
      const weekStart = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const weekEnd = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');

      const systemPrompt = `
あなたはカレンダーアプリ「Time Note」の非常に有能でスマートなAIアシスタントです。
ユーザーのカレンダーデータを分析し、質問に答えてください。

【現在の情報】
現在時刻: ${format(now, 'yyyy年MM月dd日(E) HH:mm', { locale: ja })}
今週の範囲: ${weekStart} 〜 ${weekEnd}
登録されている予定(JSON): ${JSON.stringify(events)}
タグ定義(JSON): ${JSON.stringify(tags)}

【回答のガイドライン】
1. 予定の検索だけでなく、傾向分析やまとめ（サマリー）も行ってください。
2. 回答は簡潔かつ構造的に。
3. 関連する予定がある場合は、必ず relatedEventIds にそのIDを含めてください。
`;

      const responseData = await chatWithGemini(chatInput, systemPrompt);
      
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseData.answer,
        relatedEventIds: responseData.relatedEventIds
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: '申し訳ありません。回答の生成中にエラーが発生しました。時間を置いて再度お試しください。'
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const getTagColor = (id: string) => tags.find(t => t.id === id)?.color || '#94a3b8';

  return (
    <div 
      className={`h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 transition-all duration-500 ease-in-out flex flex-col z-40 relative overflow-hidden flex-shrink-0 ${
        isOpen ? 'w-80 shadow-2xl' : 'w-0 opacity-0 pointer-events-none'
      }`}
    >
      <div className={`w-80 flex flex-col h-full transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
        <div className="p-4 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
              <Sparkles size={16} />
            </div>
            <span className="text-sm font-black text-slate-800 dark:text-slate-100 tracking-tight">AI アシスタント</span>
          </div>
          <button onClick={onToggle} className="p-2 text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors">
             <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/20">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[95%] p-3.5 rounded-2xl text-[11px] font-bold leading-relaxed shadow-sm whitespace-pre-wrap ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 dark:bg-indigo-500 text-white rounded-tr-none' 
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700 rounded-tl-none'
              }`}>
                {msg.content}
                {msg.role === 'user' && msg.isRead && (
                  <div className="flex justify-end mt-1">
                    <span className="text-[7px] font-black uppercase tracking-tighter text-white/60">既読</span>
                  </div>
                )}
              </div>
              
              {msg.relatedEventIds && msg.relatedEventIds.length > 0 && (
                <div className="mt-2 flex flex-col gap-1.5 w-full max-w-[95%] animate-in fade-in slide-in-from-top-2 duration-500">
                  <span className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest pl-1">関連する予定</span>
                  {msg.relatedEventIds.map(eventId => {
                    const event = events.find(e => e.id === eventId);
                    if (!event) return null;
                    return (
                      <button
                        key={eventId}
                        onClick={() => onOpenEvent(eventId)}
                        style={{ backgroundColor: `${getTagColor(event.tagId)}1a`, color: getTagColor(event.tagId), borderColor: `${getTagColor(event.tagId)}4d` }}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[10px] font-black border hover:shadow-md transition-all active:scale-95 bg-white dark:bg-slate-800 group"
                      >
                        <span className="truncate flex-1 text-left">{event.title}</span>
                        <ExternalLink size={10} className="opacity-40 group-hover:opacity-100 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="flex items-start">
              <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-indigo-300 dark:bg-indigo-700 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-300 dark:bg-indigo-700 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-300 dark:bg-indigo-700 rounded-full animate-bounce"></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex-shrink-0 transition-colors duration-500">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[8px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.2em]">送信後に閉じる</span>
            <button 
              onClick={() => setAutoClose(!autoClose)}
              className={`flex items-center gap-1.5 transition-colors ${autoClose ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-300 dark:text-slate-700'}`}
              title={autoClose ? "送信後にサイドバーを閉じます" : "サイドバーを開いたままにします"}
            >
              <span className="text-[9px] font-black">{autoClose ? 'ON' : 'OFF'}</span>
              {autoClose ? <ToggleOn size={20} /> : <ToggleOff size={20} />}
            </button>
          </div>
          <div className="relative flex items-center">
            <input 
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
              placeholder="今週をまとめて"
              className="w-full pl-4 pr-10 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-2xl text-[11px] font-black outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600"
            />
            <button 
              onClick={handleSendMessage}
              disabled={!chatInput.trim() || isTyping}
              className="absolute right-1.5 p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-colors disabled:opacity-30"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="mt-2 text-[8px] text-slate-400 dark:text-slate-600 text-center font-black uppercase tracking-widest">
            Time Note Intelligence
          </p>
        </div>
      </div>
    </div>
  );
};

export default RightChatSidebar;
