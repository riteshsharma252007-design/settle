import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchMe, loginAccount, logoutAccount, registerAccount } from '../api/auth.js';
import { ApiError, setSessionExpiredHandler } from '../api/client.js';

const AuthContext = createContext(null);

// The cache slot that holds "who is logged in".
const ME_KEY = ['auth', 'me'];

// "Nobody is logged in" is a normal answer here, not an error, so a 401 becomes null.
async function loadMe() {
  try {
    return await fetchMe();
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return null;
    }
    throw err;
  }
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [sessionExpired, setSessionExpired] = useState(false);

  const me = useQuery({ queryKey: ME_KEY, queryFn: loadMe });

  // When the fetch wrapper gives up on refreshing the session, forget the user.
  // The first page load of a visitor who was never logged in also lands here,
  // but then there is no cached user, so nothing happens (no scary message).
  useEffect(() => {
    setSessionExpiredHandler(() => {
      if (queryClient.getQueryData(ME_KEY)) {
        queryClient.setQueryData(ME_KEY, null);
        setSessionExpired(true);
      }
    });
    return () => setSessionExpiredHandler(() => {});
  }, [queryClient]);

  // After a successful login or sign-up, put the answer straight into the cache.
  const login = useCallback(
    async (credentials) => {
      const data = await loginAccount(credentials);
      setSessionExpired(false);
      queryClient.setQueryData(ME_KEY, data);
    },
    [queryClient]
  );

  const register = useCallback(
    async (details) => {
      const data = await registerAccount(details);
      setSessionExpired(false);
      queryClient.setQueryData(ME_KEY, data);
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
    } catch {
      // Even if the server could not be told, this browser forgets the session.
    }
    queryClient.setQueryData(ME_KEY, null);
    // Drop everything cached for the previous person (matters on a shared computer).
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' });
  }, [queryClient]);
  // Onboarding saves tell us the new bookmark, so the guards stay up to date.
  const setProgress = useCallback(
    ({ onboardingStep, profileComplete }) => {
      queryClient.setQueryData(ME_KEY, (old) => old && { ...old, onboardingStep, profileComplete });
    },
    [queryClient]
  );

  // Only a real "no answer ever arrived" counts as a load failure (see the notes above).
  const loadError = me.isError && me.data === undefined ? me.error : null;
  const { refetch } = me;

  const value = useMemo(
    () => ({
      isLoading: me.isPending,
      loadError,
      retry: refetch,
      user: me.data?.user ?? null,
      onboardingStep: me.data?.onboardingStep ?? null,
      profileComplete: me.data?.profileComplete ?? false,
      sessionExpired,
      login,
      register,
      logout,
      setProgress,
    }),
    [
      me.isPending,
      loadError,
      refetch,
      me.data,
      sessionExpired,
      login,
      register,
      logout,
      setProgress,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return value;
}
