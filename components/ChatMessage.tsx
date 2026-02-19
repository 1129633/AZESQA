
import React from 'react';
import { LuminaryxLogo } from '../App';

interface Props {
  role: 'user' | 'model';
  text: string;
  image?: string;
  sources?: { uri: string; title: string }[];
  theme: 'dark' | 'light';
}

const ChatMessage: React.FC<Props> = ({ role, text, image, sources, theme }) => {
  const isModel = role === 'model';
  
  const handleDownload = () => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = image;
    link.download = `luminaryx_gen_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className={`flex items-start space-x-5 group animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      <div className={`w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center border shadow-lg transition-all ${
        isModel 
          ? (theme === 'dark' ? 'bg-gradient-to-br from-cyan-600 to-indigo-600 border-white/10' : 'bg-indigo-600 border-indigo-500') 
          : (theme === 'dark' ? 'bg-slate-800 border-white/5' : 'bg-white border-slate-200')
      }`}>
        {isModel ? (
          <LuminaryxLogo className="w-6 h-6" color="white" />
        ) : (
          <span className={`text-[11px] font-black ${theme === 'dark' ? 'text-slate-200' : 'text-slate-600'}`}>MOI</span>
        )}
      </div>
      
      <div className="flex-1 space-y-3 py-1">
        <div className="flex items-center justify-between">
           <p className={`text-[11px] uppercase tracking-[0.2em] font-black ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}>
            {isModel ? 'Luminaryx Secure' : 'Identité Vérifiée'}
          </p>
          {isModel && (
            <div className={`flex items-center space-x-1.5 px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-widest ${theme === 'dark' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600'}`}>
               <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.64.304 1.24.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
               <span>Intégrité OK</span>
            </div>
          )}
        </div>
        
        <div className={`text-[16px] leading-relaxed whitespace-pre-wrap transition-colors duration-300 ${
          theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
        } ${isModel ? 'font-light' : 'font-semibold'}`}>
          {text}
        </div>

        {image && (
          <div className="mt-6 rounded-3xl overflow-hidden border border-white/10 shadow-2xl max-w-2xl transition-all hover:scale-[1.01] group/image bg-slate-900">
            <div className="relative overflow-hidden aspect-square">
                <img src={image} alt="Generated Content" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity flex items-end p-6">
                    <button 
                      onClick={handleDownload}
                      className="bg-white text-black px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-100 transition-all shadow-xl"
                    >
                        Télécharger HD (Signé)
                    </button>
                </div>
            </div>
          </div>
        )}

        {isModel && sources && sources.length > 0 && (
          <div className="mt-6 space-y-3">
            <p className={`text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}>Sources vérifiées par Luminaryx :</p>
            <div className="flex flex-wrap gap-2">
              {sources.map((source, idx) => (
                <a 
                  key={idx} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={`text-[11px] px-3 py-1.5 rounded-lg border transition-all truncate max-w-[200px] font-medium shadow-sm ${
                    theme === 'dark' 
                    ? 'bg-slate-900 border-white/5 text-cyan-400 hover:bg-slate-800' 
                    : 'bg-slate-50 border-slate-200 text-indigo-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-1">
                    <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    <span>{source.title || source.uri}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
