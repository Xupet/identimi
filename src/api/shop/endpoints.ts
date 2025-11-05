import { awsApi } from '../awsApiClient';
import type {
  DeleteCouponRequest,
  DeleteCouponResponse,
  GetProductDetailsRequest,
  GetProductDetailsResponse,
  GetProductReviewsRequest,
  GetProductReviewsResponse,
  GetProviderGroupInfoRequest,
  GetProviderGroupInfoResponse,
  GetUserBalanceRequest,
  GetUserBalanceResponse,
  ListActiveProvidersResponse,
  ListShopItemStatusRequest,
  ListShopItemStatusResponse,
  ListUserItemsResponse,
  MakeReviewRequest,
  MakeReviewResponse,
  PurchaseRequest,
  PurchaseResponse,
} from './types';

/**
 * Get provider group information
 * POST /providers/ginfo
 * @param providerIds Array of provider IDs to get information for
 * @returns Provider group information including name, urls, and social media links
 */
export async function getProviderGroupInfo(
  providerIds: string[],
): Promise<GetProviderGroupInfoResponse> {
  const requestData: GetProviderGroupInfoRequest = {
    pids: providerIds.join(','),
  };

  const response = await awsApi.post<GetProviderGroupInfoResponse>(
    '/providers/ginfo',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  return response;
}

/**
 * Get a list of all providers which have active products in the shop.
 * POST /shop/listproviders
 * @returns Response containing provider IDs and CloudFront cookies for content access
 */
export async function listActiveProviders(): Promise<ListActiveProvidersResponse> {
  const response = await awsApi.post<ListActiveProvidersResponse>(
    '/shop/listproviders',
    {} as Record<string, unknown>, // Empty request body since common params are handled by awsApiClient
    true, // Use user API
  );

  return response;
}

/**
 * Get current shop-item status data for all active items by provider.
 * POST /shop/liststatus
 * @param providerId Provider ID to get status for
 * @param exclusiveStartId Optional product ID for pagination
 * @returns Response containing status information for up to 50 shop items
 */
export async function listShopItemStatus(
  providerId: string,
  exclusiveStartId?: string,
): Promise<ListShopItemStatusResponse> {
  const requestData: ListShopItemStatusRequest = {
    provid: providerId,
    ...(exclusiveStartId && { exstid: exclusiveStartId }),
  };

  const response = await awsApi.post<ListShopItemStatusResponse>(
    '/shop/liststatus',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  return response;
}

/**
 * Delete a user's coupon for a purchased item.
 * POST /shop/deletecoupon
 * @param fullItemId Full item id in format providerId:itemId
 * @returns Response indicating success (scode) or failure (ecode)
 */
export async function deleteCoupon(
  fullItemId: string,
): Promise<DeleteCouponResponse> {
  const requestData: DeleteCouponRequest = {
    fitid: fullItemId,
  };

  const response = await awsApi.post<DeleteCouponResponse>(
    '/shop/deletecoupon',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  return response;
}

/**
 * Get detailed information for multiple shop products.
 * POST /shop/getproddetails
 * @param productIds Array of full product IDs (providerId:productId)
 * @param includeInactive If true, includes details from inactive entries
 * @returns Response containing detailed information for up to 50 products
 */
export async function getProductDetails(
  productIds: string[],
  includeInactive?: boolean,
): Promise<GetProductDetailsResponse> {
  const requestData: GetProductDetailsRequest = {
    fprids: productIds.join(','),
    ...(includeInactive && { inactive: '1' }),
  };

  const response = await awsApi.post<GetProductDetailsResponse>(
    '/shop/getproddetails',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  return response;
}

/**
 * Get reviews for a product.
 * POST /shop/getprodreviews
 * @param productId Full product ID (providerId:productId)
 * @param startIndex Optional start index for pagination
 * @returns Response containing up to 5 product reviews
 */
export async function getProductReviews(
  productId: string,
  startIndex?: number,
): Promise<GetProductReviewsResponse> {
  const requestData: GetProductReviewsRequest = {
    fprid: productId,
    ...(startIndex !== undefined && { seqst: startIndex.toString() }),
  };

  const response = await awsApi.post<GetProductReviewsResponse>(
    '/shop/getprodreviews',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  return response;
}

/**
 * Get a list of all purchased items for the current user.
 * POST /shop/listuseritems
 * @returns Response containing all non-redeemed and non-deleted purchased items
 */
export async function listUserItems(): Promise<ListUserItemsResponse> {
  const response = await awsApi.post<ListUserItemsResponse>(
    '/shop/listuseritems',
    {}, // No request body needed, common params handled by awsApiClient
    true, // Use user API
  );

  return response;
}

/**
 * Create a review for a purchased product.
 * POST /shop/makereview
 * @param productId Full product ID (providerId:productId)
 * @param score Review score (1-5)
 * @param text Optional review text
 * @param title Optional review title
 * @returns Response indicating success or failure
 * @throws Error if score is not between 1 and 5
 */
export async function makeReview(
  productId: string,
  score: number,
  text?: string,
  title?: string,
): Promise<MakeReviewResponse> {
  // Validate score range
  if (score < 1 || score > 5 || !Number.isInteger(score)) {
    throw new Error('Score must be an integer between 1 and 5');
  }

  const requestData: MakeReviewRequest = {
    fprid: productId,
    score: score.toString(),
    ...(text && { text }),
    ...(title && { title }),
  };

  const response = await awsApi.post<MakeReviewResponse>(
    '/shop/makereview',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  return response;
}

/**
 * Purchase a product from the shop.
 * POST /shop/purchase
 * @param productId Full product ID (providerId:productId)
 * @param clientPrice Price in coins as perceived by the client
 * @returns Response containing purchase result and any custom codes
 * @throws Error if the purchase fails with specific error code
 */
export async function purchaseProduct(
  productId: string,
  clientPrice: number,
): Promise<PurchaseResponse> {
  const requestData: PurchaseRequest = {
    shid: productId,
    clpr: clientPrice.toString(),
  };

  const response = await awsApi.post<PurchaseResponse>(
    '/shop/purchase',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  // Handle specific error cases
  if (response.ecode) {
    const errorMessages: Record<string, string> = {
      '5': 'Insufficient funds to make the purchase',
      '13': 'Item is sold out',
      '14': 'Item is no longer available',
      '15': 'Client price does not match server price',
      '16': 'Provider reserved pot is too small for sale',
      '17': 'User purchase coupon limit reached',
    };

    const errorMessage =
      errorMessages[response.ecode] || 'Internal server error';
    throw new Error(`Purchase failed: ${errorMessage}`);
  }

  return response;
}

/**
 * Get the user's current coin balance.
 * POST /shop/updatestars
 * @param subAppId Optional sub app-id to get balance for
 * @returns Response containing the user's coin balance
 * @throws Error if the request fails
 */
export async function getUserBalance(
  subAppId?: string,
): Promise<GetUserBalanceResponse> {
  const requestData: GetUserBalanceRequest = {
    ...(subAppId && { subid: subAppId }),
  };

  const response = await awsApi.post<GetUserBalanceResponse>(
    '/shop/updatestars',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API
  );

  if (response.ecode) {
    throw new Error('Failed to get user balance: Internal server error');
  }

  return response;
}
