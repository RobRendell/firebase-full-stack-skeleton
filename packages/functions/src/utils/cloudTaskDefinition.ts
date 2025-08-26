import type {TaskOptions} from 'firebase-admin/functions'
import {getFunctions} from 'firebase-admin/functions';
import type {Request, TaskQueueFunction, TaskQueueOptions} from 'firebase-functions/v2/tasks';
import {onTaskDispatched} from 'firebase-functions/v2/tasks';
import {GoogleAuth} from 'google-auth-library';

import {region} from './firebaseUtils';

/*
 * This code is very similar to the FirebaseFunctionDefinition type and the associated functions in design and
 * motivation. We want to allow the code to define a task name and its argument type in one place, enforce that a
 * well-typed TaskQueueFunction is exported with the correct name (via destructuring), and allow the invoking code to
 * call it with the appropriate string name that matches, enforced by the type system. Unlike function definitions
 * though, task definitions don't need to be shared between client and backend, so this type is defined here in the
 * functions package.
 */

/**
 * This type associates the specific Cloud Run Task name with the type of its arguments. The actual type is just a
 * string with an optional `__args` field, but we're never going to assign or read `__args`, we just use its type.
 */
export type CloudTaskDefinition<Name extends string, Args extends Record<string, unknown>> = Name & {__args?: Args};

/**
 * Helper function to build a definition of type CloudTaskDefinition with the appropriate types. It's a curried function
 * because unfortunately, Typescript can't infer some generics (Name) while others are explicit (Args).
 */
export function defineCloudTask<Args extends Record<string, unknown>>() {
    return <Name extends string>(name: Name) => (name as CloudTaskDefinition<Name, Args>);
}

/**
 * Register a handler for a given cloud task definition. Returns an object with the Firebase onTaskDispatched-wrapped
 * handler assigned to the name of the task, to enforce the handler being exported with the appropriate name. This
 * should be exported via destructuring, as Firebase requires the onTaskDispatched-wrapped handler to be exported at the
 * top level.
 *
 * @param definition The CloudTaskDefinition which associates the task name with its arguments.
 * @param options The options for the task (e.g. retry configuration, memory and timeout requirements etc.). See
 *     https://firebase.google.com/docs/functions/task-functions?gen=2nd#configure_task_queue_functions
 * @param handler A sync or (more likely) async function which will be invoked when a queued task is executed.
 */
export function onCloudTaskDispatched<Name extends string, Args extends Record<string, unknown>>(
    definition: CloudTaskDefinition<Name, Args>,
    options: TaskQueueOptions,
    handler: (request: Request<Args>) => void | Promise<void>
) {
    return {
        [definition]: onTaskDispatched({...options, region}, handler)
    } as {[name in Name]: TaskQueueFunction<Args>};
}

/**
 * Dispatch the nominated Cloud Run Task with the provided arguments, and optional additional task options.
 *
 * @param definition The CloudTaskDefinition which associates the task name with its arguments.
 * @param args The type-safe arguments for an invocation of the nominated CloudTaskDefinition.
 * @param options Options for enqueueing this task, e.g. scheduleDelaySeconds or scheduleTime. Note that scheduleTime
 * is not respected in local development, and the task will run shortly after being enqueued.
 */
export async function dispatchTask<Name extends string, Args extends Record<string, unknown>>(
    definition: CloudTaskDefinition<Name, Args>,
    args: Args,
    options?: TaskOptions
) {
    const queue = getFunctions().taskQueue(`locations/${region}/functions/${definition}`);
    const targetUri = await getFunctionUrl(definition, region);
    if (process.env.FUNCTIONS_EMULATOR && options?.scheduleDelaySeconds) {
        // The local emulator doesn't respect scheduleDelaySeconds either, but we can at least emulate that locally.
        setTimeout(() => {
            void queue.enqueue(args, {
                ...options,
                uri: targetUri
            });
        }, 1000 * options.scheduleDelaySeconds);
    } else {
        await queue.enqueue(args, {
            ...options,
            uri: targetUri
        });
    }
}

/**
 * Based on https://firebase.google.com/docs/functions/task-functions?gen=2nd
 * Get the URL of a given v2 cloud function.
 *
 * @param {string} name the function's name
 * @param {string} location the function's location (region)
 * @return {Promise<string | undefined>} The URL of the function (or undefined when in an emulator environment)
 */
async function getFunctionUrl(name: string, location: string): Promise<string | undefined> {
    if (process.env.FUNCTIONS_EMULATOR) {
        // We need to return an undefined function URL for the Firebase emulator to work with tasks. See
        // https://sathishvj.medium.com/getting-cloud-tasks-working-with-firebase-emulator-38b6a8d05415
        return undefined;
    }
    const auth = new GoogleAuth({
        scopes: 'https://www.googleapis.com/auth/cloud-platform',
    });
    const projectId = await auth.getProjectId();
    const url = 'https://cloudfunctions.googleapis.com/v2beta/' +
        `projects/${projectId}/locations/${location}/functions/${name}`;

    const client = await auth.getClient();
    const res = await client.request<{serviceConfig?: {uri: string}}>({url});
    const uri = res.data?.serviceConfig?.uri;
    if (!uri) {
        throw new Error(`Unable to retrieve uri for function at ${url}`);
    }
    return uri;
}