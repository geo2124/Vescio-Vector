import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, where, getDocs, doc, serverTimestamp } from 'firebase/firestore';
import { BAMLogo, BAM_SHORT_NAME } from './BAMLogo';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, ArrowRight, Loader2, KeyRound, User, Lock, Mail, Building2 } from 'lucide-react';
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword } from 'firebase/auth';

import { updateDoc, addDoc, setDoc } from '../utils/audit';

export default function PublicSetupWizard() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<any>(null);
  
  const [step, setStep] = useState(1); // 1: Welcome, 2: Academy Info, 3: Password Create
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const verifyToken = async () => {
      try {
        if (!token) throw new Error('No setup token provided');
        const q = query(collection(db, 'bamInvitations'), where('token', '==', token), where('status', '==', 'pending'));
        const snap = await getDocs(q);
        
        if (snap.empty) {
           setError('Invalid or expired invitation link. Please contact support.');
           setLoading(false);
           return;
        }

        const inv = { id: snap.docs[0].id, ...snap.docs[0].data() } as any;
        
        // Check expiration
        if (new Date(inv.expiresAt) < new Date()) {
           setError('This invitation link has expired.');
           setLoading(false);
           return;
        }

        setInvitation(inv);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Verification failed');
        setLoading(false);
      }
    };
    verifyToken();
  }, [token]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    
    const form = e.target as HTMLFormElement;
    const academyName = form.academyName.value;
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      setProcessing(false);
      return;
    }

    try {
      const auth = getAuth();
      
      // 1. Create the user in Firebase Auth
      let authUser;
      try {
         const userCred = await createUserWithEmailAndPassword(auth, invitation.email, password);
         authUser = userCred.user;
      } catch (authErr: any) {
         if (authErr.code === 'auth/email-already-in-use') {
            // Already a user - wait, they might be an existing user in another system. For now we login
            toast.error('Account already exists for this email. Attempting login...');
            try {
               const loginCred = await signInWithEmailAndPassword(auth, invitation.email, password);
               authUser = loginCred.user;
            } catch (loginErr) {
               throw new Error('Account exists, but password was incorrect. Cannot proceed.');
            }
         } else {
            throw authErr;
         }
      }

      // 2. Create the Academy (bamCustomers)
      const customerRef = await addDoc(collection(db, 'bamCustomers'), {
        domain: academyName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        companyName: academyName,
        contactName: `${invitation.firstName} ${invitation.lastName}`,
        email: invitation.email,
        phone: '',
        status: 'active',
        packageId: invitation.packageId,
        setupCompleted: false,
        createdAt: serverTimestamp()
      });

      // 3. Issue License
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 14); // 14 day trial default

      const licenseRef = await addDoc(collection(db, 'bamLicenses'), {
        customerId: customerRef.id,
        packageId: invitation.packageId,
        issuedAt: serverTimestamp(),
        trialEndDate: trialEndDate.toISOString(),
        status: 'trial',
        key: Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join('')
      });

      await updateDoc(customerRef, { licenseId: licenseRef.id });

      // 4. Create the User Record inside Academy context
      await setDoc(doc(db, 'academyUsers', invitation.email.toLowerCase()), {
        uid: authUser.uid,
        email: invitation.email,
        name: `${invitation.firstName} ${invitation.lastName}`,
        role: 'admin',
        customerId: customerRef.id,
        createdAt: serverTimestamp()
      });

      // 5. Update Invitation Status
      await updateDoc(doc(db, 'bamInvitations', invitation.id), {
        status: 'accepted',
        acceptedAt: serverTimestamp(),
        customerId: customerRef.id
      });

      toast.success('Academy setup complete! Welcome aboard.');
      navigate('/app');

    } catch (err: any) {
      console.error(err);
      toast.error('Failed to complete setup: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
        <p className="text-zinc-500 font-medium">Verifying invitation...</p>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 p-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center border border-zinc-100">
          <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle size={32} />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 mb-2">Setup Failed</h1>
          <p className="text-zinc-500 mb-8">{error}</p>
          <button onClick={() => navigate('/login')} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-colors w-full">
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-zinc-50">
      <div className="hidden lg:flex w-1/3 bg-blue-600 p-12 text-white flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <BAMLogo className="w-10 h-10 mb-4 text-white" />
          <h2 className="text-3xl font-bold tracking-tight mb-2">Welcome to {BAM_SHORT_NAME}</h2>
          <p className="text-blue-200 text-lg">Let's get your academy set up and running in minutes.</p>
        </div>
        
        <div className="space-y-8 relative z-10 mt-12 flex-1">
           <div className={`flex gap-4 transition-opacity ${step >= 1 ? 'opacity-100' : 'opacity-40'}`}>
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0 font-bold">1</div>
              <div>
                <h3 className="font-bold text-lg mb-1">Verify Identity</h3>
                <p className="text-blue-200 text-sm">Confirm your invitation details.</p>
              </div>
           </div>
           <div className={`flex gap-4 transition-opacity ${step >= 2 ? 'opacity-100' : 'opacity-40'}`}>
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0 font-bold">2</div>
              <div>
                <h3 className="font-bold text-lg mb-1">Academy Details</h3>
                <p className="text-blue-200 text-sm">Set up your brand and access.</p>
              </div>
           </div>
        </div>

        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-white/10 blur-3xl rounded-full pointer-events-none" />
      </div>
      
      <div className="flex-1 flex flex-col justify-center p-8 lg:p-24 overflow-y-auto">
        <div className="w-full max-w-md mx-auto">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
               <div>
                  <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-2">Hello, {invitation.firstName}!</h1>
                  <p className="text-zinc-500">You've been invited to set up a new academy. Your login will be tied to <strong className="text-zinc-800">{invitation.email}</strong>.</p>
               </div>
               
               <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
                  <div className="flex items-start gap-4">
                     <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
                     <div>
                        <h3 className="font-bold text-blue-900 mb-1">Invitation Validated</h3>
                        <p className="text-sm text-blue-700 leading-relaxed">Your assigned package and resources are ready to be provisioned. Click below to continue.</p>
                     </div>
                  </div>
               </div>

               <button onClick={() => setStep(2)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 group">
                  Continue to Setup <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
               </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
               <div>
                  <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-2">Create your account</h1>
                  <p className="text-zinc-500">Enter your academy name and set your administrator password.</p>
               </div>
               
               <form onSubmit={handleCreateAccount} className="space-y-5">
                  <div>
                    <label className="block text-sm font-bold text-zinc-700 mb-2">Academy Name</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                         <Building2 className="w-5 h-5 text-zinc-400" />
                      </div>
                      <input type="text" name="academyName" required placeholder="e.g. Elite Basketball" className="w-full pl-11 p-3.5 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-shadow" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-100">
                    <label className="block text-sm font-bold text-zinc-700 mb-2">Setup Admin Password</label>
                    <div className="relative mb-4">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                         <Lock className="w-5 h-5 text-zinc-400" />
                      </div>
                      <input type="password" name="password" required placeholder="Password (min 6 chars)" minLength={6} className="w-full pl-11 p-3.5 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-shadow" />
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                         <KeyRound className="w-5 h-5 text-zinc-400" />
                      </div>
                      <input type="password" name="confirmPassword" required placeholder="Confirm Password" minLength={6} className="w-full pl-11 p-3.5 bg-white border border-zinc-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-shadow" />
                    </div>
                  </div>

                  <button type="submit" disabled={processing} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 mt-8">
                    {processing ? <><Loader2 className="w-5 h-5 animate-spin" /> Provisioning Academy...</> : 'Complete Setup & Login'}
                  </button>
               </form>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
