import { useNavigate } from 'react-router-dom';
import { api } from '../api/reviews.js';
import { analysisDestination } from '../analysisNavigation.js';
import { useAction } from './useAction.js';

export function useStartAnalysis(projectId, refresh, historySearch) {
  const navigate = useNavigate();
  const action = useAction();
  function start() {
    return action.run(async () => {
      try {
        return await api.startAnalysis(projectId);
      } catch (error) {
        refresh?.();
        throw error;
      }
    }, id => {
      const { to, state } = analysisDestination(id, historySearch);
      navigate(to, { state });
    });
  }
  return { ...action, start };
}
