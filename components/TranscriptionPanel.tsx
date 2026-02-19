
import React, { useRef, useEffect } from 'react';
import { TranscriptionEntry } from '../types';

interface Props {
  history: TranscriptionEntry[];
}

const TranscriptionPanel: React.FC<Props> = ({ history }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 scrollbar-hide">
      {history.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
          <div className="w-12 h-12 rounded-full border border-slate-800 flex items-center justify-center">
            <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <p className="text-sm font-medium">Say something to Luminaryx...</p>
        </div>
      )}
      {history.map((entry) => (
        <div 
          key={entry.id} 
          className={`flex flex-col ${entry.role === 'user' ? 'items-end' : 'items-start'} transition-all duration-300 animate-in fade-in slide-in-from-bottom-2`}
        >
          <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-xl ${
            entry.role === 'user' 
              ? 'bg-slate-800 text-slate-200 rounded-tr-none border border-slate-700' 
              : 'bg-indigo-950/40 text-indigo-100 rounded-tl-none border border-indigo-900/50 backdrop-blur-sm'
          }`}>
            <p className="leading-relaxed whitespace-pre-wrap">{entry.text}</p>
          </div>
          <span className="text-[10px] uppercase tracking-widest text-slate-600 mt-2 font-bold px-1">
            {entry.role === 'user' ? 'You' : 'Luminaryx'}
          </span>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

export default TranscriptionPanel;
