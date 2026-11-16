// Owns the login state: restores the session on load and provides login, register and logout.

import { useEffect, useState } from "react";
import * as authApi from "../api/authApi.js";
import { setUnauthorizedHandler } from "../api/client.js";
import { tokenStore } from "../api/tokenStore.js";
import { AuthContext } from "./AuthContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while a stored token is being checked
  const [isInitializing, setIsInitializing] = useState(() => Boolean(tokenStore.get()));

  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear();
      setUser(null);
    });
  }, []);

  useEffect(() => {
    if (!tokenStore.get()) return;

    authApi
      .getProfile()
      .then(({ user: profile }) => setUser(profile))
      .catch(() => tokenStore.clear())
      .finally(() => setIsInitializing(false));
  }, []);

  const startSession = ({ user: profile, token }) => {
    tokenStore.set(token);
    setUser(profile);
  };

  const login = async (credentials) => startSession(await authApi.login(credentials));

  const register = async (details) => startSession(await authApi.register(details));

  const logout = () => {
    tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isInitializing, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
