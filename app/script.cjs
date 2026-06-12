const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

const targetPackages = `<button onClick={() => { setEditingPackage(p); setIsPackageModalOpen(true); }} className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                       <Edit2 size={16} />
                     </button>`;

const replacePackages = `<button onClick={() => { setEditingPackage(p); setIsPackageModalOpen(true); }} className="absolute top-4 right-14 p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                       <Edit2 size={16} />
                     </button>
                     {p.isDeleted ? (
                      <button onClick={() => handleRestoreGeneric('bamPackages', p.id)} className="absolute top-4 right-4 p-2 text-green-600 hover:bg-green-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                        <Archive size={16} />
                      </button>
                     ) : (
                      <button onClick={() => handleDeletePackage(p.id)} className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                        <Trash2 size={16} />
                      </button>
                     )}`;

content = content.replace(targetPackages, replacePackages);

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
