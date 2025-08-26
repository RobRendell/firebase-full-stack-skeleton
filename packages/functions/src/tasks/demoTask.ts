import {sendMessageToChannel} from '../utils/clientChannelUtils';
import {defineCloudTask, onCloudTaskDispatched} from '../utils/cloudTaskDefinition';

export const demoTaskDefinition = defineCloudTask<{
    userId: string;
    channelId: string;
    taskParameter: string;
}>()('demoTask');

export const {demoTask} = onCloudTaskDispatched(demoTaskDefinition, {
    retry: true
}, async ({data}) => {
    console.log(`I was executed in a delayed task with parameter ${data.taskParameter}`);
    const {userId, channelId} = data;
    await sendMessageToChannel('Hello from the delayed task', userId, channelId)
})