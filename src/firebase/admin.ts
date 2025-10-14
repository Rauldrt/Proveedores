import { initializeApp, getApps, getApp, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { firebaseConfig } from './config';

function initializeAdminApp() {
  if (getApps().some(app => app.name === 'admin')) {
    return getSdks(getApp('admin'));
  }

  const adminApp = initializeApp(
    {
      projectId: firebaseConfig.projectId,
    },
    'admin'
  );

  return getSdks(adminApp);
}

function getSdks(app: App) {
  return {
    app,
    firestore: getFirestore(app),
    auth: getAuth(app),
  };
}

export { initializeAdminApp };
