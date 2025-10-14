
import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';
import { credential } from 'firebase-admin';

// This function ensures a single instance of the admin app is initialized.
function getAdminApp(): App {
  const adminApp = getApps().find(app => app.name === 'admin');
  if (adminApp) {
    return adminApp;
  }
  // If GOOGLE_APPLICATION_CREDENTIALS is set, it will be used automatically.
  // Otherwise, you might need to provide credentials explicitly, especially in local dev without the emulator.
  return initializeApp({
    projectId: firebaseConfig.projectId,
    // credential: credential.applicationDefault(), // Use this if you have service account keys set up
  }, 'admin');
}

// This function gets the Firestore instance from the initialized admin app.
export function getAdminFirestore(): Firestore {
  return getFirestore(getAdminApp());
}
