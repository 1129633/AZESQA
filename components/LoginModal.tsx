
import React, { useState } from 'react';
// Import LuminaryxLogo from App.tsx
import { LuminaryxLogo } from '../App';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string) => void;
  theme: 'dark' | 'light';
}

type ViewState = 'initial' | 'passcode' | 'google-accounts';

const LoginModal: React.FC<Props> = ({ isOpen, onClose, onLogin, theme }) => {
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [view, setView] = useState<ViewState>('initial');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      setView('passcode');
    }
  };

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Security: Simulated passcode check
    if (passcode.length >= 4) {
      onLogin(email);
    } else {
      setError("Passcode trop court (minimum 4 caractères).");
    }
  };

  const handleGoogleAccountSelect = (selectedEmail: string) => {
    onLogin(selectedEmail);
  };

  const bgOverlay = "fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in duration-500 px-4";
  const modalBg = theme === 'dark' ? 'bg-[#0f1423] border-white/10' : 'bg-white border-slate-200';
  const textTitle = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSub = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const inputBg = theme === 'dark' ? 'bg-slate-800/50 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900';

  return (
    <div className={bgOverlay} onClick={onClose}>
      <div 
        className={`w-full max-w-[420px] p-10 rounded-[40px] border shadow-2xl transform transition-all animate-in zoom-in-95 duration-300 ${modalBg}`}
        onClick={e => e.stopPropagation()}
      >
        {view === 'initial' ? (
          <div className="flex flex-col items-center text-center space-y-8">
            <div className={`w-16 h-16 rounded-[2rem] flex items-center justify-center shadow-lg ${theme === 'dark' ? 'bg-cyan-500 shadow-cyan-500/20' : 'bg-indigo-600 shadow-indigo-200'}`}>
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className={`text-2xl font-bold tracking-tight ${textTitle}`}>Accès Sécurisé</h2>
              <p className={`text-sm ${textSub}`}>Identifiez-vous pour déverrouiller Luminaryx</p>
            </div>

            <form onSubmit={handleEmailSubmit} className="w-full space-y-4">
              <input 
                type="email" 
                required
                placeholder="Email de l'agent"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-6 py-4 rounded-2xl border outline-none focus:ring-4 focus:ring-cyan-500/20 transition-all text-center font-medium ${inputBg}`}
              />
              <button type="submit" className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl hover:opacity-95 ${theme === 'dark' ? 'bg-white text-black' : 'bg-indigo-600 text-white'}`}>Continuer</button>
            </form>

            <button onClick={() => setView('google-accounts')} className={`w-full flex items-center justify-center space-x-3 py-4 rounded-2xl border transition-all hover:bg-white/5 ${theme === 'dark' ? 'border-white/5 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.132,0-5.688-2.556-5.688-5.688s2.556-5.688,5.688-5.688c1.44,0,2.742,0.548,3.73,1.446L19.017,5.33C17.306,3.719,15.045,2.739,12.545,2.739c-5.114,0-9.261,4.147-9.261,9.261s4.147,9.261,9.261,9.261c4.893,0,9.261-3.545,9.261-9.261c0-0.561-0.051-1.104-0.147-1.63L12.545,10.239z"/></svg>
              <span className="text-[10px] font-black uppercase tracking-widest">Single Sign-On</span>
            </button>
          </div>
        ) : view === 'passcode' ? (
          <div className="flex flex-col items-center text-center space-y-8 animate-in slide-in-from-right-4 duration-300">
            <button onClick={() => setView('initial')} className={`self-start text-[10px] font-black uppercase tracking-widest ${textSub} hover:text-white transition-colors`}>← Retour</button>
            
            <div className="space-y-2">
              <h2 className={`text-2xl font-bold tracking-tight ${textTitle}`}>Vérification</h2>
              <p className={`text-sm ${textSub}`}>Entrez votre code de sécurité personnel</p>
            </div>

            <form onSubmit={handlePasscodeSubmit} className="w-full space-y-6">
              <input 
                type="password" 
                required
                autoFocus
                placeholder="••••"
                value={passcode}
                onChange={(e) => { setPasscode(e.target.value); setError(''); }}
                className={`w-full px-6 py-4 rounded-2xl border outline-none focus:ring-4 focus:ring-cyan-500/20 transition-all text-center text-2xl tracking-[0.5em] ${inputBg}`}
              />
              {error && <p className="text-red-500 text-[10px] font-black uppercase">{error}</p>}
              <button type="submit" className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl hover:opacity-95 ${theme === 'dark' ? 'bg-cyan-500 text-white' : 'bg-indigo-600 text-white'}`}>Déverrouiller</button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col items-center animate-in slide-in-from-right-4 duration-300">
             {/* Google logic remains same as requested previously but with darker styling */}
             <div className="w-full flex flex-col items-center text-center pb-8">
              <LuminaryxLogo className="w-12 h-12 mb-6" color={theme === 'dark' ? '#06b6d4' : '#4f46e5'} />
              <h2 className={`text-xl font-bold ${textTitle}`}>Compte Système</h2>
              <p className={`text-sm mt-1 ${textSub}`}>Sélectionnez votre profil d'agent</p>
            </div>
            <div className={`w-full rounded-3xl border overflow-hidden ${theme === 'dark' ? 'border-white/5 bg-white/[0.02]' : 'border-slate-100'}`}>
              <button onClick={() => handleGoogleAccountSelect('saad.max@gmail.com')} className="w-full flex items-center space-x-4 p-5 hover:bg-white/5 transition-all">
                <div className="w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center text-white font-bold">S</div>
                <div className="text-left">
                  <p className={`text-sm font-bold ${textTitle}`}>Saad Max</p>
                  <p className={`text-xs ${textSub}`}>saad.max@gmail.com</p>
                </div>
              </button>
            </div>
            <button onClick={() => setView('initial')} className="mt-8 text-[10px] font-black uppercase tracking-widest text-cyan-500">Annuler</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginModal;
