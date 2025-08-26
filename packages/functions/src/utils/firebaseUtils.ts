import {setGlobalOptions} from 'firebase-functions/v2/options';

// In development, the region must be the default "us-central1".
export const region = !process.env.FUNCTIONS_EMULATOR ? 'asia-southeast1' : 'us-central1';

setGlobalOptions({region});
