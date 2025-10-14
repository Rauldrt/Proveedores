import { initializeApp, getApps, App, cert, ServiceAccount } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let adminApp: App | null = null;
let db: Firestore | null = null;

function initializeAdminApp(): App {
  // Check if there are any initialized apps. If so, return the first one.
  if (getApps().length > 0) {
    return getApps()[0]!;
  }
  
  const serviceAccountString = process.env.FIREBASE_SERVICE_ACCOUNT_CREDENTIALS;

  if (!serviceAccountString) {
    throw new Error('La variable de entorno FIREBASE_SERVICE_ACCOUNT_CREDENTIALS no está configurada.');
  }

  try {
    const serviceAccount: ServiceAccount = JSON.parse(serviceAccountString);
    return initializeApp({
      credential: cert(serviceAccount),
    });
  } catch (error: any) {
    throw new Error(`Error al parsear las credenciales de la cuenta de servicio: ${error.message}`);
  }
}

export function getAdminFirestore(): Firestore {
  if (!adminApp || !db) {
    adminApp = initializeAdminApp();
    db = getFirestore(adminApp);
  }
  return db;
}
