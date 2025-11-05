import { useEffect, useState } from 'react';

import { getUserBalance } from '../../api/shop';

export function useUserPoints() {
  const [points, setPoints] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUserPoints() {
      try {
        const response = await getUserBalance();
        const points = parseInt(response.stars, 10);
        setPoints(points);
        setIsLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to fetch user points',
        );
        setIsLoading(false);
      }
    }

    fetchUserPoints();
  }, []);

  return { points, isLoading, error };
}
