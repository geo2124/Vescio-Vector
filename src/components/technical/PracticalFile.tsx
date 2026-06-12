import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Folder, File, FileText, Image as ImageIcon, Video, Plus, Upload, FilePlus, X, Save, Trash2, Edit2, ArrowRight, Send, CheckSquare, Square, Pencil, ExternalLink, Download } from 'lucide-react';
import { collection, onSnapshot, query, where, doc } from 'firebase/firestore';
import { db, storage } from '../../firebase';
import { useFirebase } from '../../contexts/FirebaseContext';
import { toast } from 'sonner';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

const uploadFile = async (file: File, path: string) => {
  if (!file) return '';
  return new Promise<string>((resolve, reject) => {
    const fileRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const metadata = { contentType: file.type || 'application/octet-stream' };
    const uploadTask = uploadBytesResumable(fileRef, file, metadata);

    const timeout = setTimeout(() => {
      uploadTask.cancel();
      reject(new Error('Firebase Storage timeout. Make sure Storage is enabled in your Firebase Console.'));
    }, 120000); // 120 seconds timeout

    uploadTask.on(
      'state_changed',
      null,
      (error) => {
        clearTimeout(timeout);
        // Ignore the error if we cancelled it intentionally
        if (error.code !== 'storage/canceled') {
          console.error("Storage upload failed", error);
          reject(new Error(`Storage error: ${error.message}. Make sure Firebase Storage is enabled.`));
        } else {
          reject(new Error('Upload canceled'));
        }
      },
      async () => {
        clearTimeout(timeout);
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err: any) {
          reject(new Error(`Failed to get URL: ${err?.message || 'Make sure Firebase Storage is enabled.'}`));
        }
      }
    );
  });
};

const TacticalBoard = lazy(() => import('../TacticalBoard').then(m => ({ default: m.TacticalBoard })));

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
  throw new Error(JSON.stringify(errInfo));
};

type FileItem = {
  id: string;
  name: string;
  type: 'folder' | 'file' | 'form';
  fileType?: 'pdf' | 'word' | 'jpg' | 'excel';
  url?: string;
  parentId: string | null;
  section: 'shared' | 'practical';
  uid: string;
  content?: string;
  questions?: any[];
};

export default function PracticalFile({ currentUser, isDarkMode, colorMap, activeButtonColor, onDelete, sport = 'football' }: any) {
  const { userData } = useFirebase();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState<{id: string | null, name: string}[]>([{id: null, name: 'Practical File'}]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showAddFolder, setShowAddFolder] = useState(false);
  const [showAddFile, setShowAddFile] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingItem, setEditingItem] = useState<FileItem | null>(null);
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Form Builder State
  const [formTitle, setFormTitle] = useState('');
  const [questions, setQuestions] = useState<{id: string, type: string, text: string, options: string[], drawings?: any[], attachmentUrl?: string, attachmentName?: string, mediaUrl?: string, mediaType?: 'video' | 'youtube' | 'image'}[]>([]);

  const [coaches, setCoaches] = useState<any[]>([]);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedCoaches, setSelectedCoaches] = useState<string[]>([]);
  const [itemToSend, setItemToSend] = useState<FileItem | null>(null);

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

  useEffect(() => {
    const cid = resolveCustomerId();
    const q = query(collection(db, 'academyCoaches'), where('customerId', '==', cid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCoaches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).filter((c: any) => !c.isArchived));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academyCoaches'));
    return () => unsubscribe();
  }, [userData?.customerId]);

  const handleSendToCoaches = async () => {
    if (!currentUser || !itemToSend || selectedCoaches.length === 0) return;

    try {
      const cid = resolveCustomerId();
      const submissionPromises = selectedCoaches.map(coachId => {
        return addDoc(collection(db, 'academySubmissions'), {
          itemId: itemToSend.id,
          itemName: itemToSend.name,
          itemType: itemToSend.type,
          fileType: itemToSend.fileType || null,
          url: itemToSend.url || null,
          content: itemToSend.type === 'form' ? { questions: itemToSend.questions || [] } : (itemToSend.content || null),
          status: 'pending',
          coachId: coachId,
          assignedBy: currentUser.uid,
          date: new Date().toISOString(),
          reply: null,
          replyDate: null
        });
      });

      await Promise.all(submissionPromises);
      toast.success('Successfully assigned to coaches');
      setShowSendModal(false);
      setSelectedCoaches([]);
      setItemToSend(null);
    } catch (error) {
      toast.error('Failed to assign to coaches');
      handleFirestoreError(error, OperationType.CREATE, 'academySubmissions');
    }
  };

  const [showSubmissions, setShowSubmissions] = useState(false);
  const [submissions, setSubmissions] = useState<any[]>([]);

  useEffect(() => {
    const cid = resolveCustomerId();
    const q = query(collection(db, 'academySubmissions'), where('customerId', '==', cid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubmissions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, 'academySubmissions'));
    return () => unsubscribe();
  }, [userData?.customerId]);

  const currentFolderId = currentPath[currentPath.length - 1].id;

  useEffect(() => {
    if (!currentUser) return;
    
    const cid = resolveCustomerId();
    
    const q = query(
      collection(db, 'technicalFiles'), 
      where('customerId', '==', cid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: FileItem[] = [];
      snapshot.forEach((doc) => {
        const item = { id: doc.id, ...doc.data() } as FileItem;
        if (item.section === 'practical') {
          data.push(item);
        }
      });
      console.log("PracticalFile fetched files:", data.length, "Docs:", snapshot.docs.length);
      setFiles(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'technicalFiles');
    });
    return () => unsubscribe();
  }, [currentUser, userData?.customerId]);

  const currentFiles = files.filter(f => (f.parentId || null) === (currentFolderId || null));

  const handleAddFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newFolderName.trim()) return;
    const cid = resolveCustomerId();
    const folderData = {
      name: newFolderName,
      type: 'folder',
      parentId: currentFolderId,
      section: 'practical',
      uid: currentUser.uid,
      createdAt: new Date().toISOString()
    };

    try {
      const folderDoc = editingItem ? doc(db, 'technicalFiles', editingItem.id) : doc(collection(db, 'technicalFiles'));
      await setDoc(folderDoc, folderData, { merge: true });
      toast.success(editingItem ? 'Folder renamed' : 'Folder created');
      setNewFolderName('');
      setShowAddFolder(false);
      setEditingItem(null);
    } catch (error) {
      toast.error('Failed to save folder');
      handleFirestoreError(error, editingItem ? OperationType.UPDATE : OperationType.CREATE, 'technicalFiles');
    }
  };

  const handleAddFile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;
    const cid = resolveCustomerId();

    try {
      setIsUploading(true);
      const formData = new FormData(e.currentTarget);
      
      let downloadURL = formData.get('url') as string || (editingItem?.url || '#');
      
      if (fileToUpload) {
        try {
          downloadURL = await uploadFile(fileToUpload, `practicalFiles/${cid}`);
        } catch (e: any) {
             console.error("Upload process failed.", e);
             toast.error(e.message || 'Upload failed. Please try again. Make sure Firebase Storage is enabled in the Firebase Console.');
             setIsUploading(false);
             return;
        }
      }

      const fileData = {
        customerId: cid,
        name: formData.get('name') as string,
        type: 'file',
        fileType: formData.get('fileType') as string,
        url: downloadURL,
        parentId: currentFolderId,
        section: 'practical',
        uid: currentUser.uid,
        createdAt: new Date().toISOString()
      };

      const fileDoc = editingItem ? doc(db, 'technicalFiles', editingItem.id) : doc(collection(db, 'technicalFiles'));
      await setDoc(fileDoc, fileData, { merge: true });
      toast.success(editingItem ? 'File updated' : 'File uploaded');
      setShowAddFile(false);
      setEditingItem(null);
      setFileToUpload(null);
    } catch (error) {
      toast.error('Failed to save file');
      handleFirestoreError(error, editingItem ? OperationType.UPDATE : OperationType.CREATE, 'technicalFiles');
    } finally {
      setIsUploading(false);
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

  const handleSaveForm = async () => {
    if (!currentUser || !userData?.customerId || !formTitle.trim()) return;
    try {
      const formDoc = editingItem 
        ? doc(db, 'technicalFiles', editingItem.id)
        : doc(collection(db, 'technicalFiles'));
        
      const cid = resolveCustomerId();
      await setDoc(formDoc, {
        customerId: cid,
        name: formTitle,
        type: 'form',
        questions: questions,
        parentId: currentFolderId,
        section: 'practical',
        uid: currentUser.uid,
        createdAt: new Date().toISOString()
      }, { merge: true });
      
      toast.success(editingItem ? 'Form updated successfully' : 'Form saved successfully');
      setShowAddForm(false);
      setFormTitle('');
      setQuestions([]);
      setEditingItem(null);
    } catch (error) {
      toast.error('Failed to save form');
      handleFirestoreError(error, OperationType.WRITE, 'technicalFiles');
    }
  };

  const addQuestion = (type: string) => {
    setQuestions([...questions, { id: Date.now().toString(), type, text: '', options: type === 'multiple_choice' ? ['Option 1'] : [] }]);
  };

  const handleViewFile = (e: React.MouseEvent, url?: string, name?: string) => {
    e.stopPropagation();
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

  const getIcon = (item: FileItem) => {
    if (item.type === 'folder') return <Folder className="text-green-500" fill="currentColor" />;
    if (item.type === 'form') return <FilePlus className="text-orange-500" />;
    if (item.fileType === 'pdf') return <FileText className="text-red-500" />;
    if (item.fileType === 'word') return <FileText className="text-blue-600" />;
    if (item.fileType === 'excel') return <FileText className="text-green-600" />;
    if (item.fileType === 'jpg') return <ImageIcon className="text-yellow-500" />;
    return <File className="text-zinc-500" />;
  };

  if (showAddForm) {
    return (
      <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Create Form / Test</h2>
          <button onClick={() => setShowAddForm(false)} className="text-zinc-500 hover:text-zinc-800"><X /></button>
        </div>
        
        <input 
          value={formTitle}
          onChange={e => setFormTitle(e.target.value)}
          placeholder="Form Title" 
          className={`w-full text-2xl font-bold p-4 rounded-xl border mb-6 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} 
        />

        <div className="space-y-6 mb-8">
          {questions.map((q, index) => (
            <div key={q.id} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-zinc-50 border-zinc-200'}`}>
              <div className="flex justify-between items-start mb-4">
                <span className="font-bold text-zinc-500">Question {index + 1} ({q.type?.replace('_', ' ')})</span>
                <button onClick={() => setQuestions(questions.filter(qu => qu.id !== q.id))} className="text-red-500"><X size={16} /></button>
              </div>
              <input 
                value={q.text}
                onChange={e => {
                  const newQ = [...questions];
                  newQ[index].text = e.target.value;
                  setQuestions(newQ);
                }}
                placeholder="Question text..." 
                className={`w-full p-3 rounded-xl border mb-4 ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-300'}`} 
              />
              {q.type === 'multiple_choice' && (
                <div className="space-y-2 pl-4">
                  {q.options.map((opt, optIndex) => (
                    <div key={optIndex} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full border border-zinc-400" />
                      <input 
                        value={opt}
                        onChange={e => {
                          const newQ = [...questions];
                          newQ[index].options[optIndex] = e.target.value;
                          setQuestions(newQ);
                        }}
                        className={`flex-1 p-2 rounded-lg text-sm border ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-300'}`} 
                      />
                    </div>
                  ))}
                  <button 
                    onClick={() => {
                      const newQ = [...questions];
                      newQ[index].options.push(`Option ${newQ[index].options.length + 1}`);
                      setQuestions(newQ);
                    }}
                    className="text-sm text-blue-500 hover:underline mt-2"
                  >
                    + Add Option
                  </button>
                </div>
              )}
              {q.type === 'file_upload' && (
                <div className="mt-4">
                  {q.attachmentUrl ? (
                    <div className="flex items-center justify-between p-3 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                      <span className="text-sm font-bold text-blue-600 truncate">{q.attachmentName}</span>
                      <button onClick={() => {
                        const newQ = [...questions];
                        newQ[index].attachmentUrl = undefined;
                        newQ[index].attachmentName = undefined;
                        setQuestions(newQ);
                      }} className="text-red-500 hover:bg-red-100 p-1 rounded"><X size={16} /></button>
                    </div>
                  ) : (
                    <label className={`flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl cursor-pointer ${isDarkMode ? 'border-zinc-700 bg-zinc-900 hover:bg-zinc-800' : 'border-zinc-300 bg-zinc-50 hover:bg-zinc-100'} transition-all`}>
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload size={20} className="text-zinc-500 mb-2" />
                        <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Click to upload file</p>
                      </div>
                      <input type="file" className="hidden" onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !currentUser) return;
                        const toastId = toast.loading('Uploading file...');
                        try {
                          const url = await uploadFile(file, 'practicalFiles/forms');
                          toast.dismiss(toastId);
                          if (url) {
                            const newQ = [...questions];
                            newQ[index].attachmentUrl = url;
                            newQ[index].attachmentName = file.name;
                            setQuestions(newQ);
                            toast.success('Uploaded');
                          }
                        } catch (err) {
                          toast.dismiss(toastId);
                          toast.error('Upload failed');
                        }
                      }} />
                    </label>
                  )}
                </div>
              )}
              {q.type === 'media' && (
                <div className="mt-4 space-y-3">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="YouTube URL" 
                      className={`flex-1 p-3 rounded-xl border text-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-zinc-300'}`}
                      onBlur={(e) => {
                         if(e.target.value) {
                           const newQ = [...questions];
                           newQ[index].mediaUrl = e.target.value;
                           newQ[index].mediaType = 'youtube';
                           setQuestions(newQ);
                         }
                      }}
                      defaultValue={q.mediaType === 'youtube' ? q.mediaUrl : ''}
                    />
                    <div className="flex items-center px-4 font-bold text-zinc-500 text-xs uppercase">OR</div>
                    <label className={`cursor-pointer px-4 py-3 rounded-xl border flex items-center gap-2 text-sm transition-all ${isDarkMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700' : 'bg-zinc-100 border-zinc-200 hover:bg-zinc-200'}`}>
                      <Upload size={16} /> Upload Photo/Video
                      <input type="file" accept="video/*,image/*" className="hidden" onChange={async (e) => {
                         const file = e.target.files?.[0];
                         if (!file || !currentUser) return;
                         const toastId = toast.loading('Uploading media...');
                         try {
                           const url = await uploadFile(file, 'practicalFiles/forms/media');
                           toast.dismiss(toastId);
                           if (url) {
                             const newQ = [...questions];
                             newQ[index] = {
                               ...newQ[index],
                               mediaUrl: url,
                               mediaType: file.type.startsWith('image/') ? 'image' : 'video'
                             };
                             setQuestions(newQ);
                             toast.success('Uploaded');
                           }
                         } catch (err) {
                           toast.dismiss(toastId);
                           toast.error('Upload failed');
                         }
                      }} />
                    </label>
                  </div>
                  {q.mediaUrl && (
                     <div className="p-4 border rounded-xl bg-zinc-50 dark:bg-zinc-900 group relative">
                        {q.mediaType === 'image' && <img src={q.mediaUrl} alt="" className="max-h-48 rounded-lg mx-auto" />}
                        {q.mediaType === 'video' && <video src={q.mediaUrl} controls className="max-h-48 rounded-lg mx-auto" />}
                        {q.mediaType === 'youtube' && (
                          <iframe 
                            src={q.mediaUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')} 
                            className="w-full h-48 rounded-lg" 
                            allowFullScreen
                          />
                        )}
                        <button onClick={() => {
                          const newQ = [...questions];
                          newQ[index].mediaUrl = undefined;
                          newQ[index].mediaType = undefined;
                          setQuestions(newQ);
                        }} className="absolute top-2 right-2 p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors"><X size={14}/></button>
                     </div>
                  )}
                </div>
              )}
              {q.type === 'drawing' && (
                <div className="mt-4">
                   <Suspense fallback={<div className="h-48 w-full bg-zinc-100 dark:bg-zinc-900 rounded-xl animate-pulse flex items-center justify-center font-bold text-zinc-400 text-xs">Loading Tactical Board...</div>}>
                      <TacticalBoard 
                        sport={sport}
                        isDarkMode={isDarkMode}
                        initialLines={q.drawings || []}
                        onChange={(lines) => {
                          const newQ = [...questions];
                          newQ[index].drawings = lines;
                          setQuestions(newQ);
                        }}
                      />
                   </Suspense>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <button onClick={() => addQuestion('short_answer')} className={`px-4 py-2 rounded-lg text-sm border ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}>+ Short Answer</button>
          <button onClick={() => addQuestion('paragraph')} className={`px-4 py-2 rounded-lg text-sm border ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}>+ Paragraph</button>
          <button onClick={() => addQuestion('multiple_choice')} className={`px-4 py-2 rounded-lg text-sm border ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}>+ Multiple Choice</button>
          <button onClick={() => addQuestion('drawing')} className={`px-4 py-2 rounded-lg text-sm border ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'} flex items-center gap-1`}><Pencil size={14} /> + Drawing Board</button>
          <button onClick={() => addQuestion('file_upload')} className={`px-4 py-2 rounded-lg text-sm border ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}>+ File Upload</button>
          <button onClick={() => addQuestion('media')} className={`px-4 py-2 rounded-lg text-sm border ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}>+ Photo/Video Block</button>
        </div>

        <div className="flex justify-end pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <button 
            onClick={handleSaveForm}
            className={`${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2`}
          >
            <Save size={20} /> Save Form
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2 text-lg font-bold">
          {currentPath.map((path, index) => (
            <React.Fragment key={path.id || 'root'}>
              {index > 0 && <span className="text-zinc-400">/</span>}
              <button 
                onClick={() => { setCurrentPath(currentPath.slice(0, index + 1)); setShowSubmissions(false); }}
                className={`hover:text-orange-500 transition-colors ${index === currentPath.length - 1 && !showSubmissions ? (isDarkMode ? 'text-white' : 'text-black') : 'text-zinc-500'}`}
              >
                {path.name}
              </button>
            </React.Fragment>
          ))}
          {showSubmissions && (
            <>
              <span className="text-zinc-400">/</span>
              <span className={isDarkMode ? 'text-white' : 'text-black'}>Coach Submissions</span>
            </>
          )}
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowAddMenu(!showAddMenu)}
            className={`${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}
          >
            <Plus size={16} /> Add New
          </button>
          
          {showAddMenu && (
            <div className={`absolute right-0 mt-2 w-48 rounded-xl shadow-lg border overflow-hidden z-20 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
              <button onClick={() => { setShowAddFolder(true); setShowAddMenu(false); }} className={`w-full text-left px-4 py-3 text-sm flex items-center gap-2 transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}><Folder size={16} /> Folder</button>
              <button onClick={() => { setShowAddFile(true); setShowAddMenu(false); }} className={`w-full text-left px-4 py-3 text-sm flex items-center gap-2 transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}><Upload size={16} /> Upload File</button>
              <button onClick={() => { setShowAddForm(true); setShowAddMenu(false); }} className={`w-full text-left px-4 py-3 text-sm flex items-center gap-2 transition-colors ${isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-zinc-100'}`}><FilePlus size={16} /> Create Form</button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {currentFolderId === null && !showSubmissions && (
          <div 
            onClick={() => setShowSubmissions(true)}
            className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer hover:scale-105 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700' : 'bg-white border-zinc-200 hover:border-zinc-300'}`}
          >
            <div className="w-12 h-12 mb-3 flex items-center justify-center">
              <Folder className="text-orange-500" fill="currentColor" />
            </div>
            <span className="text-sm font-bold">Coach Submissions</span>
            <span className="text-[10px] text-zinc-500 mt-1 uppercase">Directory</span>
          </div>
        )}

        {!showSubmissions ? (
          <>
            {currentFiles.map(item => (
          <div 
            key={item.id}
            onClick={() => item.type === 'folder' && setCurrentPath([...currentPath, {id: item.id, name: item.name}])}
            className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center transition-all relative group ${item.type === 'folder' ? 'cursor-pointer hover:scale-105' : ''} ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700' : 'bg-white border-zinc-200 hover:border-zinc-300'}`}
          >
            <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
              {item.type !== 'folder' && (
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setItemToSend(item);
                    setShowSendModal(true);
                  }}
                  className="p-1.5 text-zinc-400 hover:text-orange-500 transition-colors"
                  title="Send to Coaches"
                >
                  <Send size={14} />
                </button>
              )}
              <button 
                onClick={(e) => { 
                  e.stopPropagation(); 
                  setEditingItem(item); 
                  if(item.type === 'folder') { 
                    setShowAddFolder(true); 
                    setNewFolderName(item.name); 
                  } else if (item.type === 'form') {
                    setShowAddForm(true);
                    setFormTitle(item.name);
                    setQuestions(item.questions || []);
                  } else { 
                    setShowAddFile(true); 
                  } 
                }}
                className="p-1.5 text-zinc-400 hover:text-blue-500 transition-colors"
              >
                <Edit2 size={14} />
              </button>
              <button 
                onClick={(e) => handleDeleteItem(item.id, e)}
                className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="w-12 h-12 mb-3 flex items-center justify-center">
              {getIcon(item)}
            </div>
            <span className="text-sm font-medium line-clamp-2 break-all">{item.name}</span>
            {item.type === 'form' && (
              <span className="mt-2 text-xs text-orange-500 font-bold">Form</span>
            )}
            {item.type === 'file' && (
              <div className="flex w-full gap-1.5 mt-3">
                <button onClick={(e) => handleViewFile(e, item.url, item.name)} className="flex-1 py-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500 hover:text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center justify-center gap-1 truncate">
                  <ExternalLink size={10} className="shrink-0" />
                  View
                </button>
                <button onClick={(e) => handleDownloadFile(e, item.url, item.name)} className="flex-1 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-sm flex items-center justify-center gap-1 truncate">
                  <Download size={10} className="shrink-0" />
                  Save
                </button>
              </div>
            )}
          </div>
        ))}
            {currentFiles.length === 0 && currentFolderId !== null && (
              <div className="col-span-full py-12 text-center text-zinc-500">
                This folder is empty.
              </div>
            )}
          </>
        ) : (
          <div className="col-span-full space-y-4">
            {submissions.map(sub => {
              const coach = coaches.find(c => c.id === sub.coachId);
              return (
                <div 
                  key={sub.id} 
                  className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${sub.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'}`}>
                      {sub.itemType === 'form' ? <FileText size={20} /> : <File size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold">{sub.itemName}</h4>
                      <p className="text-xs text-zinc-500">Assigned to: <span className="font-medium text-orange-500">{coach ? `${coach.firstName} ${coach.lastName}` : 'Unknown Coach'}</span></p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${sub.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'}`}>
                        {sub.status}
                      </span>
                      <p className="text-[10px] text-zinc-500 mt-1">{new Date(sub.date).toLocaleDateString()}</p>
                    </div>
                    {sub.reply && (
                      <div className={`p-2 rounded-lg text-sm max-w-xs ${isDarkMode ? 'bg-zinc-950' : 'bg-zinc-50'}`}>
                        <p className="font-bold text-[10px] uppercase text-zinc-500 mb-1">Coach Reply:</p>
                        <p className="line-clamp-2 italic">"{sub.reply}"</p>
                      </div>
                    )}
                    <button 
                      onClick={() => deleteDoc(doc(db, 'academySubmissions', sub.id))}
                      className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                      title="Clear Submission"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
            {submissions.length === 0 && (
              <div className="text-center py-12 text-zinc-500">
                No submissions found.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Folder Modal */}
      {showAddFolder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-sm rounded-2xl p-6 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Rename Folder' : 'New Folder'}</h2>
            <form onSubmit={handleAddFolder}>
              <input 
                autoFocus
                value={newFolderName}
                onChange={e => setNewFolderName(e.target.value)}
                placeholder="Folder Name" 
                required 
                className={`w-full p-3 rounded-xl border mb-4 ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} 
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => { setShowAddFolder(false); setEditingItem(null); setNewFolderName(''); }} className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
                <button type="submit" className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold`}>{editingItem ? 'Save' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add File Modal */}
      {showAddFile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md rounded-2xl p-6 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit File' : 'Upload File'}</h2>
            <form onSubmit={handleAddFile} className="space-y-4">
              <input 
                name="name" 
                placeholder="File Name" 
                required 
                defaultValue={editingItem?.name}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} 
              />
              <select 
                name="fileType" 
                required 
                defaultValue={editingItem?.fileType || 'pdf'}
                className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}
              >
                <option value="pdf">PDF Document</option>
                <option value="word">Word Document</option>
                <option value="excel">Excel Spreadsheet</option>
                <option value="jpg">Image (JPG/PNG)</option>
              </select>
              {!editingItem && (
                <div 
                  onClick={() => document.getElementById('file-upload-input')?.click()}
                  className={`p-8 border-2 border-dashed rounded-xl text-center cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800/30 transition-colors ${isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-300 bg-zinc-50'}`}
                >
                  <Upload className="mx-auto mb-2 text-zinc-400" />
                  <p className="text-sm text-zinc-500">{fileToUpload ? fileToUpload.name : 'Click to browse or drag and drop'}</p>
                  <input 
                    id="file-upload-input"
                    type="file" 
                    className="hidden" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setFileToUpload(file);
                        // For now we just keep the filename in the visible input if we want
                        const nameInput = document.querySelector('input[name="name"]') as HTMLInputElement;
                        if (nameInput && !nameInput.value) {
                          nameInput.value = file.name.split('.')[0];
                        }
                      }
                    }}
                  />
                </div>
              )}
              {editingItem && (
                <input 
                  name="url" 
                  placeholder="File URL" 
                  defaultValue={editingItem.url}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`} 
                />
              )}
              <div className="flex gap-2">
                <button type="button" disabled={isUploading} onClick={() => { setShowAddFile(false); setEditingItem(null); setFileToUpload(null); }} className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}>Cancel</button>
                <button type="submit" disabled={isUploading} className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold flex justify-center items-center`}>
                  {isUploading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (editingItem ? 'Save' : 'Upload')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Send to Coaches Modal */}
      {showSendModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md rounded-2xl p-6 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Assign to Coaches</h2>
              <button onClick={() => setShowSendModal(false)} className="text-zinc-500 hover:text-zinc-700"><X size={20} /></button>
            </div>
            
            <p className="text-sm text-zinc-500 mb-4 italic">Assigning: <span className="font-bold text-orange-500">{itemToSend?.name}</span></p>

            <div className="mb-4 flex justify-between items-center">
              <span className="text-sm font-medium">Select Coaches</span>
              <button 
                onClick={() => {
                  if (selectedCoaches.length === coaches.length) setSelectedCoaches([]);
                  else setSelectedCoaches(coaches.map(c => c.id));
                }}
                className="text-xs text-orange-500 hover:underline"
              >
                {selectedCoaches.length === coaches.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 mb-6 pr-2 custom-scrollbar border rounded-xl p-2 border-zinc-200 dark:border-zinc-800">
              {coaches.map(coach => (
                <button
                  key={coach.id}
                  onClick={() => {
                    if (selectedCoaches.includes(coach.id)) {
                      setSelectedCoaches(selectedCoaches.filter(id => id !== coach.id));
                    } else {
                      setSelectedCoaches([...selectedCoaches, coach.id]);
                    }
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                    selectedCoaches.includes(coach.id)
                      ? (isDarkMode ? 'bg-orange-500/10 border-orange-500/50' : 'bg-orange-50 border-orange-200')
                      : (isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200')
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs capitalize">
                      {coach.firstName?.[0]}{coach.lastName?.[0]}
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-sm">{coach.firstName} {coach.lastName}</div>
                      <div className="text-xs text-zinc-500">{coach.role}</div>
                    </div>
                  </div>
                  {selectedCoaches.includes(coach.id) ? (
                    <CheckSquare size={18} className="text-orange-500" />
                  ) : (
                    <Square size={18} className="text-zinc-400" />
                  )}
                </button>
              ))}
              {coaches.length === 0 && (
                <div className="text-center py-4 text-zinc-500 text-sm">No coaches found.</div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowSendModal(false)}
                className={`flex-1 p-3 rounded-xl font-bold ${isDarkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200'}`}
              >
                Cancel
              </button>
              <button 
                disabled={selectedCoaches.length === 0}
                onClick={handleSendToCoaches}
                className={`flex-1 ${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white p-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
              >
                <ArrowRight size={18} /> Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
