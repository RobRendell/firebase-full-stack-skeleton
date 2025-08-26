import type {CallableFunction, CallableOptions} from 'firebase-functions/https';
import {onCall} from 'firebase-functions/https';
import type {CallableRequest, CallableResponse} from 'firebase-functions/lib/common/providers/https';
import type {FirebaseFunctionDefinition} from 'skeleton-common';

/**
 * Use a FirebaseFunctionDefinition to return a well-typed Firebase onCall-wrapped handler. This function returns an
 * object with the onCall assigned to the name of the function to enforce the handler being exported with the
 * appropriate name. This should be exported via destructuring, as Firebase needs the onCall-wrapped handler to be
 * exported at the top level.
 */
export function onCallFunctionDefinition<Name extends string, Data, Result>(
    definition: FirebaseFunctionDefinition<Name, Data, Result>,
    handler: (request: CallableRequest<Data>, response?: CallableResponse) => Result | Promise<Result>
): {[name in Name]: CallableFunction<Data, Result | Promise<Result>>};
export function onCallFunctionDefinition<Name extends string, Data, Result>(
    definition: FirebaseFunctionDefinition<Name, Data, Result>,
    options: CallableOptions<Data>,
    handler: (request: CallableRequest<Data>, response?: CallableResponse) => Result | Promise<Result>
): {[name in Name]: CallableFunction<Data, Result | Promise<Result>>};
export function onCallFunctionDefinition<Name extends string, Data, Result>(
    definition: FirebaseFunctionDefinition<Name, Data, Result>,
    optionsOrHandler: CallableOptions<Data> | ((request: CallableRequest<Data>, response?: CallableResponse) => Result | Promise<Result>),
    handler?: (request: CallableRequest<Data>, response?: CallableResponse) => Result | Promise<Result>
) {
    return {
        [definition]: handler ? onCall<Data, Result | Promise<Result>>(optionsOrHandler as CallableOptions<Data>, handler)
            : onCall<Data, Result | Promise<Result>>(optionsOrHandler as (request: CallableRequest<Data>, response?: CallableResponse) => Result | Promise<Result>)
    } as {[name in Name]: CallableFunction<Data, Result | Promise<Result>>};
}

