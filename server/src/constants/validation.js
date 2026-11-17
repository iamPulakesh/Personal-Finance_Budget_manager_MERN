// Limits and patterns used when validating user input.

export const NAME_MAX_LENGTH = 50;
// starts with a letter; then letters (any language), spaces, ' - and . (O'Brien, Mary-Jane, J. R.)
export const NAME_PATTERN = /^\p{L}[\p{L}\p{M} .'-]*$/u;
export const PASSWORD_MIN_LENGTH = 8;
// bcrypt ignores everything after 72 bytes
export const PASSWORD_MAX_LENGTH = 72;

export const DESCRIPTION_MAX_LENGTH = 200;
export const MIN_AMOUNT = 0.01;
export const MAX_AMOUNT = 1_000_000_000;
export const MONEY_DECIMAL_PLACES = 2;

export const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
export const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

// UTC+14 is the furthest timezone ahead, so a user's "today" is at most 14h past UTC now
export const FUTURE_DATE_TOLERANCE_MS = 14 * 60 * 60 * 1000;
