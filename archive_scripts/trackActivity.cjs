const fs = require('fs');
let content = fs.readFileSync('src/components/AcademyPage.tsx', 'utf8');

const targetStr = `  const [activeTab, setActiveTab] = useState`;

const replaceStr = `  useEffect(() => {
    if (!licenseChecking && !isAcademyLocked() && clientCustomer?.id && currentUser?.uid) {
      try {
        updateDoc(doc(db, 'bamCustomers', clientCustomer.id), {
          lastActiveAt: serverTimestamp()
        }).catch(() => {});
        updateDoc(doc(db, 'academyUsers', currentUser.email), {
          lastLoginAt: serverTimestamp()
        }).catch(() => {});
      } catch (e) {}
    }
  }, [licenseChecking, clientCustomer?.id, currentUser?.email]);

  const [activeTab, setActiveTab] = useState`;

content = content.replace(targetStr, replaceStr);

fs.writeFileSync('src/components/AcademyPage.tsx', content);
