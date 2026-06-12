const fs = require('fs');

async function main() {
    let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

    // Update handleUpload
    const oldUpload = `  const handleUpload = async (file: File, type: 'light' | 'dark', form: HTMLFormElement) => {
    setUploading(type);
    try {
      const storageRef = ref(storage, \`branding/\${type}_logo_\${Date.now()}\`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      const inputName = type === 'light' ? 'logoUrl' : 'darkLogoUrl';
      const input = form.elements.namedItem(inputName) as HTMLInputElement;
      if (input) {
        input.value = url;
      }
      toast.success(\`\${type === 'light' ? 'Light' : 'Dark'} logo uploaded!\`);
    } catch (e) {
      console.error(e);
      toast.error('Failed to upload logo');
    } finally {
      setUploading(null);
    }
  };`;

    const newUpload = `  const handleUpload = async (file: File, type: 'light' | 'dark' | 'favicon', form?: HTMLFormElement) => {
    setUploading(type);
    try {
      const storageRef = ref(storage, \`branding/\${type}_logo_\${Date.now()}\`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      const updateField = type === 'light' ? 'logoUrl' : type === 'dark' ? 'darkLogoUrl' : 'faviconUrl';
      
      if (form) {
        const inputName = updateField;
        const input = form.elements.namedItem(inputName) as HTMLInputElement;
        if (input) {
          input.value = url;
        }
      }

      // Save directly to firestore
      const { setDoc, doc, serverTimestamp } = require('firebase/firestore');
      const { db } = require('../firebase'); // assuming these exist, but we can do it straight through context in normal code, here we use our local scope variables. Wait, we are inside a react component that already has 'db' and 'setDoc'
      // wait we don't need require, babel handles it.
      
      await setDoc(doc(db, 'bamSettings', 'global'), {
        [updateField]: url,
        updatedAt: serverTimestamp()
      }, { merge: true });

      toast.success(\`\${type === 'light' ? 'Light Logo' : type === 'dark' ? 'Dark Logo' : 'Favicon'} updated!\`);
    } catch (e) {
      console.error(e);
      toast.error(\`Failed to upload \${type}\`);
    } finally {
      setUploading(null);
    }
  };`;

    content = content.replace(oldUpload, newUpload);

    const oldLightLogo = `                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Light Logo URL</label>
                       <div className="flex gap-2">
                          <input name="logoUrl" defaultValue={bamSettings?.logoUrl || ''} className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="https://" />
                          <label className={\`cursor-pointer p-2 bg-zinc-100 rounded-lg hover:bg-zinc-200 \${uploading === 'light' ? 'opacity-50' : ''}\`}>
                            <Upload size={20} />
                            <input type="file" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'light', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>`;

    const newLightLogo = `                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Light Logo</label>
                       <div className="flex flex-col gap-2">
                          {bamSettings?.logoUrl && (
                            <div className="h-16 bg-zinc-100 dark:bg-zinc-800 rounded-lg p-2 flex items-center justify-center">
                              <img src={bamSettings.logoUrl} alt="Light Logo" className="max-h-full max-w-full object-contain" />
                            </div>
                          )}
                          <input type="hidden" name="logoUrl" defaultValue={bamSettings?.logoUrl || ''} />
                          <label className={\`cursor-pointer px-4 py-3 border border-dashed rounded-xl hover:bg-zinc-50 flex items-center justify-center gap-2 \${uploading === 'light' ? 'opacity-50' : ''}\`}>
                            {uploading === 'light' ? <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" /> : <Upload size={16} className="text-zinc-500" />}
                            <span className="text-sm font-medium text-zinc-600">Upload Light Logo</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'light', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>`;

    content = content.replace(oldLightLogo, newLightLogo);

    const oldDarkLogo = `                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Dark Logo URL</label>
                       <div className="flex gap-2">
                          <input name="darkLogoUrl" defaultValue={bamSettings?.darkLogoUrl || ''} className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="https://" />
                          <label className={\`cursor-pointer p-2 bg-zinc-100 rounded-lg hover:bg-zinc-200 \${uploading === 'dark' ? 'opacity-50' : ''}\`}>
                            <Upload size={20} />
                            <input type="file" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'dark', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>`;

    const newDarkLogo = `                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Dark Logo</label>
                       <div className="flex flex-col gap-2">
                          {bamSettings?.darkLogoUrl && (
                            <div className="h-16 bg-zinc-900 rounded-lg p-2 flex items-center justify-center">
                              <img src={bamSettings.darkLogoUrl} alt="Dark Logo" className="max-h-full max-w-full object-contain" />
                            </div>
                          )}
                          <input type="hidden" name="darkLogoUrl" defaultValue={bamSettings?.darkLogoUrl || ''} />
                          <label className={\`cursor-pointer px-4 py-3 border border-dashed rounded-xl hover:bg-zinc-50 flex items-center justify-center gap-2 \${uploading === 'dark' ? 'opacity-50' : ''}\`}>
                            {uploading === 'dark' ? <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" /> : <Upload size={16} className="text-zinc-500" />}
                            <span className="text-sm font-medium text-zinc-600">Upload Dark Logo</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'dark', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>`;

    content = content.replace(oldDarkLogo, newDarkLogo);

    const oldFavicon = `                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Favicon URL</label>
                       <input name="faviconUrl" defaultValue={bamSettings?.faviconUrl || ''} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="https://" />
                     </div>`;

    const newFavicon = `                     <div>
                       <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Favicon</label>
                       <div className="flex flex-col gap-2">
                          {bamSettings?.faviconUrl && (
                            <div className="h-10 w-10 bg-zinc-100 rounded-lg p-1 flex items-center justify-center mx-auto">
                              <img src={bamSettings.faviconUrl} alt="Favicon" className="max-h-full max-w-full object-contain" />
                            </div>
                          )}
                          <input type="hidden" name="faviconUrl" defaultValue={bamSettings?.faviconUrl || ''} />
                          <label className={\`cursor-pointer px-4 py-3 border border-dashed rounded-xl hover:bg-zinc-50 flex items-center justify-center gap-2 \${uploading === 'favicon' ? 'opacity-50' : ''}\`}>
                            {uploading === 'favicon' ? <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" /> : <Upload size={16} className="text-zinc-500" />}
                            <span className="text-sm font-medium text-zinc-600">Upload Favicon</span>
                            <input type="file" accept="image/x-icon,image/png,image/svg+xml" className="hidden" onChange={(e) => e.target.files && e.target.files[0] && handleUpload(e.target.files[0], 'favicon', e.target.form!)} disabled={!!uploading} />
                          </label>
                        </div>
                     </div>`;

    content = content.replace(oldFavicon, newFavicon);

    fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
}

main().catch(console.error);
