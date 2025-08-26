import type {FunctionComponent, ReactNode} from 'react';
import {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';

import {firebaseAuth} from '../firebase/firebaseApp.ts';
import {getLoggedInUserFromClientStore} from '../redux/clientReducer.ts';
import {logoutUserAction, setLoggedInUserAction} from '../redux/loggedInUserReducer.ts';

interface AuthUserContainerProps {
    notLoggedIn: ReactNode;
    children: ReactNode;
}

const AuthUserContainer: FunctionComponent<AuthUserContainerProps> = ({notLoggedIn, children}) => {
    const dispatch = useDispatch();
    const user = useSelector(getLoggedInUserFromClientStore);
    useEffect(() => (
        firebaseAuth.onAuthStateChanged((newUser) => {
            if (newUser) {
                dispatch(setLoggedInUserAction({
                    displayName: newUser.displayName,
                    email: newUser.email,
                    userId: newUser.uid
                }));
            } else {
                dispatch(logoutUserAction());
            }
        })
    ), [dispatch]);
    return user ? children : notLoggedIn;
};

export default AuthUserContainer;