import React, { useState, useEffect, useCallback } from 'react';
import { 
  Folder, File, FileText, Image as ImageIcon, Video, Youtube, 
  Plus, ArrowLeft, MoreVertical, Upload, Link as LinkIcon, 
  Trash2, Edit2, Search, X, Loader2, Download, ExternalLink,
  ChevronRight, LayoutGrid, List as ListIcon, Filter,
  FileSpreadsheet
} from 'lucide-react';
import { collection, onSnapshot, query, where, doc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../../firebase';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

import { useFirebase } from '../../contexts/FirebaseContext';
import { deleteDoc, setDoc, addDoc } from '../../utils/audit';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {},
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  toast.error(`Firestore Error: ${errInfo.error}`);
};

interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'file' | 'link';
  fileType?: 'pdf' | 'word' | 'jpg' | 'video' | 'youtube' | 'excel';
  url?: string;
  parentId: string | null;
  section: 'shared' | 'practical';
  uid: string;
  createdAt?: any;
  size?: number;
}

export default function SharedFolder({ currentUser, isDarkMode, colorMap, activeButtonColor, onDelete }: any) {
  const { userData } = useFirebase();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState<{id: string | null, name: string}[]>([{id: null, name: 'Root'}]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showAddFolder, setShowAddFolder] = useState(false);
  const [showAddYoutube, setShowAddYoutube] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingItem, setEditingItem] = useState<FileItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isUploading, setIsUploading] = useState(false);

  const resolveCustomerId = () => {
    let cid = userData?.customerId;
    if (!cid || ['none', 'null', 'undefined', ''].includes(cid)) {
      let supportCid = localStorage.getItem('bam_support_customer_id');
      let activeCid = localStorage.getItem('active_customer_id');
      if (supportCid && !['none', 'null', 'undefined', ''].includes(supportCid)) {
        return supportCid;
      }
      if (activeCid && !['none', 'null', 'undefined', ''].includes(activeCid)) {
        return activeCid;
      }
      return 'none';
    }
    return cid;
  };

  const currentFolderId = currentPath[currentPath.length - 1].id;

  useEffect(() => {
    if (!currentUser) return;
    
    // Get customerId from userData or fallback to localStorage
    let cid = resolveCustomerId();
    
    console.log("SharedFolder onSnapshot using cid:", cid);

    const q = query(
      collection(db, 'technicalFiles'), 
      where('customerId', '==', cid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: FileItem[] = [];
      snapshot.forEach((doc) => {
        const item = { id: doc.id, ...doc.data() } as FileItem;
        if (item.section === 'shared') {
          data.push(item);
        }
      });
      console.log("SharedFolder fetched files:", data.length, "Docs:", snapshot.docs.length);
      setFiles(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'technicalFiles');
    });
    return () => unsubscribe();
  }, [currentUser, userData?.customerId]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!currentUser) return;
    const cid = resolveCustomerId();
    setIsUploading(true);
    
    try {
      const uploadPromises = acceptedFiles.map(async (file) => {
        const fileType = file.type.includes('pdf') ? 'pdf' : 
                         file.type.includes('word') || file.type.includes('text') ? 'word' : 
                         file.type.includes('image') ? 'jpg' : 
                         file.type.includes('video') ? 'video' : 
                         file.type.includes('spreadsheet') || file.type.includes('excel') ? 'excel' : 'pdf';

        let downloadURL = '';
        try {
          const fileRef = ref(storage, `sharedFiles/${cid}/${Date.now()}_${file.name}`);
          const metadata = { contentType: file.type || 'application/octet-stream' };
          
          downloadURL = await new Promise<string>((resolve, reject) => {
            const uploadTask = uploadBytesResumable(fileRef, file, metadata);
            const timeoutId = setTimeout(() => {
              uploadTask.cancel();
              reject(new Error('Firebase Storage timeout. Make sure Storage is enabled in your Firebase Console.'));
            }, 60000); // 60 seconds

            uploadTask.on('state_changed', null, (error) => {
              clearTimeout(timeoutId);
              if (error.code !== 'storage/canceled') {
                reject(new Error(`Storage error: ${error.message}. Make sure Firebase Storage is enabled.`));
              } else {
                reject(new Error('Upload canceled'));
              }
            }, async () => {
              clearTimeout(timeoutId);
              try {
                const url = await getDownloadURL(uploadTask.snapshot.ref);
                resolve(url);
              } catch (e: any) {
                reject(new Error(`Failed to get URL: ${e?.message || 'Make sure Firebase Storage is enabled.'}`));
              }
            });
          });
          
        } catch (storageError: any) {
          console.error("Storage upload failed", storageError);
          toast.error(`File upload failed for ${file.name}: ${storageError.message}`);
          return false; // Skip this file
        }
        
        if (!downloadURL) return false;

        await addDoc(collection(db, 'technicalFiles'), {
          customerId: cid,
          name: file.name,
          type: 'file',
          fileType,
          url: downloadURL,
          size: file.size,
          parentId: currentFolderId,
          section: 'shared',
          uid: currentUser.uid,
          createdAt: serverTimestamp()
        });
        return true;
      });

      const results = await Promise.all(uploadPromises);
      const successCount = results.filter(Boolean).length;
      if (successCount > 0) {
        toast.success(`${successCount} file(s) uploaded successfully`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'technicalFiles');
    } finally {
      setIsUploading(false);
    }
  }, [currentUser, currentFolderId, userData?.customerId]);

  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({ 
    onDrop,
    noClick: true
  } as any);

  const onUploadClick = () => {
    open();
    setShowAddMenu(false);
  };

  const filteredFiles = files.filter(f => {
    const matchesPath = (f.parentId || null) === (currentFolderId || null);
    const safeName = f.name || '';
    const safeSearch = searchQuery || '';
    const matchesSearch = safeName.toLowerCase().includes(safeSearch.toLowerCase());
    return searchQuery ? matchesSearch : matchesPath;
  });

  const currentFiles = filteredFiles.sort((a, b) => {
    if (a.type === 'folder' && b.type !== 'folder') return -1;
    if (a.type !== 'folder' && b.type === 'folder') return 1;
    return (a.name || '').localeCompare(b.name || '');
  });

  const handleAddFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newFolderName.trim()) return;

    try {
      if (editingItem) {
        await setDoc(doc(db, 'technicalFiles', editingItem.id), { name: newFolderName }, { merge: true });
        toast.success('Folder renamed');
      } else {
        const cid = resolveCustomerId();
        await addDoc(collection(db, 'technicalFiles'), {
          customerId: cid,
          name: newFolderName,
          type: 'folder',
          parentId: currentFolderId,
          section: 'shared',
          uid: currentUser.uid,
          createdAt: serverTimestamp()
        });
        toast.success('Folder created');
      }
      setNewFolderName('');
      setShowAddFolder(false);
      setEditingItem(null);
    } catch (error) {
      handleFirestoreError(error, editingItem ? OperationType.UPDATE : OperationType.CREATE, 'technicalFiles');
    }
  };

  const handleAddYoutube = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    const cid = resolveCustomerId();
    const formData = new FormData(e.currentTarget);
    const youtubeData = {
      customerId: cid,
      name: formData.get('name') as string,
      type: 'link',
      fileType: 'youtube',
      url: formData.get('url') as string,
      parentId: currentFolderId,
      section: 'shared',
      uid: currentUser.uid,
      createdAt: serverTimestamp()
    };
    try {
      if (editingItem) {
        await setDoc(doc(db, 'technicalFiles', editingItem.id), youtubeData, { merge: true });
        toast.success('YouTube link updated');
      } else {
        await addDoc(collection(db, 'technicalFiles'), youtubeData);
        toast.success('YouTube link added');
      }
      setShowAddYoutube(false);
      setEditingItem(null);
    } catch (error) {
      handleFirestoreError(error, editingItem ? OperationType.UPDATE : OperationType.CREATE, 'technicalFiles');
    }
  };

  const handleDeleteItem = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(id);
      return;
    }
    // Fallback if no onDelete provided
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteDoc(doc(db, 'technicalFiles', id));
        toast.success('Deleted successfully');
      } catch (error) {
        toast.error('Failed to delete item');
        handleFirestoreError(error, OperationType.DELETE, 'technicalFiles');
      }
    }
  };

  const getIcon = (item: FileItem) => {
    if (item.type === 'folder') return <Folder className="text-blue-500 w-full h-full" fill="currentColor" fillOpacity={0.2} />;
    if (item.fileType === 'pdf') return <FileText className="text-rose-500 w-full h-full" />;
    if (item.fileType === 'word') return <FileText className="text-blue-600 w-full h-full" />;
    if (item.fileType === 'excel') return <FileSpreadsheet className="text-emerald-500 w-full h-full" />;
    if (item.fileType === 'jpg') return <ImageIcon className="text-amber-500 w-full h-full" />;
    if (item.fileType === 'video') return <Video className="text-purple-500 w-full h-full" />;
    if (item.fileType === 'youtube') return <Youtube className="text-red-600 w-full h-full" />;
    return <File className="text-zinc-500 w-full h-full" />;
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return kb.toFixed(1) + ' KB';
    return (kb / 1024).toFixed(1) + ' MB';
  };

  const handleViewFile = (url?: string, name?: string) => {
    if (!url) return;
    
    const lowerName = (name || '').toLowerCase();
    const isDoc = lowerName.endsWith('.doc') || lowerName.endsWith('.docx') || 
                  lowerName.endsWith('.xls') || lowerName.endsWith('.xlsx') || 
                  lowerName.endsWith('.ppt') || lowerName.endsWith('.pptx') || 
                  lowerName.endsWith('.pdf') || lowerName.endsWith('.csv');

    if (url.startsWith('data:')) {
      const newTab = window.open();
      if (newTab) {
        newTab.document.title = name || 'View File';
        newTab.document.body.style.margin = '0';
        newTab.document.write(`<iframe src="${url}" width="100%" height="100%" style="border:none;"></iframe>`);
      }
    } else if (isDoc) {
      window.open(`https://docs.google.com/viewer?url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDownloadFile = async (e: React.MouseEvent, url?: string, name?: string) => {
    e.stopPropagation();
    if (!url) return;
    try {
      if (url.startsWith('data:')) {
        const a = document.createElement('a');
        a.href = url;
        a.download = name || 'file';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
         const response = await fetch(url);
         const blob = await response.blob();
         const blobUrl = window.URL.createObjectURL(blob);
         const a = document.createElement('a');
         a.href = blobUrl;
         a.download = name || 'file';
         document.body.appendChild(a);
         a.click();
         document.body.removeChild(a);
         window.URL.revokeObjectURL(blobUrl);
      }
    } catch (err) {
       console.error("Download failed:", err);
       const a = document.createElement('a');
       a.href = url;
       a.download = name || 'file';
       a.target = '_blank';
       document.body.appendChild(a);
       a.click();
       document.body.removeChild(a);
    }
  };

  return (
    <div {...getRootProps()} className="relative min-h-[600px] flex flex-col">
      <input {...getInputProps()} />
      
      {isDragActive && (
        <div className="absolute inset-0 z-50 bg-orange-500/10 backdrop-blur-sm border-4 border-dashed border-orange-500 rounded-3xl flex items-center justify-center animate-in fade-in duration-200">
          <div className="text-center">
            <div className="w-20 h-20 bg-orange-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30">
              <Upload size={40} />
            </div>
            <h2 className="text-2xl font-black text-orange-600">Drop files to upload</h2>
            <p className="text-orange-600/70 font-bold uppercase tracking-widest text-xs mt-2">Release and wait for processing</p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-6 mb-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3 bg-zinc-100 dark:bg-zinc-800/50 p-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
            {currentPath.map((path, index) => (
              <React.Fragment key={path.id || 'root'}>
                {index > 0 && <ChevronRight size={14} className="text-zinc-400" />}
                <button 
                  onClick={() => setCurrentPath(currentPath.slice(0, index + 1))}
                  className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                    index === currentPath.length - 1 
                      ? (isDarkMode ? 'bg-zinc-800 text-white shadow-sm' : 'bg-white text-zinc-900 shadow-sm') 
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  {path.name}
                </button>
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <input 
                type="text" 
                placeholder="Search files..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full h-10 pl-10 pr-4 rounded-xl text-sm border shadow-sm outline-none transition-all focus:ring-2 ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 focus:ring-orange-500/20' 
                    : 'bg-white border-zinc-200 focus:border-orange-500 focus:ring-orange-500/10'
                }`}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-sm' : 'bg-white text-zinc-900 shadow-sm') : 'text-zinc-500'}`}
              >
                <LayoutGrid size={16} />
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? (isDarkMode ? 'bg-zinc-800 text-white shadow-sm' : 'bg-white text-zinc-900 shadow-sm') : 'text-zinc-500'}`}
              >
                <ListIcon size={16} />
              </button>
            </div>

            <div className="relative">
              <button 
                onClick={() => setShowAddMenu(!showAddMenu)}
                className={`${colorMap[activeButtonColor] || 'bg-orange-500'} text-white px-5 h-10 rounded-xl flex items-center gap-2 font-black uppercase tracking-widest text-[11px] shadow-lg shadow-orange-500/20 transition-all active:scale-95`}
              >
                <Plus size={16} strokeWidth={3} /> New
              </button>
              
              <AnimatePresence>
                {showAddMenu && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className={`absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl border overflow-hidden z-20 p-2 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 shadow-black' : 'bg-white border-zinc-200 shadow-zinc-200'}`}
                  >
                    <button onClick={() => { setShowAddFolder(true); setShowAddMenu(false); }} className={`w-full text-left px-4 py-3 text-xs font-black uppercase tracking-widest flex items-center gap-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-600'}`}>
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center font-black uppercase tracking-widest leading-none">
                        <Folder size={16} fill="currentColor" fillOpacity={0.2} />
                      </div>
                      Folder
                    </button>
                    <button onClick={onUploadClick} className={`w-full text-left px-4 py-3 text-xs font-black uppercase tracking-widest flex items-center gap-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-600'}`}>
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-black uppercase tracking-widest leading-none">
                        <Upload size={16} />
                      </div>
                      Upload Files
                    </button>
                    <button onClick={() => { setShowAddYoutube(true); setShowAddMenu(false); }} className={`w-full text-left px-4 py-3 text-xs font-black uppercase tracking-widest flex items-center gap-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-zinc-50 text-zinc-600'}`}>
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center font-black uppercase tracking-widest leading-none">
                        <Youtube size={16} />
                      </div>
                      Youtube Link
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {isUploading && (
        <div className="mb-6 p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center gap-4 text-orange-600 animate-pulse">
          <Loader2 className="animate-spin" size={20} />
          <span className="text-sm font-black uppercase tracking-widest">Processing uploads...</span>
        </div>
      )}

      {/* Content Area */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          <AnimatePresence mode="popLayout">
            {currentFiles.map(item => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={item.id}
                onClick={() => item.type === 'folder' && setCurrentPath([...currentPath, {id: item.id, name: item.name}])}
                className={`p-5 rounded-3xl border-2 flex flex-col items-center justify-center text-center transition-all relative group ${item.type === 'folder' ? 'cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50' : ''} ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700' : 'bg-white border-zinc-50 hover:border-zinc-200'}`}
              >
                <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all z-10">
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setEditingItem(item); 
                      if (item.fileType === 'youtube') {
                        setShowAddYoutube(true);
                      } else {
                        setShowAddFolder(true); 
                        setNewFolderName(item.name); 
                      }
                    }}
                    className="w-8 h-8 bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all shadow-sm"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button 
                    onClick={(e) => handleDeleteItem(item.id, e)}
                    className="w-8 h-8 bg-red-500/10 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                
                <div className="w-16 h-16 shrink-0 mt-2 mb-3 flex items-center justify-center relative">
                   {getIcon(item)}
                </div>
                
                <div className="w-full flex-1 flex flex-col justify-center min-h-[4rem]">
                  <span className="text-sm font-bold block line-clamp-2 px-2 leading-tight" title={item.name}>{item.name}</span>
                  <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mt-1.5 block">
                    {item.type === 'folder' ? 'Folder' : (item.fileType || 'File')}
                  </span>
                </div>

                {item.type !== 'folder' && (
                  <div className="mt-4 flex w-full gap-1.5 shrink-0">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleViewFile(item.url, item.name); }}
                      className="flex-1 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center justify-center gap-1 truncate"
                    >
                      {item.fileType === 'youtube' ? <Youtube size={12} className="shrink-0" /> : <ExternalLink size={12} className="shrink-0" />}
                      View
                    </button>
                    {item.fileType !== 'youtube' && (
                      <button 
                        onClick={(e) => handleDownloadFile(e, item.url, item.name)}
                        className="flex-1 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center justify-center gap-1 truncate"
                      >
                        <Download size={12} className="shrink-0" />
                        Save
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {currentFiles.length === 0 && !searchQuery && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-zinc-500 bg-zinc-50 dark:bg-zinc-900/30 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[3rem]">
              <Upload size={48} className="text-zinc-300 mb-4" />
              <p className="text-lg font-black text-zinc-400">Empty Folder</p>
              <p className="text-xs font-bold uppercase tracking-widest mt-1">Drag and drop files to get started</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Name</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Type</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Size</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentFiles.map(item => (
                <tr 
                  key={item.id} 
                  onClick={() => item.type === 'folder' && setCurrentPath([...currentPath, {id: item.id, name: item.name}])}
                  className={`border-b border-zinc-100 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors ${item.type === 'folder' ? 'cursor-pointer' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 shrink-0">
                        {getIcon(item)}
                      </div>
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">
                      {item.type === 'folder' ? 'Folder' : (item.fileType || 'File')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-xs font-medium text-zinc-500 tabular-nums">{item.type === 'folder' ? '-' : formatSize(item.size)}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       {item.type !== 'folder' && (
                         <>
                           <button onClick={(e) => { e.stopPropagation(); handleViewFile(item.url, item.name); }} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                             <ExternalLink size={16} />
                           </button>
                           <button onClick={(e) => handleDownloadFile(e, item.url, item.name)} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                             {item.fileType === 'youtube' ? <Youtube size={16} /> : <Download size={16} />}
                           </button>
                         </>
                       )}
                       <button onClick={(e) => { 
                         e.stopPropagation(); 
                         setEditingItem(item); 
                         if (item.fileType === 'youtube') {
                           setShowAddYoutube(true);
                         } else {
                           setShowAddFolder(true); 
                           setNewFolderName(item.name); 
                         }
                       }} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                         <Edit2 size={16} />
                       </button>
                       <button onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id, e); }} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                         <Trash2 size={16} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Folder Modal */}
      <AnimatePresence>
        {showAddFolder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-sm rounded-[2.5rem] p-8 ${isDarkMode ? 'bg-zinc-950 border border-zinc-800' : 'bg-white shadow-2xl overflow-hidden'}`}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black tracking-tight">{editingItem ? (editingItem.type !== 'folder' ? 'Rename File' : 'Rename Folder') : 'New Folder'}</h2>
                <button onClick={() => { setShowAddFolder(false); setEditingItem(null); setNewFolderName(''); }} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                   <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddFolder}>
                <div className="space-y-1.5 mb-8">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">{editingItem && editingItem.type !== 'folder' ? 'File Name' : 'Folder Name'}</label>
                  <input 
                    autoFocus
                    value={newFolderName}
                    onChange={e => setNewFolderName(e.target.value)}
                    placeholder="Enter folder name..." 
                    required 
                    className={`w-full h-12 px-4 rounded-xl border outline-none transition-all focus:ring-2 ${
                      isDarkMode 
                        ? 'bg-zinc-900 border-zinc-800 focus:ring-orange-500/20' 
                        : 'bg-white border-zinc-200 focus:ring-orange-500/10'
                    }`} 
                  />
                </div>
                <div className="flex gap-3">
                  <button 
                    type="button" 
                    onClick={() => { setShowAddFolder(false); setEditingItem(null); setNewFolderName(''); }} 
                    className={`flex-1 h-12 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${isDarkMode ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'}`}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className={`flex-1 h-12 ${colorMap[activeButtonColor] || 'bg-orange-500'} text-white rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-orange-500/20 transition-all active:scale-95`}
                  >
                    {editingItem ? 'Rename' : 'Create Folder'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Youtube Modal */}
      <AnimatePresence>
        {showAddYoutube && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`w-full max-w-md rounded-[2.5rem] p-8 ${isDarkMode ? 'bg-zinc-950 border border-zinc-800' : 'bg-white shadow-2xl overflow-hidden'}`}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black tracking-tight">{editingItem ? 'Edit Video' : 'Add Video'}</h2>
                <button onClick={() => { setShowAddYoutube(false); setEditingItem(null); }} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                   <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddYoutube} className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Video Title</label>
                  <input name="name" defaultValue={editingItem?.name} placeholder="e.g. Training Highlights" required className={`w-full h-12 px-4 rounded-xl border outline-none ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">YouTube URL</label>
                  <input name="url" defaultValue={editingItem?.url} type="url" placeholder="https://youtube.com/watch?v=..." required className={`w-full h-12 px-4 rounded-xl border outline-none ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => { setShowAddYoutube(false); setEditingItem(null); }} className={`flex-1 h-12 rounded-xl font-black uppercase tracking-widest text-xs ${isDarkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>Cancel</button>
                  <button type="submit" className={`flex-1 h-12 ${colorMap[activeButtonColor] || 'bg-orange-500'} text-white rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-orange-500/20`}>
                    {editingItem ? 'Update Video' : 'Add to Collection'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
