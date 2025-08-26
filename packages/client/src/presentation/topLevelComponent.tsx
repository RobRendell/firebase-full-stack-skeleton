import type {FunctionComponent} from 'react';
import {useCallback, useState} from 'react';
import {useSelector} from 'react-redux';
import {demoFunctionDefinition} from 'skeleton-common';

import reactSvg from '../assets/react.svg';
import {definitionToCallable} from '../firebase/callableFunctions.ts';
import {firebaseAuth} from '../firebase/firebaseApp.ts';
import {useServerChannel} from '../hooks/useServerChannel.ts';
import {getLoggedInUserFromClientStore} from '../redux/clientReducer.ts';
import style from './topLevelComponent.module.scss';

const demoFunctionCallable = definitionToCallable(demoFunctionDefinition);

const TopLevelComponent: FunctionComponent = () => {
    const user = useSelector(getLoggedInUserFromClientStore);
    const onLogout = useCallback(() => {
        void firebaseAuth.signOut();
    }, []);
    const channel = useServerChannel();
    const [callResult, setCallResult] = useState('');
    const callDemoFunction = useCallback(async () => {
        const result = await demoFunctionCallable({userId: user!.userId, channelId: channel.channelId, argument: 42});
        setCallResult(result.data.demoResult)
    }, [channel.channelId, user]);
    
    return (
        <div className={style.topLevelComponent}>
            <div>Skeleton <img src='/vite.svg' alt='Vite' /><img src={reactSvg} alt='React' /> project</div>
            <div>
                You are logged in as {user!.displayName}
            </div>
            <div>
                <input type='button' onClick={onLogout} value='Logout' />
            </div>
            <p>
                Invoke a Firebase function:
            </p>
            <div>
                <input type='button' onClick={callDemoFunction} value='Call demo function' />
            </div>
            {
                !callResult ? null : (
                    <div>Demo function returned: {callResult}</div>
                )
            }
            <hr />
            <div>
                Channel messages from server:
                <ul>
                    {
                        channel.messages.map(({id, message}) => (
                            <li key={id}>{message}</li>
                        ))
                    }
                </ul>
            </div>
        </div>
    )
};

export default TopLevelComponent;