const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

const targetStr = `                  {hasPermission('tech_completed_games', 'view') && (
                    <button onClick={() => setTechnicalView('completed_games')} className={\`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 \${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}\`}>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                        <Trophy size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Completed Games</h3>
                      <p className="text-sm text-zinc-500">Browse and search through finished game reports and scores.</p>
                    </button>
                  )}`;

const replaceStr = targetStr + `
                  
                  {['bam_super_admin', 'bam_support', 'Admin'].includes(userData?.role || '') && (
                    <button onClick={async () => {
                      try {
                        const exportData = {
                          players: academyPlayers,
                          teams: academyTeams,
                          coaches: academyCoaches,
                          transactions: academyTransactions,
                          branches: academyBranches,
                          merchandise: academyMerchandise,
                          events: events
                        };
                        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = \`academy_export_\${new Date().toISOString().split('T')[0]}.json\`;
                        a.click();
                        URL.revokeObjectURL(url);
                        
                        await addDoc(collection(db, 'bamExports'), {
                          academyId: clientCustomer?.id || 'unknown',
                          createdAt: serverTimestamp(),
                          createdBy: currentUser?.uid || 'system',
                          type: 'full_export'
                        });
                        toast.success('Academy export generated successfully!');
                      } catch(e: any) {
                        toast.error(e.message);
                      }
                    }} className={\`p-4 rounded-xl shadow-sm border text-left transition-all hover:scale-105 \${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-orange-500' : 'bg-white border-zinc-200 hover:border-orange-500'}\`}>
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                        <Package size={24} />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Export Academy Data</h3>
                      <p className="text-sm text-zinc-500">Download a full JSON backup of all academy records and metadata.</p>
                    </button>
                  )}`;

content = content.replace(targetStr, replaceStr);

fs.writeFileSync('src/components/AcademyPage.tsx', content);
