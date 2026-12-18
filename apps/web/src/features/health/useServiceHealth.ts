import { useQuery } from '@tanstack/react-query';
import { fetchAiHealth, fetchBusinessHealth } from '../../lib/api';
import { useUiStore } from '../../stores/uiStore';

export function useServiceHealth() {
  const autoRefresh = useUiStore((state) => state.autoRefresh);
  const refetchInterval = autoRefresh ? 15_000 : false;

  return {
    business: useQuery({
      queryKey: ['health', 'business-api'],
      queryFn: fetchBusinessHealth,
      refetchInterval,
    }),
    ai: useQuery({
      queryKey: ['health', 'ai-runtime'],
      queryFn: fetchAiHealth,
      refetchInterval,
    }),
  };
}
