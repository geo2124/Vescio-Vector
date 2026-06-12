const fs = require('fs');
let content = fs.readFileSync('firestore.rules', 'utf8');

const targetStr = `    match /bamLicenses/{docId} {
      allow read: if isBAMAdmin() || (isSignedIn() && ((resource == null && request.auth.token.email.matches('.*@.*')) || (resource != null && ((resource.data.customerId == request.auth.uid) || (resource.data.customerId == request.auth.token.email)))));
      allow write: if isBAMAdmin();
    }`;

const replaceStr = `    match /bamLicenses/{docId} {
      allow read: if isBAMAdmin() || (isSignedIn() && ((resource == null && request.auth.token.email.matches('.*@.*')) || (resource != null && ((resource.data.customerId == request.auth.uid) || (resource.data.customerId == request.auth.token.email)))));
      allow write: if isBAMAdmin();
    }
    match /bamSubscriptions/{docId} {
      allow read: if isBAMAdmin() || (isSignedIn() && ((resource == null && request.auth.token.email.matches('.*@.*')) || (resource != null && ((resource.data.customerId == request.auth.uid) || (resource.data.customerId == request.auth.token.email)))));
      allow write: if isBAMAdmin();
    }`;

content = content.replace(targetStr, replaceStr);

fs.writeFileSync('firestore.rules', content);
