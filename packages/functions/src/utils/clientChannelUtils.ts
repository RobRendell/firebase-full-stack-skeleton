import {ServerValue} from 'firebase-admin/database';

import {rtdb} from './firebaseApp';

/**
 * Create a channel to send real-time output to the nominated user, and return the channel key.
 */
export async function createClientChannel(userId: string): Promise<string> {
    const ref = await rtdb.ref(`messageChannel/${userId}/channel`)
        .push({
            timestamp: ServerValue.TIMESTAMP as number
        });
    return ref.key!;
}

/**
 * Send a message to every channel for the user, with a possible exception.
 *
 * @param message The message to send.
 * @param userId The user's Firebase UserId.
 * @param exceptChannelId If specified, the message is sent to every channel for the user *except* the nominated one.
 *     Useful if a message from a specific client needs to be forwarded on to every other logged in client for the same
 *     user.
 */
export async function sendMessageToUser(message: string, userId: string, exceptChannelId?: string) {
    const userChannelsRef = rtdb.ref(`messageChannel/${userId}/channel`);
    const userChannelsSnapshot = await userChannelsRef.get();
    const userChannels = userChannelsSnapshot.val();
    // While we have all the channels in memory, delete any whose timestamp is too old
    const expiredTimestamp = Date.now() - 3 * 60 * 1000;
    for (const channelId in userChannels) {
        if (userChannels[channelId].timestamp < expiredTimestamp) {
            await userChannelsRef.child(channelId).remove();
        } else if (channelId !== exceptChannelId) {
            await userChannelsRef.child(channelId).child('message').push(message);
        }
    }
}

/**
 * Send a message to a specific user and channel.
 *
 * @param message The message to send.
 * @param userId The user's Firebase UserId.
 * @param channelId The channel ID to receive the message.
 */
export async function sendMessageToChannel(message: string, userId: string, channelId: string) {
    const channelRef = rtdb.ref(`messageChannel/${userId}/channel/${channelId}/message`);
    await channelRef.push(message);
}

export async function closeChannel(userId: string, channelId: string) {
    const channelRef = rtdb.ref(`messageChannel/${userId}/channel/${channelId}`);
    await channelRef.remove();
}