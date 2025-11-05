/**
 * Utility functions for constructing image URLs from API responses
 */

import { imageApiClient } from '../api/imageApiClient';

/**
 * Constructs a full image URL from API response data
 * @param imuri - Image URI part from API response
 * @param s3folderBase - S3 folder base from API response
 * @param appId - Application ID from environment
 * @returns Full image URL
 */
export function constructImageUrl(
  imuri: string,
  s3folderBase: string,
  appId: string,
): string {
  if (!imuri || !s3folderBase || !appId) {
    return '/images/erbjudande.png'; // Fallback image
  }

  return `https://chimages.rewbase.identimi.com/cwimgs/${appId}/${s3folderBase}/${imuri}`;
}

/**
 * Constructs a full image URL for shop items
 * @param url - URL from shop item details (could be imuri or full URL)
 * @param s3folderBase - S3 folder base (if available)
 * @param appId - Application ID from environment
 * @returns Full image URL
 */
export function constructShopImageUrl(
  url: string,
  s3folderBase?: string,
  appId?: string,
): string {
  // If it's already a full URL, return as is
  if (url.startsWith('http')) {
    return url;
  }

  // If we have the required parameters, construct the full URL
  if (s3folderBase && appId) {
    return constructImageUrl(url, s3folderBase, appId);
  }

  // If we don't have s3folderBase but have appId, try a default folder structure
  // This is a fallback - ideally we should get s3folderBase from the API
  if (appId && url) {
    // Try to construct URL with a default folder structure
    // This might work if the folder structure is consistent
    return `https://chimages.rewbase.identimi.com/cwimgs/${appId}/shop/${url}`;
  }

  // Fallback to default image
  return '/images/erbjudande.png';
}

/**
 * Constructs a full image URL for challenge images
 * @param chimg - Challenge image path from API response
 * @param s3folderBase - S3 folder base from API response
 * @param appId - Application ID from environment
 * @returns Full image URL
 */
export function constructChallengeImageUrl(
  chimg: string,
  s3folderBase: string,
  appId: string,
): string {
  if (!chimg || !s3folderBase || !appId) {
    return '/images/quiz.png'; // Fallback image
  }

  return `https://chimages.rewbase.identimi.com/cwimgs/${appId}/${s3folderBase}/${chimg}`;
}

/**
 * Ensures CloudFront cookies are set before loading images
 * This should be called before displaying any images from chimages.rewbase.identimi.com
 */
export async function ensureImageAuth(): Promise<void> {
  try {
    await imageApiClient.ensureCloudFrontCookies();

    // Double-check that cookies are actually in the browser
    const hasCookies = imageApiClient.checkCloudFrontCookiesInBrowser();
    if (!hasCookies) {
      console.warn(
        '⚠️ [IMAGE AUTH] CloudFront cookies not found in browser after setting',
      );
    }
  } catch (error) {
    console.warn('Failed to set CloudFront cookies for images:', error);
    // Don't throw - images will show fallback if cookies aren't set
  }
}
