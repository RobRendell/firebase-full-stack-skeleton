import {initializeApp} from 'firebase/app';
import {connectAuthEmulator, getAuth} from 'firebase/auth';
import {connectDatabaseEmulator, getDatabase} from 'firebase/database';
import {connectFunctionsEmulator, getFunctions} from 'firebase/functions';
import type {SkeletonRtdbType} from 'skeleton-common';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? 'demo-api-key',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'demo-project.web.app',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'demo-project',
    appId: import.meta.env.VITE_FIREBASE_APP_ID ?? 'demo-app-id',
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL ?? 'http://127.0.0.1:9000/?ns=demo-project-default-rtdb'
};

export const firebaseApp = initializeApp(firebaseConfig);

export const firebaseFunctions = getFunctions(firebaseApp);
export const firebaseAuth = getAuth(firebaseApp);
export const firebaseRtdb = getDatabase<SkeletonRtdbType>(firebaseApp);

if (process.env.NODE_ENV === 'development') {
    console.info('Using Firebase emulator...');
    connectFunctionsEmulator(firebaseFunctions, '127.0.0.1', 5001);
    connectAuthEmulator(firebaseAuth, 'http://127.0.0.1:9099', {disableWarnings: true});
    connectDatabaseEmulator(firebaseRtdb, '127.0.0.1', 9000);
}
