import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// Esta es la forma más robusta de manejar la inicialización en un entorno serverless como Next.js.
// Se verifica si ya existe una app para no inicializarla múltiples veces.
// https://firebase.google.com/docs/admin/setup#initialize-sdk

export function getAdminFirestore(): Firestore {
  const apps = getApps();
  const adminApp = !apps.length ? initializeApp() : apps[0]!;
  return getFirestore(adminApp);
}
