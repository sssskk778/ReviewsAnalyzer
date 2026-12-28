import { useCallback, useEffect, useState } from 'react';

const initialState = { data: undefined, error: null, pending: true };

export function useResource(load, { keepDataOnReload = false } = {}) {
  const [state, setState] = useState(initialState);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  const setData = useCallback(data => {
    setState({ load, revision, data, error: null, pending: false });
  }, [load, revision]);

  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    async function run() {
      try {
        const data = await load(controller.signal);
        if (!controller.signal.aborted) {
          setState({ load, revision, data, error: null, pending: false });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setState(previous => ({
            load, revision, error, pending: false,
            data: keepDataOnReload && previous.load === load ? previous.data : undefined,
          }));
        }
      }
    }

    void run();
    return () => controller.abort();
  }, [load, revision, keepDataOnReload]);

  const current = state.load === load && state.revision === revision ? state : initialState;
  const retained = keepDataOnReload && state.load === load ? state.data : undefined;
  return { data: current === initialState ? retained : current.data, error: current.error, pending: current.pending, reload, setData };
}
