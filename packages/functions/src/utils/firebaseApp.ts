import {initializeApp} from 'firebase-admin/app';
import {getDatabase} from 'firebase-admin/database';
import type {AppOptions} from 'firebase-admin/lib/app';
import type {SkeletonRtdbType} from 'skeleton-common';

import type {TypedDatabase} from './typedFirebaseServer';

const config: AppOptions | undefined = (!process.env.FIREBASE_AUTH_EMULATOR_HOST) ? undefined : {
    projectId: 'demo-project',
    databaseURL: 'http://127.0.0.1:9000/?ns=demo-project-default-rtdb'
};

export const firebaseAdminApp = initializeApp(config);

export const rtdb = getDatabase(firebaseAdminApp) as TypedDatabase<SkeletonRtdbType>;
