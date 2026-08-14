import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Loads data from the API with loading/error state and a manual `reload`.
 * A 401 means the server rejected our cookie, so the session is dropped and the
 * route guard sends the visitor back to sign-in.
 *
 * `loader` must be stable (wrap it in useCallback).
 */
export const useAsyncData = (loader) => {
  const { clearSession } = useAuth();
  const [state, setState] = useState({ loading: true, error: '', data: null });

  const load = useCallback(
    async (signal) => {
      setState((previous) => ({ ...previous, loading: true, error: '' }));

      try {
        const data = await loader();
        if (!signal?.aborted) setState({ loading: false, error: '', data });
      } catch (error) {
        if (signal?.aborted) return;
        if (error.status === 401) {
          clearSession();
          return;
        }
        setState({ loading: false, error: error.message, data: null });
      }
    },
    [loader, clearSession]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { ...state, reload: () => load() };
};
