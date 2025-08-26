import {defineFunction} from './defineFunction';

// Define Firebase functions, available to be called in the `client` module, and implemented in the `functions` module.

export const demoFunctionDefinition = defineFunction<{userId: string; channelId: string; argument: number}, {demoResult: string}>()('demoFunction');