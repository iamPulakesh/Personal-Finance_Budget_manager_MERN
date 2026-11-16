// Security settings: bcrypt cost, auth rate limit and MongoDB's duplicate-key code.

export const BCRYPT_SALT_ROUNDS = 10;

export const AUTH_RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const AUTH_RATE_LIMIT_MAX_REQUESTS = 5;

export const MONGO_DUPLICATE_KEY_CODE = 11000;
