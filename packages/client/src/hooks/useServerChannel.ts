import type {Unsubscribe} from 'firebase/database';
import {onChildAdded, remove, serverTimestamp} from 'firebase/database';
import {useGranularEffect} from 'granular-hooks';
import {useRef, useState} from 'react';
import {useSelector} from 'react-redux';
import {generate as generateUuid} from 'short-uuid';

import {firebaseRtdb} from '../firebase/firebaseApp.ts';
import {child, ref, set} from '../firebase/typedFirebaseClient.ts';
import {getLoggedInUserFromClientStore} from '../redux/clientReducer.ts';

export type ChannelType = {
    channelId: string;
    messages: {id: string; message: string}[];
}

/**
 * This React hook maintains a "channel" to the server by listening for child objects being added to a particular path
 * in the RTDB, based on the logged-in user's userId and a generated UUID "channel ID". The server can add message
 * objects to the appropriate path, and clients using this hook will detect the change, react to the message (e.g.
 * append it to an array in this basic implementation) and delete the message out of the database.
 */
export function useServerChannel() {
    const loggedInUser = useSelector(getLoggedInUserFromClientStore);
    const [channel, setChannel] = useState<ChannelType>({channelId: generateUuid(), messages: []});
    const unsubscribeCallback = useRef<Unsubscribe | undefined>(undefined);
    useGranularEffect(() => {
        if (loggedInUser?.userId) {
            const channelRef = ref(firebaseRtdb, `messageChannel/${loggedInUser.userId}/channel/${channel.channelId}`);
            // Set the timestamp on the channel, so the server knows a client is listening on this channelId.
            const updateTimestamp = async () => {
                await set(child(channelRef, 'timestamp'), serverTimestamp());
            };
            // Invoke immediately, but don't await it, because useEffect (and by extension useGranularEffect) cannot be
            // async due to returning an unsubscribe callback.
            void updateTimestamp();
            // Also update the timestamp periodically, so the server knows the client is still alive.
            setTimeout(updateTimestamp, 60 * 1000);
            // Watch for messages.
            const channelMessagesRef = child(channelRef, `message`);
            unsubscribeCallback.current = onChildAdded(channelMessagesRef, (snapshot) => {
                const message = snapshot.val()!;
                const key = snapshot.key!;
                // Add the new message to the channel
                setChannel((channel) => ({
                    ...channel,
                    messages: [...(channel.messages ?? []), {message, id: key}]
                }));
                // Also delete the message from Firebase, delayed until after the onChildAdded completes.
                setTimeout(async () => {
                    await remove(child(channelMessagesRef, key));
                }, 1);
            });
            // Create a clean-up function which unsubscribes the listener and deletes the channel from the RTDB.
            const closeChannel = () => {
                unsubscribeCallback.current?.();
                void remove(channelRef);
            };
            // Hook the page unload event to close the channel.
            window.addEventListener('beforeunload', closeChannel);
            // Close the channel if we're ever unmounted or the userId changes.
            return () => {
                closeChannel();
                window.removeEventListener('beforeunload', closeChannel);
            };
        }
    }, [loggedInUser?.userId], [channel.channelId]);
    return channel;
}