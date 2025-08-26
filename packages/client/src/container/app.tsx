import {Provider} from 'react-redux';

import LoginComponent from '../presentation/loginComponent.tsx';
import TopLevelComponent from '../presentation/topLevelComponent.tsx';
import {store} from '../redux/buildClientStore.ts';
import AuthUserContainer from './authUserContainer.tsx';

function App() {
    return (
        <Provider store={store}>
            <AuthUserContainer notLoggedIn={(<LoginComponent/>)}>
                <TopLevelComponent/>
            </AuthUserContainer>
        </Provider>

    )
}

export default App
