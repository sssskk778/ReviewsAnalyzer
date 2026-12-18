import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { connectDashboardEvents } from '../api/dashboardEvents.js';

const dashboardEvents = createContext(null);

export function DashboardEvents({ children }) {
  const listeners = useRef(new Set());
  const subscribe = useCallback(listener => {
    listeners.current.add(listener);
    return () => listeners.current.delete(listener);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void connectDashboardEvents(controller.signal, event => {
      for (const listener of listeners.current) listener(event);
    });
    return () => controller.abort();
  }, []);

  return <dashboardEvents.Provider value={subscribe}>{children}</dashboardEvents.Provider>;
}

export function useDashboardReload(type, reload, { analysisId, projectId, enabled = true } = {}) {
  const subscribe = useContext(dashboardEvents);
  useEffect(() => {
    if (!enabled) return;
    return subscribe(event => {
      if (event.type === 'connected' || (event.type === type
          && (!analysisId || event.data?.analysisId === analysisId)
          && (!projectId || event.data?.projectId === projectId))) reload();
    });
  }, [subscribe, type, reload, analysisId, projectId, enabled]);
}
