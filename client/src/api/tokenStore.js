// Keeps the login token in memory and localStorage, so it survives a page reload.

import { TOKEN_STORAGE_KEY } from "../utils/constants.js";

// memory for quick reads, localStorage so a reload keeps the session
let token = null;

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredToken(value) {
  try {
    if (value) localStorage.setItem(TOKEN_STORAGE_KEY, value);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // storage can be blocked (private mode); the in-memory token still works
  }
}

export const tokenStore = {
  get() {
    token ??= readStoredToken();
    return token;
  },
  set(value) {
    token = value;
    writeStoredToken(value);
  },
  clear() {
    token = null;
    writeStoredToken(null);
  },
};
