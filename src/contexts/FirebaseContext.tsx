import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut, setPersistence, browserLocalPersistence, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDocFromServer, getDocs, query, collection, where } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { toast } from 'sonner';
import { UserData } from '../types';

import { updateDoc, setDoc, deleteDoc } from '../utils/audit';

interface FirebaseContextType {
  user: User | null;
  currentUser: User | null;
  userData: UserData | null;
  loading: boolean;
  isAuthReady: boolean;
  login: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    if (userData?.customerId) {
      localStorage.setItem('active_customer_id', userData.customerId);
    } else {
      localStorage.removeItem('active_customer_id');
    }
  }, [userData]);

  useEffect(() => {
    // Set persistence to local
    setPersistence(auth, browserLocalPersistence)
      .then(() => {
        const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
          setLoading(true);
          if (authUser) {
            const isSuperAdmin = ['geogo3@gmail.com', 'ggdagher@gmail.com', 'admin@academy.local'].includes(authUser.email || '');
            if (isSuperAdmin) {
              const supportId = localStorage.getItem('bam_support_customer_id');
              setUserData({
                uid: authUser.uid,
                email: authUser.email,
                role: 'bam_super_admin',
                name: authUser.email === 'ggdagher@gmail.com' ? 'George Dagher' : authUser.email === 'geogo3@gmail.com' ? 'George G' : 'Super Admin',
                customerId: supportId || 'none'
              });
              setUser(authUser);
            } else {
              // Fetch user data from firestore
              try {
                if (!authUser.email) {
                  setUser(authUser);
                } else {
                  // Try fetching by doc ID (email) first as it's faster and more reliable with our new rules
                  const emailDocRef = doc(db, 'academyUsers', authUser.email.toLowerCase());
                  let emailDocSnap = await getDocFromServer(emailDocRef);
                  
                  // If the document doesn't exist, it might be because the user was just created
                  // and the setDoc hasn't finished yet. Retry a few times.
                  let retries = 0;
                  while (!emailDocSnap.exists() && retries < 3) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    emailDocSnap = await getDocFromServer(emailDocRef);
                    retries++;
                  }
                  
                  if (emailDocSnap.exists()) {
                    const data = emailDocSnap.data();
                    if (data.isActive === false) {
                      toast.error('Your account has been deactivated. Please contact an administrator.');
                      await signOut(auth);
                      setUser(null);
                      setUserData(null);
                    } else {
                      setUserData({ ...data, uid: emailDocSnap.id } as UserData);
                      setUser(authUser);
                      // Link UID to doc if missing or different
                      if (data.uid !== authUser.uid) {
                        try {
                          await updateDoc(emailDocRef, { uid: authUser.uid });
                        } catch (e) {
                          console.error("Could not update uid", e);
                        }
                      }
                    }
                  } else {
                    // Fallback to query by email (for legacy users with UID or pending_ as ID)
                    const q = query(collection(db, 'academyUsers'), where('email', '==', authUser.email));
                    const querySnapshot = await getDocs(q);
                    if (!querySnapshot.empty) {
                      const userDoc = querySnapshot.docs[0];
                      const data = userDoc.data();
                      
                      if (data.isActive === false) {
                        toast.error('Your account has been deactivated. Please contact an administrator.');
                        await signOut(auth);
                        setUser(null);
                        setUserData(null);
                        return;
                      }
                      
                      // Migrate legacy user to new document ID format (email)
                      try {
                        const newDocRef = doc(db, 'academyUsers', authUser.email.toLowerCase());
                        const newData = { ...data, uid: authUser.uid };
                        
                        // Create new document
                        try {
                          await setDoc(newDocRef, newData);
                        } catch (e) {
                          console.error('Migration failed at setDoc:', e);
                          throw e;
                        }
                        
                        // Delete old document
                        try {
                          await deleteDoc(userDoc.ref);
                        } catch (e) {
                          console.error('Migration failed at deleteDoc:', e);
                          throw e;
                        }
                        
                        setUserData({ ...newData, uid: newDocRef.id } as UserData);
                        setUser(authUser);
                        console.log('Migrated legacy user document to new format');
                      } catch (migrationError) {
                        console.error('Failed to migrate legacy user:', migrationError);
                        // Fallback to just updating the old document if migration fails
                        setUserData({ ...data, uid: userDoc.id } as UserData);
                        setUser(authUser);
                        if (data.uid !== authUser.uid) {
                          try {
                            await updateDoc(userDoc.ref, { uid: authUser.uid });
                          } catch (updateError) {
                            console.error('Fallback update failed:', updateError);
                          }
                        }
                      }
                    } else {
                      // Unauthorized
                      toast.error('Unauthorized access. Your email is not registered.');
                      await signOut(auth);
                      setUser(null);
                      setUserData(null);
                    }
                  }
                }
              } catch (e) {
                console.error("Error fetching user data", e);
                setUser(authUser); // Set user anyway so they can at least see the error or be handled by rules
              }
            }
          } else {
            setUser(null);
            setUserData(null);
          }
          setIsAuthReady(true);
          setLoading(false);
        });
        return unsubscribe;
      })
      .catch((error) => {
        console.error("Auth persistence error:", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const testConnection = async () => {
      try {
        // Test connection to Firestore
        await getDocFromServer(doc(db, '_connection_test_', 'ping'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. The client is offline.");
        }
        // Other errors are expected if the document doesn't exist or permissions are denied
      }
    };
    testConnection();
  }, []);

  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast.info('Sign-in cancelled.');
      } else {
        console.error('Login error:', error);
        toast.error('Failed to sign in. Please try again.');
      }
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
            if (email === 'admin@academy.local' && pass === 'admin123') {
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
            await setDoc(doc(db, 'academyUsers', email.toLowerCase()), {
              email: email,
              name: 'Admin',
              role: 'bam_super_admin',
              uid: userCredential.user.uid
            });
            toast.success('Admin account created successfully!');
            return;
          } catch (createError: any) {
            console.error('Failed to create admin account:', createError);
            if (createError.code === 'auth/operation-not-allowed') {
              toast.error(
                <div className="space-y-2">
                  <p className="font-bold">Email/Password provider is disabled.</p>
                  <p className="text-xs">To fix this, go to Firebase Console &gt; Authentication &gt; Sign-in method and enable "Email/Password".</p>
                </div>,
                { duration: 10000 }
              );
              return;
            }
          }
        }
        toast.error('Invalid email or password. Please check your credentials and try again.');
      } else if (error.code === 'auth/operation-not-allowed') {
        toast.error(
          <div className="space-y-2">
            <p className="font-bold">Email/Password provider is disabled.</p>
            <p className="text-xs">To fix this, go to Firebase Console &gt; Authentication &gt; Sign-in method and enable "Email/Password".</p>
          </div>,
          { duration: 10000 }
        );
      } else {
        toast.error(error.message || 'Failed to sign in. Please try again.');
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <FirebaseContext.Provider value={{ user, currentUser: user, userData, loading, isAuthReady, login, loginWithEmail, logout }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
