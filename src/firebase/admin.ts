import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

function initializeAdminApp(): App {
  const apps = getApps();
  if (apps.length) {
    return apps[0]!;
  }
  
  // En un entorno de producción (como App Hosting), las credenciales se infieren automáticamente.
  // Para desarrollo local, GOOGLE_APPLICATION_CREDENTIALS debe apuntar a tu archivo de clave de cuenta de servicio.
  const serviceAccount = process.env.GOOGLE_APPLICATION_CREDENTIALS 
    ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS)
    : undefined;

  return initializeApp({
    credential: serviceAccount ? cert(serviceAccount) : undefined,
  });
}

const adminApp = initializeAdminApp();
const db: Firestore = getFirestore(adminApp);

export function getAdminFirestore(): Firestore {
  return db;
}
