/**
 * AWS-based Authentication API
 * Handles authentication with AWS Cognito integration
 */

import { awsApi } from '../awsApiClient';

export interface AuthTokenResponse {
  oauth: string; // OAuth token (ID token)
  cogid: string; // Cognito identity ID
  scode?: string; // Success code
  ecode?: string; // Error code
}

export interface PubRegRequest {
  q_reg: string;
  appid: string;
  ver: string;
  aprovid: string;
  atoken: string;
  upgrade: string;
}

export interface PubRegResponse {
  ecode?: string; // Error-code (1: internal server error, 2: Facebook-graph error, 3: Facebook missing email or id, 4: Facebook missing permissions, 7: account registration is disabled, 9: user is already registered)
  scode?: string; // Success-code (0 or 1 if successful)
  cid?: string; // New Aws-cognito id to use
  cred2?: string; // OpenAuth credentials token to use
}

export class AwsAuthApi {
  /**
   * Register NEW user with public provider (Google, Microsoft, etc.)
   * NOTE: This is ONLY for new account registration, not login.
   * Login happens via the OAuth provider directly.
   * If you get error 9 ("user already registered"), the email is already in use.
   */
  static async registerWithPublicProvider(
    idToken: string,
    providerId: string = '2', // 2 = Google, 3 = Microsoft
  ): Promise<PubRegResponse> {
    try {
      // Register new account with OAuth provider
      // Note: upgrade parameter required but only actively used for Facebook
      const registrationData: PubRegRequest = {
        q_reg: import.meta.env.VITE_USER_REGION || 'ww',
        appid: import.meta.env.VITE_APP_ID || '',
        ver: import.meta.env.VITE_API_VERSION || '20',
        aprovid: providerId,
        atoken: idToken,
        upgrade: '1', // Required parameter (used for Facebook account upgrades)
      };

      // This endpoint requires AWS signature. We bypass the Vite proxy and go direct
      // to production URL because the proxy interferes with AWS signature headers.
      // Backend must whitelist localhost:3000 in CORS settings.
      const response = await awsApi.post<PubRegResponse>(
        '/qngid/pubreg',
        registrationData as unknown as Record<string, unknown>,
        false, // useUser = false (use auth API)
      );

      // Check for API error codes
      if (response.ecode && response.ecode !== '0') {
        // Special handling for error 9 - user already exists
        if (response.ecode === '9') {
          console.warn(
            '⚠️ User already exists but backend returned error 9 instead of login credentials',
          );
          console.warn(
            'This suggests a backend issue - existing OAuth users should get credentials, not error 9',
          );
          console.warn('Response:', response);
        }
        const errorMessage = this.getPubRegErrorMessage(response.ecode);
        throw new Error(errorMessage);
      }

      return response;
    } catch (error) {
      console.error('❌ Public provider registration failed:', error);
      throw error;
    }
  }

  /**
   * Get human-readable error message for public registration error codes
   */
  private static getPubRegErrorMessage(errorCode: string): string {
    const errorMessages: Record<string, string> = {
      '1': 'Internal server error. Please try again later.',
      '2': 'Failed to connect to authentication provider. Please try again.',
      '3': 'Your account is missing required information (email or ID). Please contact support.',
      '4': 'Missing required permissions. Please try signing in again and grant all requested permissions.',
      '7': 'Account registration is currently disabled. Please contact support.',
      '9': 'This email is already registered. If you have an email/password account, please login with that. Upgrading to OAuth is not yet supported.',
      '12': 'Token validation failed. The token may be invalid, expired, or in the wrong format. Please try signing in again.',
    };

    return (
      errorMessages[errorCode] ||
      `Authentication failed with error code: ${errorCode}`
    );
  }
}

export default AwsAuthApi;
