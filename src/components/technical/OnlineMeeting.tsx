import React, { useState, useEffect } from 'react';
import { Video, Plus, Link as LinkIcon, Share2, Copy, Check, Trash2, Edit2 } from 'lucide-react';
import { collection, onSnapshot, query, where, orderBy, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'sonner';

import { deleteDoc, setDoc } from '../../utils/audit';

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

type Meeting = {
  id: string;
  title: string;
  date: string;
  time: string;
  link: string;
  uid: string;
};

export default function OnlineMeeting({ 
  currentUser, 
  isDarkMode, 
  colorMap, 
  activeButtonColor,
  meetings,
  onAdd,
  onEdit,
  onDelete
}: any) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const shareOnWhatsApp = (meeting: any) => {
    const text = `Join our online meeting: ${meeting.title}\nDate: ${meeting.date} at ${meeting.time}\nLink: ${meeting.link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Online Meetings</h2>
        <button 
          onClick={onAdd}
          className={`${colorMap[activeButtonColor] || 'bg-orange-500 hover:bg-orange-600'} text-white px-4 py-2 rounded-lg flex items-center gap-2`}
        >
          <Plus size={16} /> Schedule Meeting
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {meetings.map((meeting: any) => (
          <div key={meeting.id} className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner' : 'bg-white border-zinc-200'}`}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <Video size={20} />
                </div>
                <div>
                  <h3 className="font-bold">{meeting.title}</h3>
                  <p className="text-sm text-zinc-500">{meeting.date} at {meeting.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => onEdit(meeting)}
                  className="p-2 text-zinc-400 hover:text-blue-500 transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => onDelete(meeting.id)}
                  className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <div className={`p-3 rounded-xl mb-4 flex items-center gap-2 overflow-hidden ${isDarkMode ? 'bg-zinc-950' : 'bg-zinc-50'}`}>
              <LinkIcon size={16} className="text-zinc-400 shrink-0" />
              <span className="text-sm text-zinc-500 truncate flex-1">{meeting.link}</span>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => copyToClipboard(meeting.link, meeting.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border transition-colors ${copiedId === meeting.id ? 'bg-green-500/10 text-green-500 border-green-500/20' : isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-zinc-300 hover:bg-zinc-100'}`}
              >
                {copiedId === meeting.id ? <Check size={16} /> : <Copy size={16} />}
                {copiedId === meeting.id ? 'Copied' : 'Copy Link'}
              </button>
              <button 
                onClick={() => shareOnWhatsApp(meeting)}
                className="flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 bg-[#25D366] text-white hover:bg-[#20bd5a] transition-colors"
              >
                <Share2 size={16} />
                WhatsApp
              </button>
            </div>
          </div>
        ))}
        {meetings.length === 0 && (
          <div className="col-span-full py-12 text-center text-zinc-500">
            No meetings scheduled yet.
          </div>
        )}
      </div>
    </div>
  );
}
