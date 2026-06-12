import React, { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export const BAMLogo = ({ className = "w-10 h-10" }: { className?: string }) => {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'bamSettings', 'global'), (docSnap) => {
      if (docSnap.exists() && docSnap.data().logoUrl) {
        setLogoUrl(docSnap.data().logoUrl);
      } else {
        setLogoUrl(null);
      }
    }, (error) => {
      console.error('BAMLogo snapshot error:', error);
    });
    return () => unsub();
  }, []);

  return (
    <div className={`relative flex items-center justify-center shrink-0 rounded-2xl overflow-hidden shadow-xl shadow-blue-600/20 bg-blue-600 ${className}`}>
      {logoUrl ? (
        <img src={logoUrl} alt="BAM" className="w-full h-full object-cover" />
      ) : (
        <svg viewBox="0 0 100 100" className="w-full h-full p-2" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M50 15C30.67 15 15 30.67 15 50C15 69.33 30.67 85 50 85C69.33 85 85 69.33 85 50C85 30.67 69.33 15 50 15ZM30 50C30 38.95 38.95 30 50 30V70C38.95 70 30 61.05 30 50ZM70 50C70 61.05 61.05 70 50 70V30C61.05 30 70 38.95 70 50Z" fill="white"/>
          <path d="M50 30L30 50L50 70L70 50L50 30Z" fill="white" fillOpacity="0.5"/>
        </svg>
      )}
    </div>
  );
};

export const BAM_FULL_NAME = "Basketball Academy Management System";
export const BAM_SHORT_NAME = "BAM";
export const BAM_VERSION = "BAM v1.0.0";

export const BAMLiteLogo = ({ isDarkMode }: { isDarkMode: boolean }) => (
  <div className="flex items-center gap-2">
    <BAMLogo className="w-8 h-8" />
    <div className="flex flex-col">
      <span className={`text-xl font-black tracking-tighter ${isDarkMode ? 'text-white' : 'text-zinc-950'}`}>BAM</span>
      <span className="text-[8px] font-bold text-orange-500 uppercase tracking-widest mt-[-4px]">Academy</span>
    </div>
  </div>
);
