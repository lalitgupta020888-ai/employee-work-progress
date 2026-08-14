import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

const ANONYMOUS = { status: 'anonymous', user: null, organization: null };

/**
 * Holds the signed-in session. The source of truth is the server: on mount we
 * ask `/auth/me`, and any 401 from a later call drops us back to anonymous.
 */
export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState({ status: 'loading', user: null, organization: null });

  const adopt = useCallback((payload) => {
    setSession({ status: 'authenticated', user: payload.user, organization: payload.organization });
    return payload.user;
  }, []);

  useEffect(() => {
    let cancelled = false;

    api
      .me()
      .then((payload) => !cancelled && adopt(payload))
      .catch(() => !cancelled && setSession(ANONYMOUS));

    return () => {
      cancelled = true;
    };
  }, [adopt]);

  const signIn = useCallback(
    async (credentials) => adopt(await api.login(credentials)),
    [adopt]
  );

  const registerOrganization = useCallback(
    async (payload) => adopt(await api.registerOrganization(payload)),
    [adopt]
  );

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setSession(ANONYMOUS);
    }
  }, []);

  /** Drops local session state after the server has rejected our cookie. */
  const clearSession = useCallback(() => setSession(ANONYMOUS), []);

  const value = useMemo(() => {
    const { user, organization, status } = session;

    return {
      status,
      isLoading: status === 'loading',
      organization,
      // Organisation name is merged in for convenience — the app chrome shows it
      // on every screen.
      user: user ? { ...user, orgName: organization?.name || 'Organisation' } : null,
      signIn,
      signOut,
      registerOrganization,
      clearSession
    };
  }, [session, signIn, signOut, registerOrganization, clearSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an <AuthProvider>');
  return context;
};
