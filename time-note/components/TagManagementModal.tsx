
import React, { useState, useRef } from 'react';
import { ThemeColor, FamilyState, Tag, ThemeMode, FamilyMember } from '../types';
import { 
  X, Check, Palette, Users, Tag as TagIcon, Plus, Trash2, Sun, Moon, Zap, User, 
  LogOut, Sparkles, Copy, UserPlus, ShieldCheck, Smile, Ghost, Heart, Rocket, 
  Gamepad2, Coffee, Camera, Image as ImageIcon, Upload, LogOut as LeaveIcon,
  Pencil, Save, RotateCcw
} from 'lucide-react';
import { getThemeClasses } from '../utils/themeUtils';

interface TagManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeColor;
  onThemeChange: (theme: ThemeColor) => void;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  currentUser: FamilyMember;
  onUserChange: (user: FamilyMember) => void;
  families: FamilyState[];
  onCreateFamily: (name: string) => void;
  onJoinFamily: (code: string) => boolean;
  onDeleteFamily: (id: string) => void;
  onLeaveFamily: (id: string) => void;
  onUpdateFamilyName: (id: string, name: string) => void;
  tags: Tag[];
  onSaveTag: (tag: Tag) => void;
  onDeleteTag: (id: string) => void;
  onLogout: () => void;
}

const THEME_COLORS: { label: string; value: ThemeColor }[] = [
  { label: 'インディゴ', value: 'indigo' }, { label: 'ブルー', value: 'blue' }, { label: 'ローズ', value: 'rose' },
  { label: 'エメラルド', value: 'emerald' }, { label: 'アンバー', value: 'amber' }, { label: 'バイオレット', value: 'violet' },
  { label: 'スレート', value: 'slate' }, { label: 'シアン', value: 'cyan' }, { label: 'フクシア', value: 'fuchsia' },
  { label: 'オレンジ', value: 'orange' }, { label: 'ティール', value: 'teal' }, { label: 'ピンク', value: 'pink' },
];

const DEFAULT_AVATARS = [
  'User', 'Smile', 'Ghost', 'Heart', 'Rocket', 'Gamepad2', 'Coffee', 'Camera', 'Sparkles', 'Zap'
];

const TagManagementModal: React.FC<TagManagementModalProps> = ({
  isOpen, onClose, currentTheme, onThemeChange, themeMode, onThemeModeChange,
  currentUser, onUserChange, families, onCreateFamily, onJoinFamily, onDeleteFamily, onLeaveFamily, onUpdateFamilyName, tags, onSaveTag, onDeleteTag, onLogout
}) => {
  const [activeTab, setActiveTab] = useState<'theme' | 'tags' | 'family' | 'account'>('theme');
  
  // Tag editing
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [tagInputName, setTagInputName] = useState('');
  const [tagInputColor, setTagInputColor] = useState('#6366f1');

  // Family editing
  const [editingFamilyId, setEditingFamilyId] = useState<string | null>(null);
  const [familyInputName, setFamilyInputName] = useState('');

  const [familyNameInput, setFamilyNameInput] = useState('');
  const [shareCodeInput, setShareCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tagColorRef = useRef<HTMLInputElement>(null);
  
  const t = getThemeClasses(currentTheme);

  if (!isOpen) return null;

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      onUserChange({ ...currentUser, avatar: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const renderAvatar = (avatar: string | undefined, size = 20) => {
    if (!avatar) return <User size={size} />;
    if (avatar.startsWith('data:image')) {
      return <img src={avatar} className="w-full h-full object-cover rounded-full" alt="Avatar" />;
    }
    const icons: any = { User, Smile, Ghost, Heart, Rocket, Gamepad2, Coffee, Camera, Sparkles, Zap };
    const Icon = icons[avatar] || User;
    return <Icon size={size} />;
  };

  const handleStartEditTag = (tag: Tag) => {
    setEditingTagId(tag.id);
    setTagInputName(tag.name);
    setTagInputColor(tag.color);
  };

  const handleSaveTag = () => {
    if (!tagInputName.trim()) return;
    onSaveTag({
      id: editingTagId || Date.now().toString(),
      name: tagInputName,
      color: tagInputColor
    });
    setEditingTagId(null);
    setTagInputName('');
    setTagInputColor('#6366f1');
  };

  const handleStartEditFamily = (f: FamilyState) => {
    setEditingFamilyId(f.id);
    setFamilyInputName(f.name);
  };

  const handleSaveFamilyName = (id: string) => {
    if (!familyInputName.trim()) return;
    onUpdateFamilyName(id, familyInputName);
    setEditingFamilyId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 transition-all animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800 animate-in zoom-in duration-300">
        <div className="flex items-center justify-between p-6 bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Time Note 設定</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200/50 text-slate-400 rounded-full transition-all"><X size={20}/></button>
        </div>

        <div className="flex border-b border-slate-100 dark:border-slate-800 overflow-x-auto no-scrollbar">
          {[ 
            { id: 'theme', label: '外観', icon: Palette }, 
            { id: 'tags', label: 'タグ', icon: TagIcon }, 
            { id: 'family', label: '共有', icon: Users },
            { id: 'account', label: '私', icon: User } 
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex-1 flex items-center justify-center gap-2 py-4 px-3 text-[10px] font-black border-b-2 uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab.id ? `${t.text} border-current bg-slate-50/30 dark:bg-slate-800/20` : 'text-slate-400 border-transparent hover:text-slate-500'}`}>
              <tab.icon size={14} />{tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-8 min-h-[450px] max-h-[550px] overflow-y-auto no-scrollbar custom-scrollbar transition-colors">
          {activeTab === 'theme' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              <div className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">テーマカラー</h3>
                <div className="grid grid-cols-4 gap-3">
                  {THEME_COLORS.map(color => {
                    const ct = getThemeClasses(color.value);
                    return (
                      <button key={color.value} onClick={() => onThemeChange(color.value)} className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${currentTheme === color.value ? `${ct.bgLight} dark:bg-slate-800 ${ct.border} ring-2 ${ct.ring}` : 'bg-slate-50 dark:bg-slate-900 border-transparent hover:border-slate-100 dark:hover:border-slate-800'}`}>
                        <div className={`w-8 h-8 rounded-full ${ct.bg} shadow-md`} />
                        <span className="text-[9px] font-black text-slate-500 truncate w-full text-center">{color.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">外観モード</h3>
                <div className="flex bg-slate-100 dark:bg-slate-950/50 rounded-2xl p-1 border border-slate-200 dark:border-slate-800">
                  {[ { id: 'light', label: 'ライト', icon: Sun }, { id: 'dark', label: 'ダーク', icon: Moon }, { id: 'auto', label: '自動', icon: Zap } ].map(mode => (
                    <button key={mode.id} onClick={() => onThemeModeChange(mode.id as ThemeMode)} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${themeMode === mode.id ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-md' : 'text-slate-400'}`}>
                      <mode.icon size={14} />{mode.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tags' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="space-y-3">
                <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">
                  {editingTagId ? 'タグを編集' : 'タグを追加'}
                </h3>
                <div className="flex gap-2">
                  <div className="relative flex-1 flex items-center bg-slate-50 dark:bg-slate-800 rounded-2xl px-4 py-2 border border-transparent focus-within:border-indigo-500 shadow-inner transition-all">
                    <input value={tagInputName} onChange={e => setTagInputName(e.target.value)} placeholder="名称を入力..." className="flex-1 bg-transparent dark:text-white outline-none text-sm font-bold py-1" />
                    <button 
                      type="button"
                      onClick={() => tagColorRef.current?.click()}
                      className="w-7 h-7 rounded-full shadow-lg border-2 border-white dark:border-slate-700 flex-shrink-0 ml-2 hover:scale-110 transition-transform" 
                      style={{ backgroundColor: tagInputColor }} 
                    />
                    <input 
                      type="color" 
                      ref={tagColorRef}
                      value={tagInputColor} 
                      onChange={e => setTagInputColor(e.target.value)} 
                      className="invisible absolute w-0 h-0" 
                    />
                  </div>
                  <button onClick={handleSaveTag} className={`p-4 ${t.bg} text-white rounded-2xl shadow-lg active:scale-90 transition-all`}>
                    {editingTagId ? <Save size={20}/> : <Plus size={20}/>}
                  </button>
                  {editingTagId && (
                    <button onClick={() => { setEditingTagId(null); setTagInputName(''); }} className="p-4 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-2xl active:scale-90 transition-all">
                      <RotateCcw size={20} />
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">登録済みタグ</h3>
                <div className="grid grid-cols-1 gap-2">
                  {tags.map(tag => (
                    <div key={tag.id} className={`group flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border transition-all ${editingTagId === tag.id ? 'border-indigo-500 ring-2 ring-indigo-500/10' : 'border-transparent hover:border-slate-100 dark:hover:border-slate-700'}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: tag.color }} />
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{tag.name}</span>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleStartEditTag(tag)} className="p-2 text-slate-400 hover:text-indigo-500 transition-colors">
                          <Pencil size={16}/>
                        </button>
                        <button onClick={() => { if(confirm('このタグを削除しますか？')) onDeleteTag(tag.id); }} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 size={16}/>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'family' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">グループを作成・追加</h3>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input value={familyNameInput} onChange={e => setFamilyNameInput(e.target.value)} placeholder="新しいグループ名" className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-2xl border border-transparent focus:border-indigo-500 outline-none text-sm font-bold shadow-inner" />
                      <button onClick={() => { if(familyNameInput.trim()){ onCreateFamily(familyNameInput); setFamilyNameInput(''); } }} className={`p-4 ${t.bg} text-white rounded-2xl shadow-lg active:scale-95 transition-all`}><Plus size={20}/></button>
                    </div>
                    <div className="flex gap-2">
                      <input value={shareCodeInput} onChange={e => {setShareCodeInput(e.target.value.toUpperCase()); setJoinError('');}} placeholder="6桁のコードで参加" maxLength={6} className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 dark:text-white rounded-2xl border border-transparent focus:border-indigo-500 outline-none text-sm font-black tracking-widest shadow-inner" />
                      <button onClick={() => { if(!onJoinFamily(shareCodeInput)) setJoinError('無効なコードです'); else setShareCodeInput(''); }} className="p-4 bg-slate-800 dark:bg-slate-700 text-white rounded-2xl shadow-lg active:scale-95 transition-all"><UserPlus size={20}/></button>
                    </div>
                    {joinError && <p className="text-[9px] font-black text-rose-500 ml-1 uppercase">{joinError}</p>}
                  </div>
                </div>

                <div className="space-y-3 pt-4">
                  <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">所属グループ一覧</h3>
                  {families.length === 0 ? (
                    <div className="text-center py-8 opacity-30 italic text-sm">所属しているグループはありません</div>
                  ) : (
                    <div className="space-y-3">
                      {families.map(f => (
                        <div key={f.id} className="p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0 pr-2">
                              {editingFamilyId === f.id ? (
                                <div className="flex items-center gap-2">
                                  <input 
                                    value={familyInputName} 
                                    onChange={e => setFamilyInputName(e.target.value)} 
                                    onKeyDown={e => e.key === 'Enter' && handleSaveFamilyName(f.id)}
                                    autoFocus
                                    className="bg-white dark:bg-slate-700 dark:text-white border border-indigo-500 rounded-lg px-2 py-1 text-sm font-black w-full" 
                                  />
                                  <button onClick={() => handleSaveFamilyName(f.id)} className="text-emerald-500 p-1"><Check size={16}/></button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-black text-slate-800 dark:text-white truncate">{f.name}</h4>
                                  {f.role === 'host' && (
                                    <button onClick={() => handleStartEditFamily(f)} className="p-1 text-slate-300 hover:text-indigo-500 transition-colors">
                                      <Pencil size={12}/>
                                    </button>
                                  )}
                                </div>
                              )}
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{f.role === 'host' ? '管理者' : 'メンバー'}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => copyCode(f.shareCode)} className="p-2 bg-white dark:bg-slate-700 rounded-xl text-slate-400 hover:text-indigo-500 transition-all flex items-center gap-1">
                                <span className="text-[10px] font-black tracking-widest">{f.shareCode}</span>
                                {copiedCode === f.shareCode ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                              </button>
                              {f.role === 'host' ? (
                                <button onClick={() => { if(confirm(`${f.name} を解散しますか？この操作は取り消せません。`)) onDeleteFamily(f.id); }} className="p-2 text-rose-300 hover:text-rose-500 transition-colors"><Trash2 size={16}/></button>
                              ) : (
                                <button onClick={() => { if(confirm(`${f.name} を抜けますか？`)) onLeaveFamily(f.id); }} className="p-2 text-slate-300 hover:text-rose-500 transition-colors"><LeaveIcon size={16}/></button>
                              )}
                            </div>
                          </div>
                          <div className="flex -space-x-2">
                            {f.members.map(m => (
                              <div key={m.id} title={m.name} className="w-7 h-7 rounded-full border-2 border-slate-50 dark:border-slate-800 bg-slate-200 flex items-center justify-center text-[10px] overflow-hidden">
                                {renderAvatar(m.avatar, 14)}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-6">
                  <div className={`w-28 h-28 rounded-full ${t.bg} flex items-center justify-center text-white shadow-2xl relative group border-4 border-white dark:border-slate-800 overflow-hidden`}>
                    {renderAvatar(currentUser.avatar, 48)}
                    <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Upload size={20} />
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleAvatarFile} className="hidden" accept="image/*" />
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{currentUser.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">ID: {currentUser.id.slice(-6)}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest text-center">アイコンを選ぶ</h3>
                  <div className="grid grid-cols-5 gap-3">
                    {DEFAULT_AVATARS.map(avatar => (
                      <button key={avatar} onClick={() => onUserChange({ ...currentUser, avatar })} className={`w-10 h-10 flex items-center justify-center rounded-2xl transition-all ${currentUser.avatar === avatar ? `${t.bg} text-white shadow-lg scale-110` : 'bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}>
                        {renderAvatar(avatar, 18)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-6">
                  <button 
                    onClick={onLogout}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:opacity-90 active:scale-95 transition-all shadow-xl"
                  >
                    <LogOut size={16} />
                    ログアウト
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TagManagementModal;
