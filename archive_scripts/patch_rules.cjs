const fs = require('fs');

let content = fs.readFileSync('firestore.rules', 'utf-8');

// fix academyClasses
content = content.replace(
  /match \/academyClasses\/\{docId\} \{[\s\S]*?allow update:[^;]+;[\s\S]*?\}/, 
  `match /academyClasses/{docId} { 
      allow get: if isSignedIn() && isValidId(docId) && isSameCustomer(existing()); 
      allow list: if isSignedIn();
      allow create: if isAcademyAdmin() && isSameCustomer(incoming()); 
      allow update: if isSameCustomer(existing()) && isSameCustomer(incoming()) && isValidId(docId) && (isAcademyAdmin() || (isStaffMember() && incoming().diff(existing()).affectedKeys().hasOnly(['coachAttendance']))); 
      allow delete: if isAcademyAdmin() && isSameCustomer(existing()); 
    }`
);

// fix academyAttendance
content = content.replace(
  /match \/academyAttendance\/\{docId\} \{[\s\S]*?allow update:[^;]+;[\s\S]*?\}/, 
  `match /academyAttendance/{docId} { 
      allow get: if isSignedIn() && isValidId(docId) && isSameCustomer(existing()); 
      allow list: if isSignedIn();
      allow create: if isStaffMember() && isSameCustomer(incoming()); 
      allow update: if isStaffMember() && isSameCustomer(existing()) && isSameCustomer(incoming()) && isValidId(docId); 
      allow delete: if isAcademyAdmin() && isSameCustomer(existing()); 
    }`
);

fs.writeFileSync('firestore.rules', content);
console.log("Patched firestore.rules for attendance and classes");
