import { initializeApp, getApps, App, credential } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let app: App;
let firestore: Firestore;

function initializeAdminApp() {
  if (!getApps().length) {
    app = initializeApp({
      credential: credential.applicationDefault(),
    });
  } else {
    app = getApps()[0]!;
  }
  firestore = getFirestore(app);
}

// Initialize on first load.
initializeAdminApp();

export function getAdminFirestore(): Firestore {
  // This function now simply returns the initialized instance.
  return firestore;
}
