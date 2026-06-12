import { useState, useEffect } from 'react';
import { collection, query, where, limit, onSnapshot, getDoc, getDocs, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useFirebase } from '../contexts/FirebaseContext';
import { documentId } from 'firebase/firestore';

export function useAcademyData() {
  const { currentUser, userData } = useFirebase();

  const [clientLicense, setClientLicense] = useState<any>(null);
  const [clientCustomer, setClientCustomer] = useState<any>(null);
  const [clientPackage, setClientPackage] = useState<any>(null);
  const [licenseChecking, setLicenseChecking] = useState(true);
  const [isSetupComplete, setIsSetupComplete] = useState<boolean | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    try {
      const isSuperAdmin = userData?.role === 'bam_super_admin' || userData?.role === 'bam_support';
      const supportId = isSuperAdmin ? localStorage.getItem('bam_support_customer_id') : null;
      const activeCustomerId = (userData?.customerId && userData.customerId !== 'none') ? userData.customerId : supportId;

      if (!activeCustomerId && !isSuperAdmin) {
        setLicenseChecking(false);
        return;
      }

      const q = activeCustomerId 
        ? query(collection(db, 'bamCustomers'), where(documentId(), '==', activeCustomerId))
        : query(collection(db, 'bamCustomers'), limit(1)); // Default to first for global admin if none selected

      const unsub = onSnapshot(q, async (snap) => {
        if (!isMounted) return;
        if (snap.empty) {
          setClientCustomer(null);
          setClientLicense(null);
          setClientPackage(null);
          setLicenseChecking(false);
        } else {
          const customer = { id: snap.docs[0].id, ...snap.docs[0].data() } as any;
          setClientCustomer(customer);
          
          let fetchedLicense = null;
          if (customer.licenseId) {
            try {
              const licDoc = await getDoc(doc(db, 'bamLicenses', customer.licenseId));
              if (licDoc.exists()) fetchedLicense = licDoc.data();
            } catch (e) {
              console.error('Error fetching license', e);
            }
          }
          setClientLicense(fetchedLicense);

          let fetchedPackage = null;
          if (customer.packageId) {
            try {
              const pkgDoc = await getDoc(doc(db, 'bamPackages', customer.packageId));
              if (pkgDoc.exists()) fetchedPackage = { id: pkgDoc.id, ...pkgDoc.data() };
            } catch (e) {
              console.error('Error fetching package', e);
            }
          }
          setClientPackage(fetchedPackage);
          setLicenseChecking(false);
        }
      }, (err) => {
        console.error('Failed to load bamCustomers:', err);
        setError(err as Error);
        if (isMounted) setLicenseChecking(false);
      });

      return () => {
        isMounted = false;
        unsub();
      };
    } catch (e) {
      console.error(e);
      setError(e as Error);
      setLicenseChecking(false);
    }
  }, [userData?.role, userData?.customerId, currentUser?.uid]);

  useEffect(() => {
    let isMounted = true;
    let fallbackTimer = setTimeout(() => {
      if (isMounted) {
        setIsSetupComplete(prev => prev === null ? false : prev);
      }
    }, 5000);

    let unsub: any = null;

    if (currentUser && userData?.customerId) {
      if (userData.customerId === 'none') {
        setIsSetupComplete(false);
      } else {
        // First try the primary document for speed (owner's UID)
        unsub = onSnapshot(doc(db, 'academySettings', currentUser.uid === userData.customerId ? currentUser.uid : userData.customerId), (docSnap) => {
          if (!isMounted) return;
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.isSetupComplete !== undefined) setIsSetupComplete(data.isSetupComplete);
            else setIsSetupComplete(false);
          } else {
            // Fallback to query by customerId if doc ID doesn't match
            const q = query(collection(db, 'academySettings'), where('customerId', '==', userData.customerId));
            getDocs(q).then(snap => {
              if (!isMounted) return;
              if (!snap.empty) {
                const data = snap.docs[0].data();
                if (data.isSetupComplete !== undefined) setIsSetupComplete(data.isSetupComplete);
                else setIsSetupComplete(false);
              } else {
                setIsSetupComplete(false);
              }
            }).catch((err) => {
              console.error('getDocs fallback failed', err);
              if (isMounted) setIsSetupComplete(false);
            });
          }
        }, (err) => {
          if (!isMounted) return;
          console.error('Failed to load isSetupComplete from settings:', err);
          setIsSetupComplete(false);
        });
      }
    }

    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
      if (unsub) unsub();
    };
  }, [currentUser, userData?.customerId]);

  const isAcademyLocked = () => {
    if (userData?.role === 'bam_super_admin' || userData?.role === 'bam_support') return false;
    if (clientCustomer?.status === 'suspended' || clientCustomer?.status === 'archived') return true;
    if (clientCustomer?.isDemo) {
      if (clientCustomer.demoExpirationDate && new Date() > new Date(clientCustomer.demoExpirationDate)) return true;
      return false;
    }
    if (!clientLicense) return true;
    if (clientLicense.status === 'suspended' || clientLicense.status === 'revoked') return true;
    if (clientLicense.status === 'trial' && new Date() > new Date(clientLicense.trialEndDate)) return true;
    if (clientLicense.status === 'active' && clientLicense.endDate && new Date() > new Date(clientLicense.endDate)) return true;
    return false;
  };

  const lockReason = () => {
    if (clientCustomer?.status === 'archived' || clientCustomer?.status === 'suspended') return clientCustomer.status;
    if (clientCustomer?.isDemo) {
      if (clientCustomer.demoExpirationDate && new Date(clientCustomer.demoExpirationDate) < new Date()) return 'demo_expired';
      return 'none';
    }
    if (!clientLicense) return 'missing_license';
    if (clientLicense.status === 'suspended' || clientLicense.status === 'revoked') return clientLicense.status;
    if (clientLicense.status === 'trial' && new Date() > new Date(clientLicense.trialEndDate)) return 'trial_expired';
    if (clientLicense.status === 'active' && clientLicense.endDate && new Date() > new Date(clientLicense.endDate)) return 'license_expired';
    return clientLicense.status;
  };

  const getTrialDaysRemaining = () => {
    if (!clientLicense || clientLicense.status !== 'trial' || !clientLicense.trialEndDate) return null;
    const now = new Date();
    const end = new Date(clientLicense.trialEndDate);
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 3600 * 24));
  };

  return { 
    clientCustomer, 
    clientLicense, 
    clientPackage, 
    licenseChecking, 
    isSetupComplete, 
    setIsSetupComplete, 
    error,
    isAcademyLocked,
    lockReason,
    getTrialDaysRemaining
  };
}
