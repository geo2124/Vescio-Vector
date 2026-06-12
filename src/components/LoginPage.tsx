import React, { useState } from 'react';
import { useFirebase } from '../contexts/FirebaseContext';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, LogIn, ShieldCheck } from 'lucide-react';

import { BAMLogo, BAM_FULL_NAME, BAM_VERSION } from './BAMLogo';

export default function LoginPage() {
  const { user, userData, login, loginWithEmail, loading } = useFirebase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [branding, setBranding] = useState<any>(null);
  const [appearance, setAppearance] = useState<any>(null);

  useEffect(() => {
    getDocs(query(collection(db, 'academySettings'), limit(1))).then(snap => {
      if (!snap.empty) {
        const data = snap.docs[0].data();
        setBranding(data.branding);
        setAppearance(data.appearance);
      }
    }).catch(console.error);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user && userData !== undefined) {
    if (userData?.role === 'bam_super_admin' || userData?.role === 'bam_support') {
      return <Navigate to="/bam-admin" replace />;
    }
    return <Navigate to="/app" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // If it's a username (no @), append a dummy domain for Firebase Auth
    const trimmedEmail = email.trim();
    const formattedEmail = trimmedEmail.includes('@') ? trimmedEmail : `${trimmedEmail.replace(/\s+/g, '_')}@academy.local`;
    await loginWithEmail(formattedEmail, password);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <BAMLogo className="w-20 h-20" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-zinc-900 tracking-tight">
          BAM
        </h2>
        <p className="mt-1 text-center text-sm font-medium uppercase tracking-widest text-zinc-400">
          Basketball Academy Management System
        </p>
        <p className="mt-4 text-center text-sm text-zinc-600">
          Sign in to manage your academy
        </p>
        {branding?.title && (
          <div className="mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50/50 rounded-full w-fit mx-auto border border-blue-100">
             {branding?.lightLogo || branding?.darkLogo ? (
               <img src={branding?.lightLogo || branding?.darkLogo} alt="Academy Logo" className="w-5 h-5 rounded-full object-cover" />
             ) : (
               <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">
                 {branding.title[0]}
               </div>
             )}
             <span className="text-xs font-bold text-blue-900 truncate">Tenant: {branding?.title}</span>
          </div>
        )}
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-zinc-200/50 sm:rounded-2xl sm:px-10 border border-zinc-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-zinc-700">
                Email or Username
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-zinc-400" />
                </div>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-zinc-300 rounded-xl py-3 border bg-zinc-50"
                  placeholder="admin@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-zinc-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-zinc-300 rounded-xl py-3 border bg-zinc-50"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 transition-all hover:brightness-110 active:scale-95" style={{ backgroundColor: appearance?.primaryColorLight || '#2563eb' }}
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <LogIn size={18} />
                    Sign In
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-zinc-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={() => login()}
                className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-zinc-300 rounded-xl shadow-sm bg-white text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Sign in with Google
              </button>
            </div>
          </div>
        </div>
        
        <div className="mt-8 text-center text-xs font-medium text-zinc-400">
          {BAM_VERSION}
        </div>
      </div>
    </div>
  );
}
