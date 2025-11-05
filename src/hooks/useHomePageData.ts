import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { CognitoCredentialsHandler } from '../api/auth/cognitoAuth';
import { getChallengesList } from '../api/challenges/endpoints';
import { getUserBalance } from '../api/shop';
import { useShopItems } from '../api/shop/useShopItems';
import { ChallengeContentType } from '../components/challenges/types';
import { fetchChallengeDetails } from '../components/challenges/useChallengeDetails';
import { useAuth } from '../contexts/AuthContext';

interface Challenge {
  id: string;
  name: string;
  points: number;
  contentType: ChallengeContentType;
  error?: boolean;
}

export interface HomePageData {
  userPoints: {
    points: number;
    isLoading: boolean;
    error: string | null;
  };
  shopItems: {
    items: ReturnType<typeof useShopItems>['items'];
    isLoading: boolean;
    error: string | null;
  };
  challenges: {
    items: Challenge[];
    isLoading: boolean;
    error: string | null;
  };
  refreshUserPoints: () => Promise<void>;
}

export function useHomePageData(): HomePageData {
  // User Points State
  const [points, setPoints] = useState<number>(0);
  const [pointsLoading, setPointsLoading] = useState(true);
  const [pointsError, setPointsError] = useState<string | null>(null);

  // Shop Items State (using existing hook)
  const {
    items: shopItems,
    isLoading: shopLoading,
    error: shopError,
    refreshShopItems,
  } = useShopItems();

  // Challenges State
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [challengesLoading, setChallengesLoading] = useState(true);
  const [challengesError, setChallengesError] = useState<string | null>(null);
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // Fetch User Points
  useEffect(() => {
    async function fetchUserPoints() {
      try {
        const response = await getUserBalance();
        const points = parseInt(response.stars, 10);
        setPoints(points);
        setPointsLoading(false);
      } catch (err) {
        setPointsError(
          err instanceof Error ? err.message : 'Failed to fetch user points',
        );
        setPointsLoading(false);
      }
    }

    if (isAuthenticated) {
      fetchUserPoints();
    }
  }, [isAuthenticated, location.pathname]); // Refetch when navigating to homepage

  // Fetch Challenges
  useEffect(() => {
    const loadChallenges = async () => {
      if (!isAuthenticated) {
        setChallengesLoading(false);
        return;
      }

      try {
        setChallengesLoading(true);
        setChallengesError(null);

        // Identity diagnostics before first list request after (re)load
        try {
          const storedIdentityId = localStorage.getItem('cognito_identity_id');
          const storedOAuthToken = localStorage.getItem('api_oauth_token');
          let currentIdentityId: string | undefined;
          try {
            const creds =
              await CognitoCredentialsHandler.getInstance().getCredentials();
            currentIdentityId = creds.identityId;
          } catch (e) {
            void e;
          }
          console.log('🪪 [IDENTITY CHECK]', {
            userId: user?.id,
            storedIdentityId,
            currentIdentityId,
            hasOAuthToken: !!storedOAuthToken,
          });
        } catch (e) {
          void e;
        }

        const response = await getChallengesList();
        // Diagnostics: log first load of scs/coins to verify filtering inputs
        try {
          console.log('📥 [LIST LOAD]', {
            cids: response.cids,
            scs: response.scs,
            coins: response.coins,
          });
        } catch (e) {
          void e;
        }
        if (!response) {
          throw new Error('Failed to load challenges: No response');
        }

        if (response.ecode) {
          throw new Error(
            `Failed to load challenges: Error code ${response.ecode}`,
          );
        }

        if (!response.cids) {
          setChallenges([]);
          setChallengesLoading(false);
          return;
        }

        const challengeIds = response.cids.split(',').filter(Boolean);
        const statusCodes = response.scs ? response.scs.split(',') : [];

        // Filter out completed challenges based on status codes
        // -1 or 0 = not played (show these)
        // 1 = played, 2 = skipped, 5 = playing, 8 = multiplayed (hide these)
        const availableChallengeIds = challengeIds.filter((id, index) => {
          const statusCode = statusCodes[index]
            ? parseInt(statusCodes[index], 10)
            : -1;
          const isAvailable = statusCode === -1 || statusCode === 0;

          return isAvailable;
        });

        // Fetch challenge details with proper error handling
        const challengePromises = availableChallengeIds.map(async (id) => {
          try {
            const details = await fetchChallengeDetails(id);
            // Get the first game type from cgames (comma-separated list)
            const gameTypes = details.cgames?.split(',').map(Number) || [];
            const contentType = gameTypes[0] as ChallengeContentType;

            const challenge = {
              id,
              name: details.name || 'Unnamed Challenge',
              points: Number(details.mpoints) || 0,
              contentType,
            } satisfies Challenge;

            return challenge;
          } catch (err) {
            console.error(`Failed to load details for challenge ${id}:`, err);
            return {
              id,
              name: 'Challenge Unavailable',
              points: 0,
              contentType: ChallengeContentType.QUIZ,
              error: true,
            } satisfies Challenge;
          }
        });

        const processedChallenges = await Promise.all(challengePromises);
        const validChallenges = processedChallenges.filter(
          (challenge) => !('error' in challenge && challenge.error),
        );

        if (validChallenges.length === 0) {
          setChallenges([]);
        } else {
          setChallenges(validChallenges);
        }
        setChallengesLoading(false);
      } catch (err) {
        console.error('❌ [CHALLENGES FLOW] Failed to load challenges:', err);
        setChallengesError(
          err instanceof Error ? err.message : 'Failed to load challenges',
        );
      } finally {
        setChallengesLoading(false);
      }
    };

    loadChallenges();
  }, [isAuthenticated, location.pathname]); // Refetch when navigating to homepage

  return {
    userPoints: {
      points,
      isLoading: pointsLoading,
      error: pointsError,
    },
    shopItems: {
      items: shopItems,
      isLoading: shopLoading,
      error: shopError,
    },
    challenges: {
      items: challenges,
      isLoading: challengesLoading,
      error: challengesError,
    },
    refreshUserPoints: async () => {
      try {
        const response = await getUserBalance();
        const points = parseInt(response.stars, 10);
        setPoints(points);

        // Also refresh shop items to filter out purchased items
        await refreshShopItems();
      } catch (err) {
        console.error('Failed to refresh data after purchase:', err);
      }
    },
  };
}
