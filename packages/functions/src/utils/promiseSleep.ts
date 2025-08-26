export function promiseSleep(delaySeconds: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, delaySeconds * 1000);
    });
}