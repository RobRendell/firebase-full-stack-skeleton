import type {PayloadAction} from '@reduxjs/toolkit';
import {createSlice} from '@reduxjs/toolkit';

export type LoggedInUserReducerType = {
    displayName: string | null;
    email: string | null;
    userId: string;
} | null;

const loggedInUserSlice = createSlice({
    name: 'loggedInUser',
    initialState: null as LoggedInUserReducerType,
    reducers: {
        setLoggedInUserAction: {
            prepare: (user: LoggedInUserReducerType) => ({payload: user}),
            reducer: (_state, action: PayloadAction<LoggedInUserReducerType>) => (action.payload)
        },
        logoutUserAction: () => null
    }
});

export const {logoutUserAction, setLoggedInUserAction} = loggedInUserSlice.actions;

export default loggedInUserSlice.reducer;