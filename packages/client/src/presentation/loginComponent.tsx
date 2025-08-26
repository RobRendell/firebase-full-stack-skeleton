import {GoogleAuthProvider} from 'firebase/auth';
import type {FunctionComponent} from 'react';

import StyledFirebaseAuth from '../container/styledFirebaseAuth.tsx';


const signInConfig = {
    // Popup signin flow rather than redirect flow.
    signInFlow: 'popup',
    signInOptions: [
        GoogleAuthProvider.PROVIDER_ID,
    ],
    callbacks: {
        // Avoid redirects after sign-in.
        signInSuccessWithAuthResult: () => false,
    }
};

const LoginComponent: FunctionComponent = () => {
    return (
        <div>
            <p>Please sign in</p>
            <StyledFirebaseAuth uiConfig={signInConfig} />
        </div>
    )
};

export default LoginComponent;