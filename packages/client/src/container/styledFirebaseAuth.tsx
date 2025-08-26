import 'firebaseui/dist/firebaseui.css';

import {onAuthStateChanged} from 'firebase/auth';
import {auth} from 'firebaseui';
import type {FunctionComponent} from 'react';
import {useEffect, useRef, useState} from 'react';

import {firebaseAuth} from '../firebase/firebaseApp.ts';

/* Code from https://github.com/firebase/firebaseui-web-react/pull/173#issuecomment-1151532176 */

interface StyledFirebaseAuthProps {
    // The Firebase UI Web UI Config object.
    // See: https://github.com/firebase/firebaseui-web#configuration
    uiConfig: firebaseui.auth.Config;
    // Callback that will be passed the FirebaseUi instance before it is
    // started. This allows access to certain configuration options such as
    // disableAutoSignIn().
    uiCallback?(ui: firebaseui.auth.AuthUI): void;
    className?: string;
}


const StyledFirebaseAuth: FunctionComponent<StyledFirebaseAuthProps> = ({uiConfig, className, uiCallback}) => {
    const [userSignedIn, setUserSignedIn] = useState(false);
    const elementRef = useRef(null);

    useEffect(() => {
        // Get or Create a firebaseUI instance.
        const firebaseUiWidget = auth.AuthUI.getInstance() || new auth.AuthUI(firebaseAuth);
        if (uiConfig.signInFlow === 'popup')
            firebaseUiWidget.reset();

        // We track the auth state to reset firebaseUi if the user signs out.
        const unregisterAuthObserver = onAuthStateChanged(firebaseAuth, (user) => {
            if (!user && userSignedIn)
                firebaseUiWidget.reset();
            setUserSignedIn(!!user);
        });

        // Trigger the callback if any was set.
        if (uiCallback)
            uiCallback(firebaseUiWidget);

        // Render the firebaseUi Widget.
        firebaseUiWidget.start(elementRef.current!, uiConfig);

        return () => {
            unregisterAuthObserver();
            firebaseUiWidget.reset();
        };
    }, [uiCallback, uiConfig, userSignedIn]);

    return <div className={className} ref={elementRef} />;
};

export default StyledFirebaseAuth;