const fs = require('fs');
let file = fs.readFileSync('src/components/SetupWizard.tsx', 'utf8');

const newStep6 = `      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-24 h-24 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Rocket size={48} />
              </div>
              <h3 className="text-3xl font-black mb-2">Ready to Launch</h3>
              <p className="text-zinc-500 max-w-sm mx-auto mb-6">Confirm your role and add an initial team member to get started.</p>
            </div>
            
            <div className={\`p-6 rounded-3xl border \${isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}\`}>
              <h4 className="font-bold flex items-center gap-2 mb-4">
                 <ShieldCheck size={18} className="text-blue-500" /> Admin Role
              </h4>
              <p className="text-sm text-zinc-500 mb-4">Your current account will be assigned as the primary Academy Admin. You have full access.</p>
              
              <div className="flex items-center gap-3 pt-4 border-t border-zinc-500/10">
                <input 
                  type="checkbox" 
                  id="confirmInfo" 
                  checked={wizardData.admin.confirmInfo}
                  onChange={e => setWizardData({...wizardData, admin: {...wizardData.admin, confirmInfo: e.target.checked}})}
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="confirmInfo" className="text-sm font-medium">I confirm my role as Academy Admin.</label>
              </div>
            </div>

            <div className={\`p-6 rounded-3xl border transition-all \${wizardData.admin.createFirstCoach ? (isDarkMode ? 'bg-zinc-900/50 border-blue-500' : 'bg-blue-50/50 border-blue-200') : (isDarkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200')}\`}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold flex items-center gap-2 mb-1">
                    <Users size={18} className="text-orange-500" /> Add First Coach (Optional)
                  </h4>
                  <p className="text-sm text-zinc-500">Create a placeholder head coach profile.</p>
                </div>
                <button 
                  onClick={() => setWizardData({...wizardData, admin: {...wizardData.admin, createFirstCoach: !wizardData.admin.createFirstCoach}})}
                  className={\`w-12 h-6 rounded-full transition-colors relative \${wizardData.admin.createFirstCoach ? 'bg-blue-500' : 'bg-zinc-400'}\`}
                >
                  <span className={\`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform \${wizardData.admin.createFirstCoach ? 'translate-x-6' : 'translate-x-0'}\`} />
                </button>
              </div>
            </div>
          </div>
        );`;

// Avoid replacing duplicate matches by being specific
file = file.replace(
  /case 6:[\s\S]*?return \([\s\S]*?<div className="text-center py-10 space-y-6">[\s\S]*?<Rocket size=\{48\} \/>[\s\S]*?<\/div>[\s\S]*?<\/div>[\s\S]*?\);/m,
  newStep6
);

fs.writeFileSync('src/components/SetupWizard.tsx', file, 'utf8');
