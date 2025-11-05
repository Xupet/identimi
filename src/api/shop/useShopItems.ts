import { useEffect, useState } from 'react';

import {
  getProductDetails,
  listActiveProviders,
  listShopItemStatus,
} from '../../api/shop';
import type {
  GetProductDetailsResponse,
  ShopItemDetails,
} from '../../api/shop/types';
import { useAuth } from '../../contexts/AuthContext';
import {
  constructShopImageUrl,
  ensureImageAuth,
} from '../../utils/imageUrlUtils';

export interface ShopItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  altText: string;
  price: number;
  validTo?: string;
  limitPerUser?: number;
  totalLimit?: number;
  remainingItems?: number;
}

// Cache for shop items
let shopItemsCache: {
  items: ShopItem[];
  timestamp: number;
} | null = null;

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

export function useShopItems() {
  const [items, setItems] = useState<ShopItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const { isAuthenticated } = useAuth();

  useEffect(() => {
    async function fetchShopItems() {
      if (!isAuthenticated) {
        setIsLoading(false);
        return;
      }

      try {
        // Step 0: Ensure CloudFront cookies are set for image loading
        await ensureImageAuth();

        // Check cache first
        if (
          shopItemsCache &&
          Date.now() - shopItemsCache.timestamp < CACHE_DURATION
        ) {
          setItems(shopItemsCache.items);
          setIsLoading(false);
          return;
        }

        // 1. Get active providers and CloudFront cookies
        const providersResponse = await listActiveProviders();
        if (!providersResponse.ids) {
          throw new Error('No active providers found');
        }

        // 2. Get shop items for each provider
        const itemsPromises = providersResponse.ids
          .split(',')
          .map(async (providerId: string) => {
            const statusResponse = await listShopItemStatus(providerId);

            if (!statusResponse.items) return [];

            // 3. Get detailed product info
            const productIds = statusResponse.items.map(
              (item) => `${providerId}:${item.id}`,
            );
            const detailsResponse = await getProductDetails(productIds);

            return transformToShopItems(detailsResponse);
          });

        const allItems = await Promise.all(itemsPromises);
        const flattenedItems = allItems.flat();

        // Update cache
        shopItemsCache = {
          items: flattenedItems,
          timestamp: Date.now(),
        };

        setItems(flattenedItems);
        setIsLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to fetch shop items',
        );
        setIsLoading(false);
      }
    }

    fetchShopItems();
  }, [isAuthenticated, refreshTrigger]); // Fetch when authentication state changes or refresh is triggered

  // Function to refresh shop items (clear cache and refetch)
  const refreshShopItems = async () => {
    try {
      shopItemsCache = null; // Clear cache
      setRefreshTrigger((prev) => prev + 1); // Trigger useEffect to refetch
    } catch (err) {
      console.error('Failed to refresh shop items:', err);
    }
  };

  return { items, isLoading, error, refreshShopItems };
}

function transformToShopItems(
  detailsResponse: GetProductDetailsResponse,
): ShopItem[] {
  if (!detailsResponse.items) return [];

  const appId = import.meta.env.VITE_APP_ID;

  return detailsResponse.items.map((item: ShopItemDetails) => {
    // Try to use the main image URL first, fallback to first detail image
    let imageUrl = item.url;

    // If url is not a full URL and we have s3csv, try to get the first detail image
    if (!imageUrl.startsWith('http') && item.s3csv) {
      const detailImages = item.s3csv.split(',');
      if (detailImages.length > 0 && detailImages[0]?.trim()) {
        imageUrl = detailImages[0]?.trim();
      }
    }

    // Use the pid as s3folderBase since it appears to be the same pattern as challenges
    const s3folderBase = item.pid;

    // Use the constructShopImageUrl utility to handle URL construction
    const finalImageUrl = constructShopImageUrl(imageUrl, s3folderBase, appId);

    return {
      id: `${item.pid}:${item.id}`, // Full product ID in format providerId:productId
      title: item.name,
      description: item.text,
      imageUrl: finalImageUrl,
      altText: item.name,
      price: parseInt(item.cost, 10),
      validTo: item.validto,
      limitPerUser: item.aclimit,
      totalLimit: undefined, // Not available in the API
      remainingItems: item.left ? parseInt(item.left, 10) : undefined,
    };
  });
}
