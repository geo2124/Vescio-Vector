import React, { memo } from 'react';
import { Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { Player, Team, Branch } from '../../types/academy';
import * as ReactWindow from 'react-window';
const List = ReactWindow['FixedSizeList' as keyof typeof ReactWindow] as any;

interface PlayersTabProps {
  players: Player[];
  allTeams: Team[];
  allBranches: Branch[];
  isDarkMode: boolean;
  hasPermission: (module: string, action: string) => boolean;
  userData: any;
  colorMap: Record<string, string>;
  activeButtonColor: string;
  setEditingItem: (item: any) => void;
  setShowAddPlayer: (show: boolean) => void;
  deleteDocHandler: (collectionName: string, id: string) => void;
  playerSearch: string;
  setPlayerSearch: (val: string) => void;
}

export const PlayersTab: React.FC<PlayersTabProps> = ({
  players,
  allTeams,
  allBranches,
  isDarkMode,
  hasPermission,
  userData,
  colorMap,
  activeButtonColor,
  setEditingItem,
  setShowAddPlayer,
  deleteDocHandler,
  playerSearch,
  setPlayerSearch
}) => {
  const Row = memo(({ index, style }: { index: number; style: React.CSSProperties }) => {
    const player = players[index];
    if (!player) return null;
    return (
      <div 
        style={style} 
        className="flex items-center border-b border-zinc-100 dark:border-zinc-800/40 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors px-4"
      >
        <div className="w-[30%] min-w-[200px] flex-shrink-0 pr-4">
          <div className="font-bold flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            {player.firstName} {player.lastName}
            {player.gender && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase ${player.gender === 'male' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' : 'bg-pink-100 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400'}`}>
                {player.gender === 'male' ? 'Boy' : 'Girl'}
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate">{player.email}</p>
        </div>
        <div className="w-[20%] min-w-[150px] flex-shrink-0 pr-4">
          <div className="font-medium text-blue-600 dark:text-blue-400 truncate">{allTeams.find(t => t.id === player.teamId)?.name}</div>
          <div className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">{allBranches.find(b => b.id === player.branchId)?.name}</div>
        </div>
        <div className="w-[15%] min-w-[100px] flex-shrink-0 font-medium text-zinc-700 dark:text-zinc-300 pr-4 truncate">
          {player.ageCategory}
        </div>
        <div className="w-[15%] min-w-[120px] flex-shrink-0 text-zinc-500 dark:text-zinc-400 font-mono text-[13px] pr-4 truncate">
          {player.primaryPhone}
        </div>
        <div className="w-[10%] min-w-[100px] flex-shrink-0 font-black pr-4">
          <span className={(player.accountBalance ?? 0) < 0 ? 'text-red-500 dark:text-red-400' : 'text-emerald-500 dark:text-emerald-400'}>
            {player.accountBalance || 0} {userData?.currency || 'USD'}
          </span>
        </div>
        <div className="w-[10%] min-w-[100px] flex-shrink-0 justify-end flex gap-1">
          <button onClick={() => { setEditingItem(player); setShowAddPlayer(true); }} className="text-zinc-500 hover:text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Edit2 size={16} /></button>
          <button onClick={() => deleteDocHandler('academyPlayers', player.id)} className="text-zinc-500 hover:text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={16} /></button>
        </div>
      </div>
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold">Players</h2>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input 
              type="text" 
              placeholder="Search players..." 
              value={playerSearch}
              onChange={(e) => setPlayerSearch(e.target.value)}
              className={`w-full pl-10 h-10 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
            />
          </div>
          {hasPermission('players', 'create') && (
            <button onClick={() => { setEditingItem(null); setShowAddPlayer(true); }} className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 h-10 rounded-xl flex items-center gap-2 shrink-0 font-bold text-sm`}>
              <Plus size={16} /> Add Player
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-sm flex flex-col overflow-hidden">
        {/* Header Header */}
        <div className="flex px-4 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 font-black text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-widest min-w-[870px]">
          <div className="w-[30%] min-w-[200px] flex-shrink-0 pr-4">Player</div>
          <div className="w-[20%] min-w-[150px] flex-shrink-0 pr-4">Team / Branch</div>
          <div className="w-[15%] min-w-[100px] flex-shrink-0 pr-4">Age Cat.</div>
          <div className="w-[15%] min-w-[120px] flex-shrink-0 pr-4">Phone</div>
          <div className="w-[10%] min-w-[100px] flex-shrink-0 pr-4">Balance</div>
          <div className="w-[10%] min-w-[100px] flex-shrink-0 text-right text-transparent whitespace-nowrap">Actions</div>
        </div>

        {players.length > 0 ? (
          <div className="overflow-x-auto min-w-[870px] w-full">
            <List
              height={500}
              itemCount={players.length}
              itemSize={65}
              width="100%"
              className="scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700"
            >
              {Row}
            </List>
          </div>
        ) : (
          <div className="p-12 text-center text-zinc-500 italic">No players found match your criteria.</div>
        )}
      </div>
    </div>
  );
};
