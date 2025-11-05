// Common types for shop API requests and responses

// Request parameters for /providers/ginfo endpoint
export interface GetProviderGroupInfoRequest {
  pids: string; // Comma separated values for provider-ids (e.g. "123,456,789")
}

// Provider social media link
export interface ProviderSocialLink {
  type: string; // Type of social media platform
  url: string; // URL to the social media profile
}

// Provider information
export interface ProviderInfo {
  id: string; // Provider id
  name: string; // Provider name
  webUrl?: string; // Web page url
  info?: string; // Provider description
  shopUrl?: string; // Web page url for shop
  social?: ProviderSocialLink[]; // Array of social media links
}

// Response from /providers/ginfo endpoint
export interface GetProviderGroupInfoResponse {
  providers: ProviderInfo[]; // Array of provider information
}

// Cookie information for CloudFront content
export interface ProviderCookie {
  data: string; // Base64 encoded cookie data
  name: string; // Name of the cookie
}

// Request parameters for /shop/listproviders endpoint
export type ListActiveProvidersRequest = Record<string, never>; // Empty since all common parameters (q_reg, appid, ver) are handled by awsApiClient

// Response from /shop/listproviders endpoint
export interface ListActiveProvidersResponse {
  ecode?: string; // Error code
  ids: string; // Csv list of available provider ids
  cookies: ProviderCookie[]; // Array of cookies for CloudFront content access
}

// Shop item status information
export interface ShopItemStatus {
  id: string; // Shop item id
  rsum: number; // Sum of review score for shop item
  rc: number; // Total number of reviews for shop item
  sold: string; // Number of items sold
  left: string; // Number of items left
  coupon: boolean; // True if the shop item is a coupon
  aepoch?: number; // Epoch time when the shop item was activated (optional)
}

// Request parameters for /shop/liststatus endpoint
export interface ListShopItemStatusRequest {
  provid: string; // Provider id
  exstid?: string; // Exclusive start product id for pagination (optional)
}

// Response from /shop/liststatus endpoint
export interface ListShopItemStatusResponse {
  ecode?: string; // Error code. 1/2: Internal server error
  items: ShopItemStatus[]; // Array of shop item status information (max 50 items)
  hasmore: string; // "true" if there are more items to be fetched
}

// Request parameters for /shop/deletecoupon endpoint
export interface DeleteCouponRequest {
  fitid: string; // Full item id for the item to delete (providerId:itemId)
}

// Response from /shop/deletecoupon endpoint
export interface DeleteCouponResponse {
  ecode?: string; // Error-code if request failed
  scode?: string; // Success-code (0 or 1) if request was successful
}

// Detailed shop item information
export interface ShopItemDetails {
  id: string; // Shop item id
  rsum: number; // Sum of review score for shop item
  rc: number; // Total number of reviews for shop item
  sold: string; // Number of items sold
  left: string; // Number of items left
  coupon: boolean; // True if the shop item is a coupon
  pid: string; // Provider id
  cid: string; // Creator id
  cost: string; // Cost of the shop item
  name: string; // Name of the shop item
  url: string; // Cloudfront url for the main image
  text: string; // Description of the shop item
  cat: string; // Category of the shop item
  s3csv: string; // Csv of cloudfront urls for detail images
  aepoch?: number; // Epoch time when the shop item was activated
  aclimit?: number; // Optional. Per account limit of shop item
  iinfo?: string; // Optional. Important information about the item
  validto?: string; // Optional. Valid to date of the item in format mm/dd/yyyy
  cweb?: string; // Optional. Custom web shop parameters for the item
}

// Request parameters for /shop/getproddetails endpoint
export interface GetProductDetailsRequest {
  fprids: string; // Comma separated values of full product-ids (providerId:productId)
  inactive?: string; // If "1", details will be fetched from inactive entries
}

// Response from /shop/getproddetails endpoint
export interface GetProductDetailsResponse {
  ecode?: string; // Error code. 2: Internal server error
  items: ShopItemDetails[]; // Array of detailed product information (max 50 items)
}

// Product review information
export interface ProductReview {
  prodid: string; // Full product id (providerId:productId)
  created: string; // Created timestamp (epoch)
  score: number; // Review score (0 to 5)
  idx: number; // Index of the review (same as index in list unless paginated)
  uid?: string; // User id (not included if review was written by request user)
  title?: string; // Optional review title
  text?: string; // Optional review text
}

// Request parameters for /shop/getprodreviews endpoint
export interface GetProductReviewsRequest {
  fprid: string; // The full product id (providerId:productId)
  seqst?: string; // Optional start-index for pagination
}

// Response from /shop/getprodreviews endpoint
export interface GetProductReviewsResponse {
  ecode?: string; // Error code. 2: Internal server error
  items: ProductReview[]; // Array of product reviews (max 5 items)
}

// Custom code information for purchased items
export interface CustomCode {
  type: string; // Type of custom code: 'qr' (QR Code), 'bc' (Bar code), 'tx' (Text code)
  code: string; // Custom code to use for item redemption
  bctype?: string; // Barcode type: 'ean13', 'ean8', 'upc_a', 'upc_e', 'c39', 'c128', 'itf', 'pdf417'
}

// Gift information for purchased items
export interface GiftInfo {
  epoch: number; // Epoch time when the item was gifted
  type: string; // Origin type: 'fbid' (Facebook), 'googleid' (Google), 'cogid' (app)
  from: string; // User id of the gifter
  msg?: string; // Optional message from the gifter
}

// Purchased item information
export interface PurchasedItem {
  new: boolean; // True if the item is new (not fetched before by client)
  iid: string; // Full item id (providerId:itemId)
  purepoch: number; // Epoch time when the item was purchased
  prid: string; // Product id (excluding provider id)
  cc?: CustomCode; // Custom code information if available
  validto?: string; // Valid to date in format mm/dd/yyyy
  gift?: GiftInfo; // Gift information if item was gifted
}

// Response from /shop/listuseritems endpoint
export interface ListUserItemsResponse {
  ecode?: string; // Error-code. Values: 1/2/10: internal server error
  qerror?: string; // If "true", there was an error in the request
  items: PurchasedItem[]; // Array of purchased items (excluding redeemed/deleted)
}

// Request parameters for /shop/makereview endpoint
export interface MakeReviewRequest {
  fprid: string; // Full product id (providerId:productId)
  score: string; // Review score (1-5)
  text?: string; // Optional review text
  title?: string; // Optional review title
}

// Response from /shop/makereview endpoint
export interface MakeReviewResponse {
  ecode?: string; // Error-code if request failed
  scode?: string; // Success-code (0 or 1) if request was successful
}

// Barcode types for custom codes
export type BarcodeType =
  | 'ean13'
  | 'ean8'
  | 'upc_a'
  | 'upc_e'
  | 'c39'
  | 'c128'
  | 'itf'
  | 'pdf417';

// Custom code types for purchased items
export type CustomCodeType = 'qr' | 'bc' | 'tx';

// Request parameters for /shop/purchase endpoint
export interface PurchaseRequest {
  clpr: string; // Client-price in coins (required for version 8+)
  shid: string; // Full product id (providerId:productId)
}

// Response from /shop/purchase endpoint
export interface PurchaseResponse {
  bct?: BarcodeType; // Barcode type if custom-code type is 'bc'
  cc?: string; // Custom code value to use
  cct?: CustomCodeType; // Custom code type if a custom code should be used
  ecode?: string; // Error codes:
  // 1/2/3/4/12: internal server error
  // 5: insufficient funds
  // 13: item is sold out
  // 14: item no longer available
  // 15: client price mismatch
  // 16: provider reserved pot too small
  // 17: user purchase limit reached
  itemid?: string; // Unique item id for the purchased item
  scost: string; // Cost in coins (same as clpr if version 8+)
  txid?: string; // Transaction id if purchase was successful
  type?: 'insufficientfunds'; // Set if user cannot afford item
}

// Request parameters for /shop/updatestars endpoint
export interface GetUserBalanceRequest {
  subid?: string; // Optional sub app-id
}

// Response from /shop/updatestars endpoint
export interface GetUserBalanceResponse {
  ecode?: string; // Error code. 1: internal server error
  stars: string; // Number of coins user has on specified app/sub-app
  fids?: string; // Deprecated - no longer used
  uids?: string; // Deprecated - no longer used
}
