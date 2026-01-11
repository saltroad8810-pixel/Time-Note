
import React, { useState } from 'react';
import { CalendarDays, Lock, User, ArrowRight, Loader2, Sparkles, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (name: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);

  const checkUserStatus = (userName: string) => {
    const usersData = localStorage.getItem('timenote_users_registry');
    const users = usersData ? JSON.parse(usersData) : {};
    setIsNewUser(!users[userName]);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !password.trim()) {
      setError('全ての項目を入力してください');
      return;
    }
    
    setIsSubmitting(true);
    setError('');

    setTimeout(() => {
      const usersData = localStorage.getItem('timenote_users_registry');
      const users = usersData ? JSON.parse(usersData) : {};
      
      if (users[name]) {
        // 既存ユーザー：パスワードチェック
        if (users[name] === password) {
          onLogin(name);
        } else {
          setError('パスワードが正しくありません。');
          setIsSubmitting(false);
        }
      } else {
        // 新規ユーザー：登録
        users[name] = password;
        localStorage.setItem('timenote_users_registry', JSON.stringify(users));
        onLogin(name);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 relative overflow-hidden transition-colors duration-700">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-rose-500/10 rounded-full blur-[120px] animate-pulse" style={{animationDelay: '1s'}} />

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-700">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl p-8 sm:p-10 rounded-[2.5rem] shadow-2xl border border-white/20 dark:border-slate-800">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 mb-6 group hover:rotate-6 transition-transform">
              <CalendarDays size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter mb-2">Time Note</h1>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">
              大切な時間を記録し、美しく整理する
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest ml-1">お名前</label>
              <div className="relative group">
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => { setName(e.target.value); checkUserStatus(e.target.value); }}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 dark:text-white font-bold transition-all"
                  placeholder="ユーザー名"
                />
                <User size={20} className="absolute left-4 top-4 text-slate-300 dark:text-slate-600 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              {name && (
                <p className={`text-[9px] font-black uppercase tracking-wider ml-1 ${isNewUser ? 'text-emerald-500' : 'text-indigo-500'}`}>
                  {isNewUser ? '✨ 新規登録として受け付けます' : '🔑 おかえりなさい！パスワードを入力してください'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest ml-1">パスワード</label>
              <div className="relative group">
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 dark:text-white font-bold transition-all"
                  placeholder="パスワード"
                />
                <Lock size={20} className="absolute left-4 top-4 text-slate-300 dark:text-slate-600 group-focus-within:text-indigo-500 transition-colors" />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900 rounded-xl animate-in shake duration-300">
                <AlertCircle size={14} className="text-rose-500 shrink-0" />
                <p className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                  {error}
                </p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-sm font-black shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50"
            >
              {isSubmitting ? (
                <><Loader2 size={18} className="animate-spin" /> 認証中...</>
              ) : (
                <>{isNewUser ? '新規登録して入室' : '入室する'} <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <div className="mt-10 flex items-center justify-center gap-2">
            <Sparkles size={14} className="text-indigo-400" />
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">
              データはブラウザに安全に保存されます
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
