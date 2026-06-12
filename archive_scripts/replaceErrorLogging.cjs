const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

const targetStr = `  const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: currentUser?.uid,
        email: currentUser?.email,
        emailVerified: currentUser?.emailVerified,
        isAnonymous: currentUser?.isAnonymous,
        tenantId: currentUser?.tenantId,
        providerInfo: currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL
        })) || []
      },
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  };`;

const replaceStr = `  const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: currentUser?.uid,
        email: currentUser?.email,
        emailVerified: currentUser?.emailVerified,
        isAnonymous: currentUser?.isAnonymous,
        tenantId: currentUser?.tenantId,
        providerInfo: currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL
        })) || []
      },
      operationType,
      path
    };
    
    // Asynchronously log to system logs
    try {
      addDoc(collection(db, 'bamSystemLogs'), {
        type: 'firestore_error',
        message: errInfo.error,
        context: JSON.stringify(errInfo),
        userId: currentUser?.uid || 'unknown',
        academyId: clientCustomer?.id || 'unknown',
        timestamp: serverTimestamp()
      }).catch(e => console.error("Failed to write to system logs", e));
    } catch(e) {}
    
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  };`;

content = content.replace(targetStr, replaceStr);

fs.writeFileSync('src/components/AcademyPage.tsx', content);
