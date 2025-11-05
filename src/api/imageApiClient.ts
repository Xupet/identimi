/**
 * Dedicated API client for handling CloudFront image authentication
 * This client manages CloudFront cookies separately from the main API client
 */

import { listActiveProviders } from './shop/endpoints';
import type { ListActiveProvidersResponse as ListProvidersResponse } from './shop/types';

class ImageApiClient {
  private static instance: ImageApiClient;
  private cookiesSet = false;
  private cookiePromise: Promise<void> | null = null;

  private constructor() {}

  static getInstance(): ImageApiClient {
    if (!ImageApiClient.instance) {
      ImageApiClient.instance = new ImageApiClient();
    }
    return ImageApiClient.instance;
  }

  /**
   * Ensure CloudFront cookies are set by calling /shop/listproviders
   * This method is idempotent - it only makes the call once
   */
  async ensureCloudFrontCookies(): Promise<void> {
    if (this.cookiesSet) {
      return;
    }

    if (this.cookiePromise) {
      return this.cookiePromise;
    }

    this.cookiePromise = this.setCloudFrontCookies();
    return this.cookiePromise;
  }

  private async setCloudFrontCookies(): Promise<void> {
    try {
      console.log('🍪 [IMAGE AUTH] Setting CloudFront cookies...');

      // Use the existing authenticated API function instead of direct fetch
      // This avoids CORS issues and handles authentication properly
      const data: ListProvidersResponse = await listActiveProviders();

      if (data.ecode) {
        throw new Error(`API error: ${data.ecode}`);
      }

      // Manually set CloudFront cookies with correct domain scope
      if (data.cookies && data.cookies.length > 0) {
        console.log('🍪 [IMAGE AUTH] Setting CloudFront cookies manually...');

        data.cookies.forEach((cookie) => {
          try {
            // Try multiple cookie setting strategies for better compatibility
            const cookieStrategies = [
              // Strategy 1: For production - set for .rewbase.identimi.com domain
              `${cookie.name}=${cookie.data}; domain=.rewbase.identimi.com; path=/; secure; samesite=none`,
              // Strategy 2: For localhost testing - without domain restriction
              `${cookie.name}=${cookie.data}; path=/; secure; samesite=none`,
              // Strategy 3: For localhost testing - without secure flag
              `${cookie.name}=${cookie.data}; path=/; samesite=none`,
              // Strategy 4: Basic cookie without restrictions
              `${cookie.name}=${cookie.data}; path=/`,
            ];

            cookieStrategies.forEach((cookieString, index) => {
              try {
                document.cookie = cookieString;
                console.log(
                  `🍪 [IMAGE AUTH] Set cookie strategy ${index + 1}: ${cookie.name}`,
                );
              } catch (strategyError) {
                console.warn(
                  `⚠️ [IMAGE AUTH] Strategy ${index + 1} failed for ${cookie.name}:`,
                  strategyError,
                );
              }
            });

            console.log(
              `🍪 [IMAGE AUTH] Completed cookie setting for: ${cookie.name}`,
            );
          } catch (cookieError) {
            console.warn(
              `⚠️ [IMAGE AUTH] Failed to set cookie ${cookie.name}:`,
              cookieError,
            );
          }
        });
      }

      console.log('✅ [IMAGE AUTH] CloudFront cookies set successfully');
      this.cookiesSet = true;
    } catch (error) {
      console.error('❌ [IMAGE AUTH] Failed to set CloudFront cookies:', error);
      this.cookiesSet = false;
      this.cookiePromise = null;
      throw error;
    }
  }

  /**
   * Check if CloudFront cookies are available
   */
  hasCloudFrontCookies(): boolean {
    return this.cookiesSet;
  }

  /**
   * Check if CloudFront cookies are actually present in the browser
   */
  checkCloudFrontCookiesInBrowser(): boolean {
    const cookies = document.cookie.split(';');
    const cloudFrontCookies = cookies.filter(
      (cookie) =>
        cookie.trim().includes('CloudFront') ||
        cookie.trim().includes('cloudfront') ||
        cookie.trim().includes('AWSALB') ||
        cookie.trim().includes('awsalb'),
    );

    console.log('🍪 [IMAGE AUTH] Browser cookies check:', {
      allCookies: document.cookie,
      cloudFrontCookies: cloudFrontCookies.map((c) => c.trim()),
      hasCloudFrontCookies: cloudFrontCookies.length > 0,
      cookieCount: cloudFrontCookies.length,
    });

    // Also log all cookies for debugging
    console.log(
      '🍪 [IMAGE AUTH] All browser cookies:',
      cookies.map((c) => c.trim()),
    );

    return cloudFrontCookies.length > 0;
  }

  /**
   * Reset the cookie state (useful for testing or logout)
   */
  reset(): void {
    this.cookiesSet = false;
    this.cookiePromise = null;
  }

  /**
   * Force refresh cookies (useful for debugging)
   */
  async forceRefreshCookies(): Promise<void> {
    console.log('🔄 [IMAGE AUTH] Force refreshing CloudFront cookies...');
    this.reset();
    await this.ensureCloudFrontCookies();
  }
}

export const imageApiClient = ImageApiClient.getInstance();

// Global debug function for testing (only in development)
if (import.meta.env.DEV) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as any).debugImageAuth = {
    refreshCookies: () => imageApiClient.forceRefreshCookies(),
    checkCookies: () => imageApiClient.checkCloudFrontCookiesInBrowser(),
    resetCookies: () => imageApiClient.reset(),
    ensureAuth: () => imageApiClient.ensureCloudFrontCookies(),
  };
}
