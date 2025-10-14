import { initializeApp, getApps, App, credential } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let app: App;

// This function ensures Firebase Admin is initialized only once.
function getAdminApp(): App {
  if (app) {
    return app;
  }

  if (getApps().length > 0) {
    app = getApps()[0]!;
  } else {
    // Rely on Application Default Credentials in the server environment.
    app = initializeApp();
  }
  return app;
}

// This is the only function that should be exported and used by other server modules.
export function getAdminFirestore(): Firestore {
  const adminApp = getAdminApp();
  return getFirestore(adminApp);
}
