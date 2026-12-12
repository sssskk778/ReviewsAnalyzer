import { useNavigate } from 'react-router-dom';
import { api } from '../api/reviews.js';
import { useAction } from './useAction.js';

export function useStartAnalysis(projectId, refresh) {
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
    }, analysis => navigate(`/analyses/${analysis.id}`));
  }
  return { ...action, start };
}
