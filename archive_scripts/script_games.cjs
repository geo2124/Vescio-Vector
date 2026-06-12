const fs = require('fs');

async function main() {
    let content = fs.readFileSync('src/components/TechDirectorPortal.tsx', 'utf8');

    const insertionPoint = `                    <section>\n                      <h2 className="text-2xl font-black uppercase tracking-tight mb-4">Completed Games</h2>`;
    
    const parentsApprovalSection = `
                    <section>
                      <h2 className="text-2xl font-black uppercase tracking-tight mb-4">Pending Parents Approval</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {games.filter(g => g.status === 'approved' && !g.parentsApproved).map(game => {
                          const team = teams.find(t => t.id === game.teamId);
                          return (
                            <div key={game.id} className={\`p-5 rounded-3xl border \${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'} space-y-4\`}>
                              <div className="flex justify-between items-start">
                                <div>
                                  <h3 className="text-lg font-black">{team?.name || 'Unknown Team'} vs {game.opponentTeam}</h3>
                                  <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">{game.gameType} • {game.date} @ {game.time}</p>
                                  <p className="text-[10px] text-orange-500 font-bold mt-1 uppercase">Waiting on parents confirmation</p>
                                </div>
                                <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                                  <CheckCircle2 size={20} />
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button 
                                  onClick={async () => {
                                    try {
                                      await updateDoc(doc(db, 'academyGames', game.id), { parentsApproved: true });
                                      toast.success('Approved for parents!');
                                    } catch (e) {
                                      toast.error('Failed to update status');
                                    }
                                  }}
                                  className="w-full h-12 bg-orange-100 hover:bg-orange-200 text-orange-700 dark:bg-orange-500/10 dark:hover:bg-orange-500/20 dark:text-orange-500 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95"
                                >Confirm Parents Approved</button>
                              </div>
                            </div>
                          );
                        })}
                        {games.filter(g => g.status === 'approved' && !g.parentsApproved).length === 0 && (
                          <div className="md:col-span-2 text-center py-12 text-zinc-500">
                             <CheckCircle2 size={32} className="mx-auto mb-2 opacity-20" />
                             <p className="font-bold italic text-sm">No games pending parents approval.</p>
                          </div>
                        )}
                      </div>
                    </section>
`;

    if (!content.includes('Pending Parents Approval')) {
        content = content.replace(insertionPoint, parentsApprovalSection + '\n' + insertionPoint);
        fs.writeFileSync('src/components/TechDirectorPortal.tsx', content);
    }
}

main().catch(console.error);
