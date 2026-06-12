import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc, updateDoc, arrayUnion, collection, query, where, getDocs } from 'firebase/firestore';
import { CheckCircle2, AlertCircle, Loader2, UserCheck, Clock, MapPin, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function PresenceConfirmation() {
  const { seminarId } = useParams<{ seminarId: string }>();
  const [seminar, setSeminar] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    async function fetchSeminar() {
      if (!seminarId) return;
      try {
        const docRef = doc(db, 'academySeminars', seminarId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSeminar({ id: docSnap.id, ...docSnap.data() });
        } else {
          setError('Seminar not found.');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load seminar details.');
      } finally {
        setLoading(false);
      }
    }
    fetchSeminar();
  }, [seminarId]);

  const [submitAction, setSubmitAction] = useState<'on_time' | 'interested_not_attending'>('on_time');

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seminarId || !email.trim()) return;

    setConfirming(true);
    try {
      // Find coach by email
      const coachQuery = query(collection(db, 'academyCoaches'), where('email', '==', email.trim()));
      const coachSnap = await getDocs(coachQuery);
      
      let coachId = 'unknown';
      let coachName = userName || email;

      if (!coachSnap.empty) {
        const coachDoc = coachSnap.docs[0];
        coachId = coachDoc.id;
        coachName = `${coachDoc.data().firstName} ${coachDoc.data().lastName}`;
      }

      const seminarRef = doc(db, 'academySeminars', seminarId);
      await updateDoc(seminarRef, {
        presence: arrayUnion({
          coachId,
          name: coachName,
          email: email.trim(),
          confirmedAt: new Date().toISOString(),
          status: submitAction
        })
      });

      setSuccess(true);
      toast.success(submitAction === 'on_time' ? 'Presence confirmed successfully!' : 'Interest recorded successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to register response.');
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-zinc-200 dark:border-zinc-800">
          <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} />
          </div>
          <h2 className="text-xl font-black mb-2">Error</h2>
          <p className="text-zinc-500 mb-6">{error}</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="w-full bg-zinc-900 dark:bg-white text-white dark:text-black font-black py-3 rounded-xl uppercase tracking-widest text-xs"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
        <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-zinc-200 dark:border-zinc-800">
          <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="text-xl font-black mb-2">Confirmed!</h2>
          <p className="text-zinc-500 mb-6">Your presence for <strong>{seminar.title}</strong> has been recorded. Thank you for attending!</p>
          <div className="space-y-3">
             <div className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl text-left">
                <Calendar size={18} className="text-zinc-400" />
                <div>
                   <p className="text-[10px] font-black uppercase text-zinc-500">Date</p>
                   <p className="text-sm font-bold">{new Date(seminar.date).toLocaleDateString()}</p>
                </div>
             </div>
             <div className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl text-left">
                <Clock size={18} className="text-zinc-400" />
                <div>
                   <p className="text-[10px] font-black uppercase text-zinc-500">Time</p>
                   <p className="text-sm font-bold">{seminar.time}</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
      <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-xl max-w-md w-full border border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-orange-500/10 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserCheck size={32} />
          </div>
          <h1 className="text-2xl font-black tracking-tight mb-2">Confirm Presence</h1>
          <p className="text-sm text-zinc-500">Please provide your details to confirm your attendance for the seminar.</p>
        </div>

        <div className="mb-8 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
          <h3 className="font-bold text-zinc-900 dark:text-white mb-1">{seminar.title}</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Calendar size={14} /> {new Date(seminar.date).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Clock size={14} /> {seminar.time}
            </div>
            {seminar.location && (
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <MapPin size={14} /> {seminar.location}
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Your Name</label>
            <input 
              type="text" 
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full h-12 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all font-medium"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. john@academy.com"
              className="w-full h-12 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all font-medium"
            />
          </div>
          <div className="flex flex-col gap-3 mt-6">
            <button 
              type="submit" 
              onClick={() => setSubmitAction('on_time')}
              disabled={confirming}
              className="w-full h-12 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-black rounded-xl uppercase tracking-widest text-xs shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center"
            >
              {confirming && submitAction === 'on_time' ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Attendance'}
            </button>
            <button 
              type="submit" 
              onClick={() => setSubmitAction('interested_not_attending')}
              disabled={confirming}
              className={`w-full h-12 disabled:opacity-50 font-black rounded-xl uppercase tracking-widest text-xs transition-all flex items-center justify-center border-2 border-dashed ${'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-800'}`}
            >
              {confirming && submitAction === 'interested_not_attending' ? <Loader2 className="w-5 h-5 animate-spin" /> : "Interested but can't attend"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
