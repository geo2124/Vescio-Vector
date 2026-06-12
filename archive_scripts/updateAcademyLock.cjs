const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

const target1 = `    const [clientLicense, setClientLicense] = useState<any>(null);
  const [clientCustomer, setClientCustomer] = useState<any>(null);
  const [clientPackage, setClientPackage] = useState<any>(null);
  const [licenseChecking, setLicenseChecking] = useState(true);

  // We consider an academy locked if the status requires a lock or trial has expired
  const isAcademyLocked = () => {
    if (userData?.role === 'bam_super_admin' || userData?.role === 'bam_support') {
      if (!clientCustomer?.supportAccessEnabled) return true;
      if (clientCustomer.supportAccessExpiry && new Date() > new Date(clientCustomer.supportAccessExpiry)) return true;
    }

    if (!clientLicense && !clientCustomer) return true; // Missing customer/license
    if (clientCustomer && ['suspended', 'expired', 'cancelled'].includes(clientCustomer.status)) return true;
    if (!clientLicense) return true; // No license
    if (['suspended', 'expired', 'revoked', 'cancelled'].includes(clientLicense.status)) return true;
    
    // Check trial expiration
    if (clientLicense.isTrial && clientLicense.trialEndDate) {
      if (new Date() > new Date(clientLicense.trialEndDate)) {
        return true;
      }
    }
    
    return false;
  };`;

const replace1 = `    const [clientLicense, setClientLicense] = useState<any>(null);
  const [clientCustomer, setClientCustomer] = useState<any>(null);
  const [clientPackage, setClientPackage] = useState<any>(null);
  const [clientSubscription, setClientSubscription] = useState<any>(null);
  const [licenseChecking, setLicenseChecking] = useState(true);

  // We consider an academy locked if the status requires a lock or trial has expired
  const isAcademyLocked = () => {
    if (userData?.role === 'bam_super_admin' || userData?.role === 'bam_support') {
      if (!clientCustomer?.supportAccessEnabled) return true;
      if (clientCustomer.supportAccessExpiry && new Date() > new Date(clientCustomer.supportAccessExpiry)) return true;
    }

    if (!clientCustomer) return true;
    if (['suspended', 'expired', 'cancelled'].includes(clientCustomer.status)) return true;

    // Check Subscription logic
    if (clientSubscription) {
      if (['expired', 'cancelled'].includes(clientSubscription.status)) return true;
      if (clientSubscription.status === 'trial' && clientSubscription.trialEndDate) {
        if (new Date() > new Date(clientSubscription.trialEndDate)) return true;
      }
      return false; // Subscription is active or valid trial
    }

    // Fallback to legacy license logic
    if (!clientLicense) return true; // No subscription and no license -> locked
    if (['suspended', 'expired', 'revoked', 'cancelled'].includes(clientLicense.status)) return true;
    if (clientLicense.isTrial && clientLicense.trialEndDate) {
      if (new Date() > new Date(clientLicense.trialEndDate)) {
        return true;
      }
    }
    
    return false;
  };`;

const target2 = `        const customer = { id: snap.docs[0].id, ...snap.docs[0].data() } as any;
        setClientCustomer(customer);
        
        let fetchedLicense = null;
        if (customer.licenseId) {
          try {
            const licDoc = await getDocFromServer(doc(db, 'bamLicenses', customer.licenseId));
            if (licDoc.exists()) {
              fetchedLicense = { id: licDoc.id, ...licDoc.data() };
              setClientLicense(fetchedLicense);
            }
          } catch(e) {}
        }

        const pkgId = fetchedLicense ? fetchedLicense.packageId : customer.packageId;
        if (pkgId) {`;

const replace2 = `        const customer = { id: snap.docs[0].id, ...snap.docs[0].data() } as any;
        setClientCustomer(customer);
        
        let fetchedSub = null;
        try {
          const qSubs = query(collection(db, 'bamSubscriptions'), where('customerId', '==', customer.id), limit(1));
          const subSnap = await getDocs(qSubs);
          if (!subSnap.empty) {
            fetchedSub = { id: subSnap.docs[0].id, ...subSnap.docs[0].data() };
            setClientSubscription(fetchedSub);
          }
        } catch(e) {}

        let fetchedLicense = null;
        if (customer.licenseId) {
          try {
            const licDoc = await getDocFromServer(doc(db, 'bamLicenses', customer.licenseId));
            if (licDoc.exists()) {
              fetchedLicense = { id: licDoc.id, ...licDoc.data() };
              setClientLicense(fetchedLicense);
            }
          } catch(e) {}
        }

        let pkgId = null;
        if (fetchedSub) {
          pkgId = fetchedSub.packageId;
        } else {
          pkgId = fetchedLicense ? fetchedLicense.packageId : customer.packageId;
        }

        if (pkgId) {`;

content = content.replace(target1, replace1);
content = content.replace(target2, replace2);

fs.writeFileSync('src/components/AcademyPage.tsx', content);
