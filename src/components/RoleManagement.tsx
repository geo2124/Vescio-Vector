import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Role, RolePermissions } from '../types';
import { toast } from 'sonner';
import { Plus, Trash2, Edit2, Save, X, Shield } from 'lucide-react';

const defaultPermissions: RolePermissions = {
  view: false,
  create: false,
  edit: false,
  delete: false,
};

const PAGES = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'branches', label: 'Branches' },
  { id: 'coaches', label: 'Coaches' },
  { id: 'teams', label: 'Teams' },
  { id: 'players', label: 'Players' },
  { id: 'classes', label: 'Classes' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'accounting', label: 'Accounting' },
  { id: 'merchandise', label: 'Merchandise' },
  { id: 'staff', label: 'Staff' },
  { id: 'technical', label: 'Technical (Main Tab)' },
  { id: 'tech_shared_folder', label: 'Tech: Shared Folder' },
  { id: 'tech_practical_file', label: 'Tech: Practical File' },
  { id: 'tech_online_meeting', label: 'Tech: Online Meeting' },
  { id: 'tech_seminar_setup', label: 'Tech: Seminar Setup' },
  { id: 'tech_game_approval', label: 'Tech: Game Approval' },
  { id: 'tech_completed_games', label: 'Tech: Completed Games' },
  { id: 'events', label: 'Events' },
  { id: 'users', label: 'Users & Access' },
  { id: 'settings', label: 'Settings' },
];

import { useFirebase } from '../contexts/FirebaseContext';

import { setDoc, deleteDoc } from '../utils/audit';

export const RoleManagement: React.FC = () => {
  const { userData } = useFirebase();
  const [roles, setRoles] = useState<Role[]>([]);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const SYSTEM_ROLES: Role[] = [
    { id: 'admin', name: 'Admin', scope: 'global', permissions: PAGES.reduce((acc, p) => ({ ...acc, [p.id]: { view: true, create: true, edit: true, delete: true } }), {}) },
    { id: 'branch_manager', name: 'Branch Manager', scope: 'branch', permissions: PAGES.reduce((acc, p) => ({ ...acc, [p.id]: { view: ['dashboard', 'branches', 'players', 'payments', 'teams', 'classes', 'merchandise', 'technical', 'tech_shared_folder', 'tech_practical_file', 'tech_online_meeting', 'tech_seminar_setup', 'tech_game_approval', 'tech_completed_games', 'events'].includes(p.id), create: true, edit: true, delete: true } }), {}) },
    { id: 'technical_director', name: 'Technical Director', scope: 'global', permissions: PAGES.reduce((acc, p) => ({ ...acc, [p.id]: { view: !['merchandise'].includes(p.id), create: true, edit: true, delete: true } }), {}) },
    { id: 'coach', name: 'Coach', scope: 'team', permissions: PAGES.reduce((acc, p) => ({ ...acc, [p.id]: { view: ['dashboard', 'players', 'teams', 'classes', 'technical', 'tech_shared_folder', 'tech_practical_file', 'tech_online_meeting', 'tech_seminar_setup', 'tech_completed_games', 'events'].includes(p.id), create: false, edit: false, delete: false } }), {}) },
  ];

  useEffect(() => {
    if (!userData) return;
    const q = query(collection(db, 'academyRoles'), where('customerId', '==', userData?.customerId || 'none'));
    const unsub = onSnapshot(q, (snap) => {
      const fetchedRoles = snap.docs.map(d => ({ ...d.data(), id: d.id } as Role));
      setRoles(fetchedRoles);
    }, (error) => {
      console.error('Firestore Error in RoleManagement roles:', error);
    });
    return () => unsub();
  }, [userData]);

  const allRoles = React.useMemo(() => {
    const combined = [...roles];
    SYSTEM_ROLES.forEach(sysRole => {
      if (!combined.find(r => r.id === sysRole.id)) {
        combined.unshift(sysRole);
      }
    });
    return combined;
  }, [roles]);

  const handleSaveRole = async (role: Role) => {
    try {
      if (!role.name.trim()) {
        toast.error('Role name is required');
        return;
      }
      const roleId = role.id || role.name?.toLowerCase().replace(/\s+/g, '_');
      await setDoc(doc(db, 'academyRoles', roleId), {
        name: role.name,
        permissions: role.permissions,
        scope: role.scope || 'global',
      });
      toast.success('Role saved successfully');
      setEditingRole(null);
      setIsAdding(false);
      setNewRoleName('');
    } catch (error) {
      console.error('Error saving role:', error);
      toast.error('Failed to save role');
    }
  };

  const handleDeleteRole = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'academyRoles', id));
      toast.success('Role deleted and reverted to system default');
      setConfirmDeleteId(null);
    } catch (error) {
      toast.error('Failed to delete role');
    }
  };

  const handlePermissionChange = (pageId: string, perm: keyof RolePermissions, value: boolean) => {
    if (!editingRole) return;
    setEditingRole({
      ...editingRole,
      permissions: {
        ...editingRole.permissions,
        [pageId]: {
          ...(editingRole.permissions[pageId] || defaultPermissions),
          [perm]: value,
        }
      }
    });
  };

  const handleToggleColumn = (perm: keyof RolePermissions) => {
    if (!editingRole) return;
    const allChecked = PAGES.every(p => editingRole.permissions[p.id]?.[perm]);
    const newState = !allChecked;
    
    const newPermissions = { ...editingRole.permissions };
    PAGES.forEach(page => {
      newPermissions[page.id] = {
        ...(newPermissions[page.id] || defaultPermissions),
        [perm]: newState
      };
    });
    
    setEditingRole({ ...editingRole, permissions: newPermissions });
  };

  const handleToggleRow = (pageId: string) => {
    if (!editingRole) return;
    const perms = editingRole.permissions[pageId] || defaultPermissions;
    const allChecked = perms.view && perms.create && perms.edit && perms.delete;
    const newState = !allChecked;
    
    setEditingRole({
      ...editingRole,
      permissions: {
        ...editingRole.permissions,
        [pageId]: { view: newState, create: newState, edit: newState, delete: newState }
      }
    });
  };

  const startAdding = () => {
    setIsAdding(true);
    setEditingRole({
      id: '',
      name: '',
      permissions: PAGES.reduce((acc, page) => ({ ...acc, [page.id]: { ...defaultPermissions } }), {})
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold">Custom Roles</h3>
        {!isAdding && !editingRole && (
          <button
            onClick={startAdding}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <Plus size={16} /> Create Role
          </button>
        )}
      </div>

      {(isAdding || editingRole) && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1 max-w-sm space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Role Name</label>
                <input
                  type="text"
                  value={editingRole?.name || ''}
                  onChange={(e) => setEditingRole(prev => prev ? { ...prev, name: e.target.value } : null)}
                  className="w-full p-2 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700"
                  placeholder="e.g., Assistant Coach"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Data Scope</label>
                <select
                  value={editingRole?.scope || 'global'}
                  onChange={(e) => setEditingRole(prev => prev ? { ...prev, scope: e.target.value as any } : null)}
                  className="w-full p-2 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700 text-sm"
                >
                  <option value="global">Global (Can see all data they have access to)</option>
                  <option value="branch">Branch Level (Only sees data for their assigned branch)</option>
                  <option value="team">Team Level (Only sees data for their assigned teams)</option>
                </select>
                <p className="text-xs text-zinc-500 mt-1">
                  This restricts what data this role can see, even if they have "View" permission for a page.
                </p>
              </div>
            </div>
            <div className="flex gap-2 ml-4">
              <button
                onClick={() => { setEditingRole(null); setIsAdding(false); }}
                className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => editingRole && handleSaveRole(editingRole)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-2"
              >
                <Save size={16} /> Save Role
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <table className="w-full text-left text-sm">
      <thead className="bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-4 font-black text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Page / Module</th>
                  <th className="px-4 py-3 font-bold text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">View</span>
                      <input 
                        type="checkbox"
                        checked={editingRole && PAGES.every(p => editingRole.permissions[p.id]?.view)}
                        onChange={() => handleToggleColumn('view')}
                        className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500 cursor-pointer bg-white dark:bg-zinc-800"
                        title="Toggle View Column"
                      />
                    </div>
                  </th>
                  <th className="px-4 py-3 font-bold text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Create</span>
                      <input 
                        type="checkbox"
                        checked={editingRole && PAGES.every(p => editingRole.permissions[p.id]?.create)}
                        onChange={() => handleToggleColumn('create')}
                        className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500 cursor-pointer bg-white dark:bg-zinc-800"
                        title="Toggle Create Column"
                      />
                    </div>
                  </th>
                  <th className="px-4 py-3 font-bold text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Edit</span>
                      <input 
                        type="checkbox"
                        checked={editingRole && PAGES.every(p => editingRole.permissions[p.id]?.edit)}
                        onChange={() => handleToggleColumn('edit')}
                        className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500 cursor-pointer bg-white dark:bg-zinc-800"
                        title="Toggle Edit Column"
                      />
                    </div>
                  </th>
                  <th className="px-4 py-3 font-bold text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Delete</span>
                      <input 
                        type="checkbox"
                        checked={editingRole && PAGES.every(p => editingRole.permissions[p.id]?.delete)}
                        onChange={() => handleToggleColumn('delete')}
                        className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-600 text-blue-600 focus:ring-blue-500 cursor-pointer bg-white dark:bg-zinc-800"
                        title="Toggle Delete Column"
                      />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {PAGES.map(page => {
                  const perms = editingRole?.permissions[page.id] || defaultPermissions;
                  const rowAllChecked = perms.view && perms.create && perms.edit && perms.delete;
                  return (
                    <tr key={page.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox"
                            checked={rowAllChecked}
                            onChange={() => handleToggleRow(page.id)}
                            className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-500 cursor-pointer bg-white dark:bg-zinc-950"
                            title="Toggle Entire Row"
                          />
                          <span className="font-black text-xs uppercase tracking-tight text-zinc-700 dark:text-zinc-100">{page.label}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" checked={perms.view} onChange={(e) => handlePermissionChange(page.id, 'view', e.target.checked)} className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-500 bg-white dark:bg-zinc-950" />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" checked={perms.create} onChange={(e) => handlePermissionChange(page.id, 'create', e.target.checked)} className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-500 bg-white dark:bg-zinc-950" />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" checked={perms.edit} onChange={(e) => handlePermissionChange(page.id, 'edit', e.target.checked)} className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-500 bg-white dark:bg-zinc-950" />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" checked={perms.delete} onChange={(e) => handlePermissionChange(page.id, 'delete', e.target.checked)} className="w-4 h-4 rounded border-zinc-300 dark:border-zinc-700 text-blue-600 focus:ring-blue-500 bg-white dark:bg-zinc-950" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!isAdding && !editingRole && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50/50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Role Name</th>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400 text-center">Modules Accessible</th>
                <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {allRoles.map(role => {
                const isSystemRole = ['admin', 'branch_manager', 'technical_director', 'coach'].includes(role.id);
                return (
                  <tr key={role.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSystemRole ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'}`}>
                          <Shield size={18} />
                        </div>
                        <div>
                          <div className="font-black text-sm uppercase tracking-tight flex items-center gap-2">
                            {role.name}
                            {isSystemRole && <span className="text-[9px] px-1.5 py-0.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-md uppercase tracking-widest font-black">System</span>}
                            <span className={`text-[9px] px-2 py-0.5 rounded-md uppercase font-black tracking-widest ${role.scope === 'branch' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' : role.scope === 'team' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-zinc-500/10 text-zinc-500'}`}>
                              {role.scope || 'global'}
                            </span>
                          </div>
                          {isSystemRole && <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest mt-1">Default permissions active</p>}
                        </div>
                      </div>
                    </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-black font-mono text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full text-xs">
                          {Object.keys(role.permissions).filter(k => role.permissions[k].view).length} / {PAGES.length}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {confirmDeleteId === role.id ? (
                          <div className="flex items-center gap-2 bg-red-50 dark:bg-red-500/10 p-1 rounded-lg border border-red-100 dark:border-red-900/30">
                            <span className="text-[10px] font-bold text-red-600 dark:text-red-400 px-2 uppercase">Confirm?</span>
                            <button 
                              onClick={() => handleDeleteRole(role.id)}
                              className="px-3 py-1 bg-red-600 text-white rounded-md text-xs font-bold hover:bg-red-700 transition-colors"
                            >
                              Delete
                            </button>
                            <button 
                              onClick={() => setConfirmDeleteId(null)}
                              className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <button 
                              onClick={() => setEditingRole(role)} 
                              className="px-3 py-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors text-xs font-medium"
                            >
                              {isSystemRole && !roles.find(r => r.id === role.id) ? 'Customize' : 'Edit Permissions'}
                            </button>
                            {roles.find(r => r.id === role.id) && (
                              <button 
                                onClick={() => setConfirmDeleteId(role.id)} 
                                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Delete/Revert Role"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {allRoles.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-zinc-500">
                    No custom roles created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
