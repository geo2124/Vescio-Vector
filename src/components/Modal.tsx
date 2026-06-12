import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  theme: 'dark' | 'light';
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, theme, maxWidth = 'max-w-md' }) => {
  if (!isOpen) return null;
  return (
    <div className={`fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-colors ${
      theme === 'dark' ? 'bg-zinc-950/80' : 'bg-zinc-900/40'
    }`}>
      <div className={`border p-6 sm:p-8 rounded-2xl w-full ${maxWidth} shadow-2xl ring-1 transition-all ${
        theme === 'dark' 
          ? 'bg-zinc-950 border-zinc-800 shadow-black/50 ring-white/5' 
          : 'bg-white border-zinc-200 shadow-zinc-200/50 ring-black/5'
      }`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-lg font-medium tracking-tight transition-colors ${
            theme === 'dark' ? 'text-zinc-100' : 'text-zinc-900'
          }`}>{title}</h2>
          <button onClick={onClose} className={`p-1.5 rounded-lg transition-all ${
            theme === 'dark' ? 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'
          }`}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
