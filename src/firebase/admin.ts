import { initializeApp, getApps, App, credential } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// Este es el enfoque más robusto para entornos "serverless" como Next.js.
// Almacenamos la instancia en una variable global para reutilizarla entre invocaciones.
// https://github.com/firebase/firebase-admin-node/issues/2111#issuecomment-1624258838

declare global {
  var firebaseAdminApp: App | undefined;
}

function getAdminApp(): App {
  if (global.firebaseAdminApp) {
    return global.firebaseAdminApp;
  }

  // Si no hay credenciales, Next.js en producción (desplegado en Vercel/Firebase Hosting)
  // las inyectará automáticamente desde las variables de entorno.
  // En desarrollo, necesitarías un archivo de cuenta de servicio.
  // El error que veíamos era porque la inicialización fallaba silenciosamente
  // al no tener estas credenciales configuradas en el entorno de desarrollo local.
  // El `initializeApp()` sin argumentos funciona bien en la nube.
  const app = initializeApp();
  
  global.firebaseAdminApp = app;
  return app;
}

export function getAdminFirestore(): Firestore {
  const app = getAdminApp();
  return getFirestore(app);
}
