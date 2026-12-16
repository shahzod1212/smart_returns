import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client.js';

export default function useLoad(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null, status: null });

  const run = useCallback(() => {
    setState((current) => ({ ...current, loading: true, error: null, status: null }));
    return loader()
      .then((data) => setState({ data, loading: false, error: null, status: null }))
      .catch((error) =>
        setState({ data: null, loading: false, error: getErrorMessage(error), status: error.response?.status || null }),
      );
  }, deps);

  useEffect(() => {
    run();
  }, [run]);

  return { ...state, reload: run };
}
