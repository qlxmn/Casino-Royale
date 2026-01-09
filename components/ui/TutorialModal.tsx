import React from 'react';
import { X, BookOpen } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  rules: string[];
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose, title, rules }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-zinc-900 border border-purple-500/50 rounded-2xl max-w-md w-full shadow-[0_0_50px_rgba(168,85,247,0.2)] relative flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <BookOpen className="text-purple-400" />
            <h2 className="text-xl font-bold text-white serif tracking-wide">{title}</h2>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <ul className="space-y-4">
            {rules.map((rule, idx) => (
              <li key={idx} className="flex gap-3 text-zinc-300 text-sm leading-relaxed">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-900/50 text-purple-300 flex items-center justify-center text-xs font-bold border border-purple-500/30">
                  {idx + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10">
          <button 
            onClick={onClose}
            className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold uppercase tracking-widest text-sm transition-all"
          >
            Ho Capito
          </button>
        </div>
      </div>
    </div>
  );
};