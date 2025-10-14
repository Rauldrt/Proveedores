import { initializeApp, getApps, App, credential } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let adminApp: App;
let firestore: Firestore;

function initializeAdminApp() {
  if (!getApps().length) {
    adminApp = initializeApp({
      credential: credential.applicationDefault(),
    });
  } else {
    adminApp = getApps()[0]!;
  }
  firestore = getFirestore(adminApp);
}

export function getAdminFirestore(): Firestore {
  if (!firestore) {
    initializeAdminApp();
  }
  return firestore;
}
