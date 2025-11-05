import { useState, useEffect } from 'react';

import { listUserItems, getProductDetails } from '../../api/shop';

export interface PreviousReward {
  id: string; // Full item id (providerId:itemId)
  productId: string; // Product id without provider
  title: string; // Product name
  cost: number; // Cost in coins
  imageUrl: string; // Main product image URL
  purchaseDate: number; // Purchase epoch timestamp
  validTo?: string; // Expiration date if available
}

interface UsePreviousRewardsReturn {
  rewards: PreviousReward[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const usePreviousRewards = (): UsePreviousRewardsReturn => {
  const [rewards, setRewards] = useState<PreviousReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPreviousRewards = async () => {
    try {
      setLoading(true);
      setError(null);

      // First, get the user's purchased items
      const userItemsResponse = await listUserItems();

      if (userItemsResponse.ecode) {
        throw new Error(
          'Failed to fetch user items: ' + userItemsResponse.ecode,
        );
      }

      if (userItemsResponse.qerror === 'true') {
        throw new Error('Request error when fetching user items');
      }

      const purchasedItems = userItemsResponse.items || [];

      if (purchasedItems.length === 0) {
        setRewards([]);
        setLoading(false);
        return;
      }

      // Extract full product IDs for getting details
      const fullProductIds = purchasedItems.map((item) => item.iid);

      // Get detailed product information
      const productDetailsResponse = await getProductDetails(fullProductIds);

      if (productDetailsResponse.ecode) {
        throw new Error(
          'Failed to fetch product details: ' + productDetailsResponse.ecode,
        );
      }

      const productDetails = productDetailsResponse.items || [];

      // Combine purchased items with their detailed information
      const combinedRewards: PreviousReward[] = purchasedItems.map((item) => {
        const details = productDetails.find(
          (detail) => `${detail.pid}:${detail.id}` === item.iid,
        );

        return {
          id: item.iid,
          productId: item.prid,
          title: details?.name || 'Unknown Product',
          cost: parseInt(details?.cost || '0', 10),
          imageUrl: details?.url || '/images/nonprofil.png', // Fallback image
          purchaseDate: item.purepoch,
          validTo: item.validto,
        };
      });

      // Sort by purchase date (newest first)
      combinedRewards.sort((a, b) => b.purchaseDate - a.purchaseDate);

      setRewards(combinedRewards);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Error fetching previous rewards:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreviousRewards();
  }, []);

  const refetch = () => {
    fetchPreviousRewards();
  };

  return {
    rewards,
    loading,
    error,
    refetch,
  };
};
