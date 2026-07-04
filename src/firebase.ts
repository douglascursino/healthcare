import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { firebaseConfig } from './firebaseconfig';

// Verifica se as credenciais do Firebase estão configuradas
export const isFirebaseConfigured = !!(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.apiKey !== 'SUA_API_KEY');

let app;
let db: any = null;
let auth: any = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    auth = getAuth(app);
    console.log('Firebase inicializado com sucesso.');
  } catch (error) {
    console.error('Erro ao inicializar o Firebase:', error);
  }
} else {
  console.log('Firebase não configurado. Utilizando armazenamento local como fallback para persistência.');
}

export { db, auth };
