const isDev = __DEV__;

export const logger = {
  debug: (msg: string, data?: unknown) => {
    if (isDev) console.debug(`[DEBUG] ${msg}`, data ?? '');
  },
  info: (msg: string, data?: unknown) => {
    if (isDev) console.info(`[INFO] ${msg}`, data ?? '');
  },
  warn: (msg: string, data?: unknown) => {
    console.warn(`[WARN] ${msg}`, data ?? '');
  },
  error: (msg: string, error?: unknown) => {
    console.error(`[ERROR] ${msg}`, error ?? '');
  },
};
