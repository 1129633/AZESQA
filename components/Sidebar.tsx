
import React from 'react';
import { LuminaryxLogo } from '../App';

interface ChatHistoryItem {
  id: string;
  title: string;
}

interface Props {
  theme: 'dark' | 'light';
  onNewChat: () => void;
  onImageMode: () => void;
  currentMode: 'chat' | 'image';
  history: ChatHistoryItem[];
  onSelectChat: (id: string) => void;
  userEmail: string | null;
  onLoginClick: () => void;
}

const Sidebar: React.FC<Props> = ({ theme, onNewChat, onImageMode, currentMode, history, onSelectChat, userEmail, onLoginClick }) => {
  const bgClass = theme === 'dark' ? 'bg-[#05080f] border-white/5' : 'bg-slate-100 border-slate-200';
  const textClass = theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-200';
  const labelClass = theme === 'dark' ? 'text-slate-600' : 'text-slate-400';

  return (
    <aside className={`w-64 ${bgClass} border-r flex flex-col z-20 transition-colors duration-300 shadow-xl`}>
      <div className={`p-5 flex items-center space-x-3 border-b ${theme === 'dark' ? 'border-white/5' : 'border-slate-200'}`}>
        <LuminaryxLogo className="w-8 h-8" color={theme === 'dark' ? '#fff' : '#4f46e5'} />
        <span className={`font-display font-bold text-lg tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>LUMINARYX</span>
      </div>

      <nav className="p-2 space-y-1 overflow-y-auto flex-1 scrollbar-hide">
        <button 
          onClick={onNewChat}
          className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all text-sm font-semibold ${
            currentMode === 'chat' && history.length === 0 ? (theme === 'dark' ? 'bg-white/10 text-white' : 'bg-white shadow-sm text-indigo-600') : textClass
          }`}
        >
          <svg className="w-5 h-5 opacity-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <span>Nouveau chat</span>
        </button>

        <button 
          onClick={onImageMode}
          className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all text-sm font-semibold ${
            currentMode === 'image' ? (theme === 'dark' ? 'bg-white/10 text-white' : 'bg-white shadow-sm text-indigo-600') : textClass
          }`}
        >
          <svg className="w-5 h-5 opacity-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Images</span>
        </button>

        <div className="pt-8 pb-3 px-3">
          <p className={`text-[10px] uppercase tracking-widest font-black ${labelClass}`}>Historique</p>
        </div>

        <div className="space-y-0.5">
          {history.length === 0 ? (
            <div className={`px-3 py-2 text-xs italic ${labelClass} opacity-60`}>Aucun historique</div>
          ) : (
            history.map((item) => (
              <button 
                key={item.id} 
                onClick={() => onSelectChat(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-all text-sm truncate ${textClass}`}
              >
                {item.title}
              </button>
            ))
          )}
        </div>
      </nav>

      <div className={`p-4 border-t ${theme === 'dark' ? 'border-white/5' : 'border-slate-200'}`}>
        {userEmail ? (
          <div className={`flex items-center space-x-3 p-3 rounded-2xl transition-all border ${
            theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-white border-slate-200 shadow-sm'
          }`}>
             <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border ${theme === 'dark' ? 'bg-slate-800 border-white/10 text-white' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                {userEmail[0].toUpperCase()}
             </div>
             <div className="text-left overflow-hidden">
                <p className={`text-xs font-bold truncate ${theme === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>{userEmail.split('@')[0]}</p>
                <p className={`text-[10px] truncate ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{userEmail}</p>
             </div>
          </div>
        ) : (
          <button 
            onClick={onLoginClick}
            className={`w-full flex items-center justify-center space-x-2 p-3 rounded-2xl transition-all font-bold text-sm ${
              theme === 'dark' ? 'bg-white text-black hover:bg-slate-200' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            <span>Connexion</span>
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
