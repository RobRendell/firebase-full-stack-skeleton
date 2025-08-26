import {demoFunctionDefinition} from 'skeleton-common';

import {demoTaskDefinition} from '../tasks';
import {dispatchTask} from '../utils/cloudTaskDefinition';
import {onCallFunctionDefinition} from '../utils/onCallFunctionDefinition';

export const {demoFunction} = onCallFunctionDefinition(demoFunctionDefinition, async ({data}) => {
    const {userId, channelId, argument} = data;
    // Schedule the demo task to start in 5 seconds.
    await dispatchTask(demoTaskDefinition, {userId, channelId, taskParameter: 'hello world'}, {scheduleDelaySeconds: 5});
    // Return some result based on the input data.
    return {demoResult: (argument + 100).toString()};
});