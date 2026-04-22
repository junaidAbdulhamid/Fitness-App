const TARGET_FPS = 20;
const MIN_INTERVAL_MS = 1000 / TARGET_FPS;

export function createPoseThrottler() {
  let lastProcessedMs = 0;

  return {
    shouldProcess: (nowMs: number): boolean => {
      if (nowMs - lastProcessedMs >= MIN_INTERVAL_MS) {
        lastProcessedMs = nowMs;
        return true;
      }
      return false;
    },
  };
}
