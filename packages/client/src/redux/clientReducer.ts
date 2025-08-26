import type {Reducer} from 'redux';
import {combineReducers} from 'redux';

import type {LoggedInUserReducerType} from './loggedInUserReducer.ts';
import loggedInUserReducer, {logoutUserAction} from './loggedInUserReducer.ts';

export interface ClientReducerType {
    loggedInUser: LoggedInUserReducerType
}

const combinedClientReducer: Reducer<ClientReducerType> = combineReducers({
    loggedInUser: loggedInUserReducer
});

const clientReducer: Reducer<ClientReducerType> = (state, action) => {
    if (logoutUserAction.match(action)) {
        return combinedClientReducer(undefined, action);
    } else {
        return combinedClientReducer(state, action);
    }
}

export default clientReducer;

// =====================================================================================================================
// Since this file defines the top-level structure of the client Redux store, it is also the natural place to define the
// below getter functions to extract specific slices of the store from the top level.
// =====================================================================================================================

export function getLoggedInUserFromClientStore(store: ClientReducerType): LoggedInUserReducerType {
    return store.loggedInUser;
}