import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let adminApp: App;
let db: Firestore;

// Initialize Firebase Admin SDK
if (!getApps().length) {
  // Cuando se implementa en un entorno de Google Cloud (como App Hosting),
  // el SDK puede encontrar las credenciales de la cuenta de servicio automáticamente.
  adminApp = initializeApp();
} else {
  adminApp = getApps()[0]!;
}

db = getFirestore(adminApp);

/**
 * Returns an initialized Firestore admin instance.
 */
export function getAdminFirestore(): Firestore {
  return db;
}
