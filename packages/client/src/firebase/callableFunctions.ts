import {httpsCallable} from 'firebase/functions';
import type {FirebaseFunctionDefinition} from 'skeleton-common';

import {firebaseFunctions} from './firebaseApp.ts';

/**
 * Use the types associated with the provided FirebaseFunctionDefinition to look the function up by name, and use the
 * associated types to correctly assign the generics of the resulting HttpsCallable.
 */
export function definitionToCallable<Name extends string, Data, Result>(definition: FirebaseFunctionDefinition<Name, Data, Result>) {
    return httpsCallable<Data, Result>(firebaseFunctions, definition);
}
