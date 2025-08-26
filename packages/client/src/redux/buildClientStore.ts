import {configureStore} from '@reduxjs/toolkit';
import type {Store} from 'redux';

import type {ClientReducerType} from './clientReducer.ts';
import clientReducer from './clientReducer.ts';

function buildClientStore(): Store<ClientReducerType> {
    return configureStore({
        reducer: clientReducer
    });
}

export const store = buildClientStore();