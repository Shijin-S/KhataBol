export const logger = {
  info: (msg, meta = '') => {
    const metaStr = meta ? ` ${typeof meta === 'object' ? JSON.stringify(meta) : meta}` : '';
    console.log(`\x1b[36m[KhataBol INFO]\x1b[0m ${new Date().toISOString()} - ${msg}${metaStr}`);
  },
  warn: (msg, meta = '') => {
    const metaStr = meta ? ` ${typeof meta === 'object' ? JSON.stringify(meta) : meta}` : '';
    console.warn(`\x1b[33m[KhataBol WARN]\x1b[0m ${new Date().toISOString()} - ${msg}${metaStr}`);
  },
  error: (msg, error = '') => {
    const errStr = error instanceof Error ? ` ${error.stack || error.message}` : (error ? ` ${JSON.stringify(error)}` : '');
    console.error(`\x1b[31m[KhataBol ERROR]\x1b[0m ${new Date().toISOString()} - ${msg}${errStr}`);
  },
  success: (msg, meta = '') => {
    const metaStr = meta ? ` ${typeof meta === 'object' ? JSON.stringify(meta) : meta}` : '';
    console.log(`\x1b[32m[KhataBol OK]\x1b[0m ${new Date().toISOString()} - ${msg}${metaStr}`);
  }
};
