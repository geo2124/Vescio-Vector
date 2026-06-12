const fs = require('fs');
let content = fs.readFileSync('src/components/BAMAdminPage.tsx', 'utf8');

// For Invoices
content = content.replace(
`<button onClick={() => handleDeleteInvoice(inv.id)} className="p-2 border rounded-lg hover:bg-red-100 text-red-600">
                                <Trash2 size={16} />
                              </button>`,
`{inv.isDeleted ? (
                                <button onClick={() => handleRestoreGeneric('bamInvoices', inv.id)} className="p-2 border rounded-lg hover:bg-green-100 text-green-600" title="Restore">
                                  <Archive size={16} />
                                </button>
                              ) : (
                                <button onClick={() => handleDeleteInvoice(inv.id)} className="p-2 border rounded-lg hover:bg-red-100 text-red-600" title="Soft Delete">
                                  <Trash2 size={16} />
                                </button>
                              )}`
);

// For Versions
content = content.replace(
`<button onClick={() => handleDeleteVersion(v.id)} className="p-2 border rounded-lg hover:bg-red-100 text-red-600">
                                <Trash2 size={16} />
                              </button>`,
`{v.isDeleted ? (
                                <button onClick={() => handleRestoreGeneric('bamVersions', v.id)} className="p-2 border rounded-lg hover:bg-green-100 text-green-600" title="Restore">
                                  <Archive size={16} />
                                </button>
                              ) : (
                                <button onClick={() => handleDeleteVersion(v.id)} className="p-2 border rounded-lg hover:bg-red-100 text-red-600" title="Soft Delete">
                                  <Trash2 size={16} />
                                </button>
                              )}`
);

// For Announcements
content = content.replace(
`<button onClick={() => handleDeleteAnnouncement(ann.id)} className="p-2 border rounded-lg hover:bg-red-100 text-red-600">
                                <Trash2 size={16} />
                              </button>`,
`{ann.isDeleted ? (
                                <button onClick={() => handleRestoreGeneric('bamAnnouncements', ann.id)} className="p-2 border rounded-lg hover:bg-green-100 text-green-600" title="Restore">
                                  <Archive size={16} />
                                </button>
                              ) : (
                                <button onClick={() => handleDeleteAnnouncement(ann.id)} className="p-2 border rounded-lg hover:bg-red-100 text-red-600" title="Soft Delete">
                                  <Trash2 size={16} />
                                </button>
                              )}`
);

content = content.replace('announcements.length === 0', 'visibleAnnouncements.length === 0');

fs.writeFileSync('src/components/BAMAdminPage.tsx', content);
