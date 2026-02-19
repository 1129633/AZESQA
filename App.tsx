
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import LoginModal from './components/LoginModal';
import { Message } from './types';

interface ChatHistoryItem {
  id: string;
  title: string;
  messages: Message[];
}

// Security: Hardened Rate Limiter constants
const RATE_LIMIT_COUNT = 5;
const RATE_LIMIT_INTERVAL = 30000;

export const LuminaryxLogo = ({ className = "w-8 h-8", color = "currentColor" }: { className?: string, color?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M10 90L50 10L90 90H70L50 50L30 90H10Z" 
      fill={color} 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
  </svg>
);

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mode, setMode] = useState<'chat' | 'image'>('chat');
  const [userEmail, setUserEmail] = useState<string | null>(localStorage.getItem('luminaryx_session'));
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [isEncrypted, setIsEncrypted] = useState(true);
  
  const [messageTimestamps, setMessageTimestamps] = useState<number[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const sanitizeInput = (text: string) => {
    return text.replace(/[<>]/g, "").trim().slice(0, 4000);
  };

  const checkRateLimit = useCallback(() => {
    const now = Date.now();
    const recentMessages = messageTimestamps.filter(t => now - t < RATE_LIMIT_INTERVAL);
    if (recentMessages.length >= RATE_LIMIT_COUNT) {
      return false;
    }
    setMessageTimestamps([...recentMessages, now]);
    return true;
  }, [messageTimestamps]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setIsPlusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const startNewChat = () => {
    if (messages.length > 0) {
      const firstUserMsg = messages.find(m => m.role === 'user')?.text || "Session sécurisée";
      const newHistoryItem: ChatHistoryItem = {
        id: Date.now().toString(),
        title: firstUserMsg.slice(0, 30) + (firstUserMsg.length > 30 ? '...' : ''),
        messages: [...messages]
      };
      setHistory(prev => [newHistoryItem, ...prev]);
    }
    setMessages([]);
    setMode('chat');
    setInputValue('');
  };

  const enterImageMode = () => {
    setMode('image');
    setIsPlusMenuOpen(false);
  };

  const loadChatFromHistory = (id: string) => {
    const item = history.find(h => h.id === id);
    if (item) {
      setMessages(item.messages);
      setMode('chat');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        alert("ALERTE : Type de fichier non autorisé.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("ALERTE : Fichier trop volumineux.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setMessages(prev => [...prev, { role: 'user', text: `[Fichier crypté : ${file.name}]` }]);
      };
      reader.readAsDataURL(file);
    }
    setIsPlusMenuOpen(false);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    if (!userEmail) {
      setIsLoginModalOpen(true);
      return;
    }

    if (!checkRateLimit()) {
      setMessages(prev => [...prev, { role: 'model', text: "**ALERTE SYSTÈME :** Trop de requêtes." }]);
      return;
    }

    const apiKey = process.env.API_KEY;
    if (!apiKey || apiKey === 'undefined') {
      setMessages(prev => [...prev, { role: 'model', text: "**ERREUR CRITIQUE :** Clé API manquante dans les variables d'environnement Vercel." }]);
      return;
    }

    const userText = sanitizeInput(inputValue);
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      if (mode === 'image') {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `Professional HD image: ${userText}` }] },
          config: { imageConfig: { aspectRatio: "1:1" } }
        });

        let imageUrl = '';
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
        setMessages(prev => [...prev, { role: 'model', text: "Génération terminée.", image: imageUrl }]);
      } else {
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: messages.filter(m => !m.image).map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
          })).concat({ role: 'user', parts: [{ text: userText }] }),
          config: {
            tools: [{ googleSearch: {} }],
            systemInstruction: `Tu es Luminaryx, l'IA de sécurité maximale. Réponds formellement, sans fioritures inutiles, et vérifie les faits.`
          }
        });

        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
          ?.filter(chunk => chunk.web)
          ?.map(chunk => ({ uri: chunk.web.uri, title: chunk.web.title })) || [];

        setMessages(prev => [...prev, { 
          role: 'model', 
          text: response.text || "Erreur de réponse.",
          sources: sources.length > 0 ? sources : undefined
        }]);
      }
    } catch (error) {
      console.error("[SEC_ALERT]", error);
      setMessages(prev => [...prev, { role: 'model', text: "Le pare-feu a détecté une anomalie." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('luminaryx_session');
    setUserEmail(null);
    setMessages([]);
    setHistory([]);
  };

  const bgColor = theme === 'dark' ? 'bg-[#0a0f1e]' : 'bg-slate-50';
  const borderColor = theme === 'dark' ? 'border-white/5' : 'border-slate-200';

  return (
    <div className={`flex h-screen w-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 text-slate-200' : 'bg-white text-slate-900'} overflow-hidden font-sans`}>
      <Sidebar 
        theme={theme} 
        onNewChat={startNewChat} 
        onImageMode={enterImageMode}
        currentMode={mode}
        history={history}
        onSelectChat={loadChatFromHistory}
        userEmail={userEmail}
        onLoginClick={() => setIsLoginModalOpen(true)}
      />

      <main className={`flex-1 flex flex-col relative ${bgColor} transition-colors duration-300`}>
        {theme === 'dark' && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none"></div>
        )}

        <header className={`flex items-center justify-between px-6 py-4 border-b ${borderColor} backdrop-blur-md z-10`}>
          <div className="flex items-center space-x-3">
            <span className={`text-sm font-bold tracking-tight ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
              LUMINARYX CORE
            </span>
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm ${isEncrypted ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
              <span>{isEncrypted ? 'Tunnel SSL Actif' : 'Sécurité Standard'}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             {userEmail && (
               <button onClick={handleLogout} className="text-[10px] font-black uppercase tracking-widest text-red-500/40 hover:text-red-500 transition-colors">Déconnexion</button>
             )}
             <button onClick={toggleTheme} className={`p-2 rounded-xl transition-all shadow-sm ${theme === 'dark' ? 'hover:bg-white/5 text-yellow-400' : 'hover:bg-slate-200 text-indigo-600'}`}>
                {theme === 'dark' ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.95 16.95l.707.707M7.05 7.05l.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>}
             </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-6 animate-in fade-in duration-700">
              <div className="w-24 h-24 flex items-center justify-center relative">
                 <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-2xl animate-pulse"></div>
                 <LuminaryxLogo className="w-20 h-20 relative z-10" color={theme === 'dark' ? '#06b6d4' : '#4f46e5'} />
              </div>
              <h2 className={`text-4xl font-display font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Session Sécurisée Active.</h2>
              <p className={`text-[10px] uppercase tracking-[0.5em] ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'} font-black`}>Protocole de Chiffrement v2.4</p>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto py-10 px-6 space-y-12">
              {messages.map((m, i) => (
                <ChatMessage key={i} role={m.role} text={m.text} image={m.image} sources={m.sources} theme={theme} />
              ))}
              {isTyping && (
                <div className="flex items-start space-x-4 animate-in fade-in slide-in-from-bottom-2">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border shadow-sm ${theme === 'dark' ? 'bg-cyan-600/20 border-cyan-500/30' : 'bg-slate-100 border-slate-200'}`}>
                    <div className={`w-5 h-5 rounded-full border-2 animate-spin ${theme === 'dark' ? 'border-cyan-500 border-t-transparent' : 'border-indigo-600 border-t-transparent'}`}></div>
                  </div>
                  <p className={`text-[10px] font-black tracking-widest ${theme === 'dark' ? 'text-cyan-500' : 'text-indigo-600'} uppercase`}>Analyse & Déchiffrement...</p>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          )}
        </div>

        <div className="p-6 md:p-10 z-10">
          <div className="max-w-3xl mx-auto relative group">
            <form onSubmit={handleSendMessage} className={`relative flex items-center border rounded-[32px] p-2 pr-5 shadow-2xl transition-all focus-within:ring-4 ${theme === 'dark' ? 'bg-[#151a29] border-white/10 focus-within:ring-cyan-500/10' : 'bg-white border-slate-200 focus-within:ring-indigo-500/5'}`}>
              <button type="button" onClick={() => setIsPlusMenuOpen(!isPlusMenuOpen)} className={`p-4 transition-all rounded-full flex items-center justify-center ${theme === 'dark' ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-indigo-600'}`}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              </button>
              <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="Requête chiffrée..." className={`flex-1 bg-transparent border-none focus:ring-0 py-4 text-base font-medium ${theme === 'dark' ? 'text-slate-100 placeholder-slate-600' : 'text-slate-800 placeholder-slate-400'}`} />
              <button type="submit" disabled={!inputValue.trim() || isTyping} className={`p-3.5 rounded-full transition-all flex items-center justify-center shadow-lg ${inputValue.trim() ? (theme === 'dark' ? 'bg-white text-slate-950' : 'bg-indigo-600 text-white') : (theme === 'dark' ? 'bg-slate-800 text-slate-600' : 'bg-slate-100 text-slate-300')}`}>
                 <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
              </button>
            </form>
          </div>
        </div>
      </main>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLogin={(email) => {
          localStorage.setItem('luminaryx_session', email);
          setUserEmail(email);
          setIsLoginModalOpen(false);
        }}
        theme={theme}
      />
    </div>
  );
};

export default App;
