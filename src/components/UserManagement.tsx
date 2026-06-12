import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, where, deleteField } from 'firebase/firestore';
import { db, firebaseConfig } from '../firebase';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { useFirebase } from '../contexts/FirebaseContext';
import { UserData, UserRole } from '../types';
import { toast } from 'sonner';
import { Plus, Trash2, ShieldCheck, Mail, Building2, Users, X, Lock } from 'lucide-react';

import { RoleManagement } from './RoleManagement';
import { Role } from '../types';

import { setDoc, deleteDoc } from '../utils/audit';

export const UserManagement: React.FC<{ branches: any[], teams: any[] }> = ({ branches, teams }) => {
  const { userData } = useFirebase();
  const [users, setUsers] = useState<UserData[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('coach');
  const [branchId, setBranchId] = useState('');
  const [teamIds, setTeamIds] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');

  useEffect(() => {
    if (!['admin', 'bam_super_admin', 'bam_support'].includes(userData?.role || '')) return;
    const q = query(collection(db, 'academyUsers'), where('customerId', '==', userData?.customerId || 'none'));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(d => ({ ...d.data(), uid: d.id } as UserData)));
    }, (error) => {
      console.error('Firestore Error in UserManagement:', error);
    });
    
    const qRoles = query(collection(db, 'academyRoles'), where('customerId', '==', userData?.customerId || 'none'));
    const unsubRoles = onSnapshot(qRoles, (snap) => {
      setRoles(snap.docs.map(d => ({ ...d.data(), id: d.id } as Role)));
    }, (error) => {
      console.error('Firestore Error in UserManagement roles:', error);
    });
    
    return () => { unsub(); unsubRoles(); };
  }, [userData]);

  if (!['admin', 'bam_super_admin', 'bam_support'].includes(userData?.role || '')) {
    return <div className="p-8 text-center text-zinc-500">Unauthorized access.</div>;
  }

  const openEditModal = (user: UserData) => {
    setEditingUser(user);
    setEmail(user.email);
    setName(user.name);
    setRole(user.role);
    setBranchId(user.branchId || '');
    setTeamIds(user.teamIds || []);
    setPassword('');
    setShowAddUser(true);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedEmail = email.trim();
    const isGmail = trimmedEmail.toLowerCase().endsWith('@gmail.com');
    const needsAuthAccount = !isGmail || password.length > 0;

    if (!editingUser && needsAuthAccount && password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedEmail = trimmedEmail.includes('@') ? trimmedEmail : `${trimmedEmail.replace(/\s+/g, '_')}@academy.local`;
      const docId = editingUser ? editingUser.uid : formattedEmail.toLowerCase();
      
      if (!editingUser && needsAuthAccount) {
        // Create user in Firebase Auth using a secondary app to avoid logging out the admin
        const secondaryApp = getApps().find(app => app.name === "SecondaryApp") || initializeApp(firebaseConfig, "SecondaryApp");
        const secondaryAuth = getAuth(secondaryApp);
        
        const userCredential = await createUserWithEmailAndPassword(secondaryAuth, formattedEmail, password);
        await secondaryAuth.signOut();
      }
      
      // Save user data to Firestore
      const newUserData: any = {
        email: formattedEmail,
        name,
        role,
        isActive: editingUser?.isActive ?? true,
      };

      if (!editingUser) {
        newUserData.customerId = userData?.customerId || 'none';
      }
      
      // Determine scope from selected role
      const selectedRoleObj = roles.find(r => r.id === role) || 
        [{ id: 'admin', scope: 'global' }, { id: 'branch_manager', scope: 'branch' }, { id: 'technical_director', scope: 'global' }, { id: 'coach', scope: 'team' }].find(r => r.id === role);
      
      const roleScope = selectedRoleObj?.scope || 'global';

      if (roleScope === 'branch') {
        newUserData.branchId = branchId || '';
        newUserData.teamIds = [];
      } else if (roleScope === 'team') {
        newUserData.teamIds = teamIds || [];
        newUserData.branchId = '';
      } else {
        newUserData.branchId = '';
        newUserData.teamIds = [];
      }

      // Scrub any potentially undefined fields just in case
      Object.keys(newUserData).forEach(key => {
        if (newUserData[key] === undefined) {
          delete newUserData[key];
        }
      });

      await setDoc(doc(db, 'academyUsers', docId), newUserData, { merge: true });

      toast.success(editingUser ? 'User updated successfully' : (needsAuthAccount ? 'User account created successfully' : 'Gmail user added (they can now log in with Google)'));
      setShowAddUser(false);
      setEditingUser(null);
      setEmail('');
      setPassword('');
      setName('');
      setRole('coach');
      setBranchId('');
      setTeamIds([]);
    } catch (error: any) {
      console.error('Error creating user:', error);
      if (error.code === 'auth/operation-not-allowed') {
        toast.error(
          <div className="space-y-2">
            <p className="font-bold">Email/Password provider is disabled.</p>
            <p className="text-xs">To fix this, go to Firebase Console &gt; Authentication &gt; Sign-in method and enable "Email/Password".</p>
          </div>,
          { duration: 6000 }
        );
      } else {
        toast.error(error.message || 'Failed to create user');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'academyUsers', uid));
      toast.success('User access removed');
      setConfirmDeleteUid(null);
    } catch (error) {
      toast.error('Failed to remove user');
    }
  };

  const toggleUserStatus = async (user: UserData) => {
    try {
      const newStatus = user.isActive === undefined ? false : !user.isActive;
      await setDoc(doc(db, 'academyUsers', user.uid), { isActive: newStatus }, { merge: true });
      toast.success(`User ${newStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const toggleTeamSelection = (id: string) => {
    setTeamIds(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-500/10 pb-4 mb-8">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Access Management</h2>
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Manage roles and permissions for academy staff</p>
        </div>
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'users' ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300'}`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab('roles')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'roles' ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300'}`}
          >
            Roles
          </button>
        </div>
      </div>

      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowAddUser(true)}
              className="h-10 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-orange-500/20 whitespace-nowrap"
            >
              <Plus size={16} strokeWidth={3} /> Add User
            </button>
          </div>

      {showAddUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center flex-shrink-0">
              <div>
                <h3 className="text-lg font-bold">{editingUser ? 'Edit Access' : 'Grant Access'}</h3>
                <p className="text-[10px] text-zinc-500">Add users to the academy module</p>
              </div>
              <button onClick={() => { setShowAddUser(false); setEditingUser(null); }} className="text-zinc-400 hover:text-zinc-600 text-2xl">×</button>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <div className="px-6 pt-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl text-[11px] text-blue-700 dark:text-blue-300">
                  <p className="font-bold mb-1 flex items-center gap-1">
                    <ShieldCheck size={12} /> Setup Instructions:
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    <li>To use passwords, enable <b>Email/Password</b> in Firebase Console &gt; Authentication &gt; Sign-in method.</li>
                    <li>Gmail users can be added without a password and will log in via Google.</li>
                  </ul>
                </div>
              </div>

              <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email or Username</label>
                <input required type="text" value={email} onChange={e => setEmail(e.target.value)} disabled={!!editingUser} className="w-full p-2 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700 disabled:opacity-50" placeholder="user@gmail.com OR username" />
                <p className="text-[10px] text-zinc-500 mt-1">Gmail users can log in via Google. Others use username@academy.local</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} disabled={!!editingUser} className="w-full p-2 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700 disabled:opacity-50" placeholder={editingUser ? 'Cannot change password here' : (email.endsWith('@gmail.com') ? 'Optional for Gmail' : 'Required (min 6 chars)')} />
                {email.endsWith('@gmail.com') && !password && !editingUser && (
                  <p className="text-[10px] text-blue-500 mt-1">Leaving password blank will allow this user to log in with Google only.</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="w-full p-2 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700">
                  <option value="coach">Coach (Team Level)</option>
                  <option value="branch_manager">Branch Manager (Branch Level)</option>
                  <option value="technical_director">Technical Director (Global)</option>
                  <option value="admin">Admin (Global)</option>
                  {roles.filter(r => !['admin', 'branch_manager', 'technical_director', 'coach'].includes(r.id)).map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.scope === 'branch' ? 'Branch Level' : r.scope === 'team' ? 'Team Level' : 'Global'})</option>
                  ))}
                </select>
              </div>

              {(() => {
                const selectedRoleObj = roles.find(r => r.id === role) || 
                  [{ id: 'admin', scope: 'global' }, { id: 'branch_manager', scope: 'branch' }, { id: 'technical_director', scope: 'global' }, { id: 'coach', scope: 'team' }].find(r => r.id === role);
                const roleScope = selectedRoleObj?.scope || 'global';

                return (
                  <>
                    {roleScope === 'branch' && (
                      <div>
                        <label className="block text-sm font-medium mb-1">Assigned Branch</label>
                        <select required value={branchId} onChange={e => setBranchId(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700">
                          <option value="">Select Branch</option>
                          {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                      </div>
                    )}

                    {roleScope === 'team' && (
                      <div>
                        <label className="block text-sm font-medium mb-1 flex items-center gap-2">
                          Assigned Teams
                          <span className="text-[10px] font-normal text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400 px-2 py-0.5 rounded-full">Portal access only. Use Teams tab for official roles.</span>
                        </label>
                        <div className="max-h-40 overflow-y-auto border rounded-lg p-2 dark:border-zinc-700 space-y-1">
                          {teams.map(t => (
                            <label key={t.id} className="flex items-center gap-2 p-1 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded cursor-pointer">
                              <input type="checkbox" checked={teamIds.includes(t.id)} onChange={() => toggleTeamSelection(t.id)} />
                              <span className="text-sm">{t.name} ({t.ageCategory})</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => { setShowAddUser(false); setEditingUser(null); }} className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : (editingUser ? 'Save Changes' : 'Create User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    )}

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50/50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">User Identity</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Security Clearance</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Scope</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Account Status</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400 text-right">Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {users.map(user => (
                    <tr key={user.uid} className="hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-black text-xs">
                            {user.name?.[0].toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="font-black text-sm uppercase tracking-tight dark:text-zinc-100">{user.name}</div>
                            <div className="text-zinc-500 dark:text-zinc-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 mt-0.5"><Mail size={12}/> {user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-600 dark:text-blue-400">
                          <ShieldCheck size={14} />
                          {roles.find(r => r.id === user.role)?.name || user.role?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-tight">
                          {user.role === 'branch_manager' && (
                            <div className="flex items-center gap-1.5"><Building2 size={13}/> {branches.find(b => b.id === user.branchId)?.name || 'Unknown Branch'}</div>
                          )}
                          {user.role === 'coach' && (
                            <div className="flex items-center gap-1.5"><Users size={13}/> {user.teamIds?.length || 0} Assignments</div>
                          )}
                          {user.role === 'admin' || user.role === 'technical_director' ? (
                            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400"><Lock size={13}/> Full System Access</div>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleUserStatus(user)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                            user.isActive !== false 
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20' 
                              : 'bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20'
                          }`}
                        >
                          {user.isActive !== false ? 'Active Account' : 'Suspended'}
                        </button>
                      </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {confirmDeleteUid === user.uid ? (
                      <div className="flex items-center gap-2 bg-red-50 dark:bg-red-500/10 p-1 rounded-lg border border-red-100 dark:border-red-900/30">
                        <span className="text-[10px] font-bold text-red-600 dark:text-red-400 px-2 uppercase">Confirm?</span>
                        <button 
                          onClick={() => handleDeleteUser(user.uid)}
                          className="px-3 py-1 bg-red-600 text-white rounded-md text-xs font-bold hover:bg-red-700 transition-colors"
                        >
                          Delete
                        </button>
                        <button 
                          onClick={() => setConfirmDeleteUid(null)}
                          className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button onClick={() => openEditModal(user)} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                          Edit
                        </button>
                        <button onClick={() => setConfirmDeleteUid(user.uid)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      </div>
      )}

      {activeTab === 'roles' && (
        <RoleManagement />
      )}
    </div>
  );
};
