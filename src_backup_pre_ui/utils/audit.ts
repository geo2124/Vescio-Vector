import { 
  addDoc as fbAddDoc, 
  updateDoc as fbUpdateDoc, 
  deleteDoc as fbDeleteDoc, 
  setDoc as fbSetDoc, 
  collection, 
  serverTimestamp, 
  DocumentReference, 
  CollectionReference, 
  SetOptions, 
  UpdateData, 
  WithFieldValue 
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { db } from '../firebase';

const logSupportAction = async (action: string, path: string, data?: any) => {
  const auth = getAuth();
  const email = auth.currentUser?.email;
  const uid = auth.currentUser?.uid;
  const isSuperAdmin = email && ['geogo3@gmail.com', 'ggdagher@gmail.com', 'admin@academy.local'].includes(email);
  const supportId = localStorage.getItem('bam_support_customer_id');

  if (isSuperAdmin && supportId) {
    try {
      await fbAddDoc(collection(db, 'bamAuditLogs'), {
        action: `SUPPORT_${action}`,
        targetType: 'customer_data',
        targetId: path,
        details: `Action performed by super admin in support mode for customer ${supportId}`,
        adminId: uid || 'unknown',
        adminEmail: email,
        timestamp: serverTimestamp(),
        payload: data ? JSON.stringify(data) : null
      });
    } catch (e) {
      console.error('Audit log failed', e);
    }
  }
};

const injectCustomerId = (path: string, data: any) => {
  if (
    path.startsWith('academy') || 
    path.startsWith('technicalFiles') || 
    path.startsWith('coachPayments') || 
    path.startsWith('staff')
  ) {
    const auth = getAuth();
    const email = auth.currentUser?.email;
    const isSuperAdmin = email && ['geogo3@gmail.com', 'ggdagher@gmail.com', 'admin@academy.local'].includes(email);
    let supportCid = localStorage.getItem('bam_support_customer_id');
    
    // For super admins in support mode, always priority the support customer ID
    if (isSuperAdmin && supportCid && !['none', 'null', 'undefined', ''].includes(supportCid)) {
      return { ...data, customerId: supportCid };
    }

    // If customerId is missing or 'none', try to recover from localStorage
    if (data && typeof data === 'object' && (!('customerId' in data) || data.customerId === 'none' || !data.customerId)) {
      let cid = supportCid;
      if (!cid || ['none', 'null', 'undefined', ''].includes(cid)) {
        cid = localStorage.getItem('active_customer_id');
      }
      if (!cid || ['none', 'null', 'undefined', ''].includes(cid)) {
        cid = 'none';
      }
      return { ...data, customerId: cid };
    }
  }
  return data;
};

export const addDoc = async <T>(collRef: CollectionReference<T>, data: WithFieldValue<T>) => {
  const finalData = injectCustomerId(collRef.path, data);
  await logSupportAction('CREATE', collRef.path, finalData);
  return fbAddDoc(collRef, finalData as unknown as WithFieldValue<T>);
};

export const updateDoc = async (docRef: DocumentReference<any>, data: UpdateData<any>) => {
  await logSupportAction('UPDATE', docRef.path, data);
  return fbUpdateDoc(docRef, data);
};

export const setDoc = async <T>(docRef: DocumentReference<T>, data: Partial<T> | T, options?: SetOptions) => {
  const finalData = injectCustomerId(docRef.path, data);
  await logSupportAction('SET', docRef.path, finalData);
  if (options) {
    return fbSetDoc(docRef, finalData, options as any); // Cast as any because type overloads are messy
  } else {
    return fbSetDoc(docRef, finalData as any);
  }
};

export const deleteDoc = async (docRef: DocumentReference<any>) => {
  await logSupportAction('DELETE', docRef.path);
  return fbDeleteDoc(docRef);
};
