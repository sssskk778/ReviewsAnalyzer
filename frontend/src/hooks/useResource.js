import { useCallback, useEffect, useState } from 'react';

const initialState = { data: undefined, error: null, pending: true };

export function useResource(load, { pollWhen, interval = 3500 } = {}) {
  const [state, setState] = useState(initialState);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision(value => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    let lastData;

    async function run() {
      try {
        lastData = await load(controller.signal);
        if (!controller.signal.aborted) {
          setState({ load, revision, data: lastData, error: null, pending: false });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setState({ load, revision, data: lastData, error, pending: false });
        }
      }
      if (!controller.signal.aborted && pollWhen?.(lastData)) {
        timer = setTimeout(run, interval);
      }
    }

    void run();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [load, interval, pollWhen, revision]);

  const current = state.load === load && state.revision === revision ? state : initialState;
  return { data: current.data, error: current.error, pending: current.pending, reload };
}
