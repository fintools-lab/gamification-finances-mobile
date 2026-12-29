import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

/** Pull-to-refresh that refetches every active query on the screen. */
export const useRefreshAll = () => {
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await qc.refetchQueries({ type: 'active' });
    } finally {
      setRefreshing(false);
    }
  }, [qc]);
  return { refreshing, refresh };
};
