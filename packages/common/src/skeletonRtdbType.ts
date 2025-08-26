export type SkeletonRtdbType = {
    messageChannel: {
        [userId: string] : {
            channel: {
                [channelId: string]: {
                    timestamp: number;
                    message?: {
                        [key: string]: string;
                    }
                }
            }
        }
    };

}