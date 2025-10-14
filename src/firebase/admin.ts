
import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';
import { firebaseConfig } from './config';

let firestore: Firestore;
let auth: Auth;
let adminApp: App;

function initializeAdminApp() {
  if (!getApps().some(app => app.name === 'admin')) {
    adminApp = initializeApp(
      {
        projectId: firebaseConfig.projectId,
      },
      'admin'
    );
  } else {
    adminApp = getApp('admin');
  }

  firestore = getFirestore(adminApp);
  auth = getAuth(adminApp);

  return { adminApp, firestore, auth };
}

function getAdminFirestore(): Firestore {
  if (firestore) {
    return firestore;
  }
  return initializeAdminApp().firestore;
}

export { getAdminFirestore };
