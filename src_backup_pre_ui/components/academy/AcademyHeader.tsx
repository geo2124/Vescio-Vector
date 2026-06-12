import React from 'react';
import { Sun, Moon, LogOut, User, Users, Presentation, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFirebase } from '../../contexts/FirebaseContext';

interface AcademyHeaderProps {
  academyTitle?: string;
  academyPhoto?: string | null;
  sport?: string;
  isDarkMode: boolean;
  toggleTheme: () => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (v: boolean) => void;
}

export const AcademyHeader: React.FC<AcademyHeaderProps> = ({
  academyTitle,
  academyPhoto,
  sport,
  isDarkMode,
  toggleTheme,
  isSidebarCollapsed,
  setIsSidebarCollapsed
}) => {
  const { userData, logout } = useFirebase();
  const navigate = useNavigate();

  return (
    <header className={`h-16 border-b shrink-0 flex items-center justify-between px-4 lg:px-8 transition-colors ${isDarkMode ? 'bg-[#0A0A0B] border-zinc-800' : 'bg-white border-zinc-200'} z-20`}>
      <div className="flex items-center gap-4">
        <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors hidden sm:block">
          <Menu size={20} />
        </button>
        <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors sm:hidden">
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-3">
          {academyPhoto ? (
            <img src={academyPhoto} alt="Logo" className="w-8 h-8 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800" />
          ) : (
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xs ${
              sport === 'basketball' ? 'bg-orange-500' : sport === 'martial_arts' ? 'bg-red-700' : sport === 'football' ? 'bg-emerald-600' : 'bg-blue-600'
            }`}>
              {academyTitle ? academyTitle[0].toUpperCase() : 'A'}
            </div>
          )}
          <div className="hidden sm:flex flex-col min-w-0">
            <h1 className={`text-sm font-black tracking-tight truncate max-w-[200px] ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>{academyTitle || 'My Academy'}</h1>
            <span className="text-[9px] font-black uppercase text-orange-500 tracking-widest leading-none mt-0.5">{sport?.replace('_', ' ')}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button onClick={toggleTheme} className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        
        {userData?.role === 'coach' && (
          <button onClick={() => navigate('/coach-portal')} className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <Users size={16} /> Coach Portal
          </button>
        )}

        {['admin', 'technical_director', 'bam_super_admin', 'branch_manager'].includes(userData?.role || '') && (
          <button onClick={() => navigate('/technical-portal')} className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <Presentation size={16} /> Tech Portal
          </button>
        )}

        <button onClick={() => navigate('/client')} className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
          <User size={16} /> Client Portal
        </button>

        <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 hidden sm:block"></div>

        <button onClick={logout} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
          <LogOut size={16} /> <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
