import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, addDoc, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';
import { useFirebase } from '../../contexts/FirebaseContext';
import { Plus, X, Edit2, Trash2 } from 'lucide-react';
import { deleteDoc } from '../../utils/audit';

export default function AgeCategories({ isDarkMode, colorMap, activeButtonColor }: any) {
  const { userData } = useFirebase();
  const [categories, setCategories] = useState<any[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  
  useEffect(() => {
    if (!userData?.uid) return;
    const cid = userData?.customerId || 'none';
    const q = query(collection(db, 'academyAgeCategories'), where('customerId', '==', cid));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCategories(data.sort((a: any, b: any) => b.startYear - a.startYear)); // youngest first
    }, (error) => {
      console.error('Firestore error in AgeCategories:', error);
    });
    return () => unsub();
  }, [userData?.customerId, userData?.uid]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userData?.uid) return;
    const cid = userData?.customerId || 'none';
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const startYear = parseInt(formData.get('startYear') as string, 10);
    const endYear = parseInt(formData.get('endYear') as string, 10);

    try {
      if (editingItem) {
        await setDoc(doc(db, 'academyAgeCategories', editingItem.id), {
          name, startYear, endYear, updatedAt: serverTimestamp()
        }, { merge: true });
        toast.success('Category updated');
      } else {
        await addDoc(collection(db, 'academyAgeCategories'), {
          customerId: cid,
          uid: userData.uid,
          name,
          startYear,
          endYear,
          createdAt: serverTimestamp()
        });
        toast.success('Category created');
      }
      setShowAddMenu(false);
      setEditingItem(null);
    } catch(err: any) {
      toast.error('Error saving: ' + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this age category?')) {
      try {
        await deleteDoc(doc(db, 'academyAgeCategories', id));
        toast.success('Deleted');
      } catch(err: any) {
        toast.error('Delete failed');
      }
    }
  };

  return (
    <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Age Categories</h2>
          <p className="text-xs text-zinc-500 font-medium mt-1">Define categories by birth year range</p>
        </div>
        <button 
          onClick={() => { setEditingItem(null); setShowAddMenu(true); }}
          className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}
        >
          <Plus size={16} /> New Category
        </button>
      </div>

      <div className="space-y-4">
         {categories.map(cat => (
            <div key={cat.id} className={`flex items-center justify-between p-4 rounded-xl border ${isDarkMode ? 'border-zinc-800 bg-zinc-950/50' : 'border-zinc-100 bg-zinc-50'}`}>
               <div>
                  <h3 className="font-bold">{cat.name}</h3>
                  <p className="text-sm text-zinc-500">Born {cat.startYear} - {cat.endYear}</p>
               </div>
               <div className="flex gap-2">
                 <button onClick={() => { setEditingItem(cat); setShowAddMenu(true); }} className="text-blue-500 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"><Edit2 size={16}/></button>
                 <button onClick={() => handleDelete(cat.id)} className="text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"><Trash2 size={16}/></button>
               </div>
            </div>
         ))}
         {categories.length === 0 && (
           <p className="text-zinc-500 text-center py-6">No age categories created yet.</p>
         )}
      </div>

      {showAddMenu && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
           <div className={`w-full max-w-md rounded-2xl p-6 ${isDarkMode ? 'bg-zinc-900 border border-zinc-800' : 'bg-white shadow-xl'}`}>
              <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-bold">{editingItem ? 'Edit' : 'New'} Category</h3>
                 <button onClick={() => setShowAddMenu(false)}><X size={20}/></button>
              </div>
              <form onSubmit={handleSave} className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-sm font-medium">Category Name</label>
                    <input name="name" defaultValue={editingItem?.name} placeholder="e.g. U14" required className={`w-full p-2.5 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <label className="text-sm font-medium">Start Year</label>
                      <input type="number" name="startYear" defaultValue={editingItem?.startYear} placeholder="e.g. 2012" required className={`w-full p-2.5 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} />
                   </div>
                   <div className="space-y-1">
                      <label className="text-sm font-medium">End Year</label>
                      <input type="number" name="endYear" defaultValue={editingItem?.endYear} placeholder="e.g. 2013" required className={`w-full p-2.5 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} />
                   </div>
                 </div>
                 <button type="submit" className={`w-full py-3 rounded-xl text-white font-bold ${colorMap[activeButtonColor] || 'bg-orange-500'}`}>Save Category</button>
              </form>
           </div>
        </div>
      )}
    </div>
  )
}
