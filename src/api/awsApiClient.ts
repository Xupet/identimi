/**
 * AWS Authenticated API Client
 * TypeScript implementation based on the Java ApiClientHandler
 */

import { Sha256 } from '@aws-crypto/sha256-js';
import { HttpRequest } from '@aws-sdk/protocol-http';
import { SignatureV4 } from '@aws-sdk/signature-v4';

import { CognitoCredentialsHandler } from './auth/cognitoAuth';

// Configuration from the Java example
const COGNITO_CONFIG = {
  identityPoolId: import.meta.env.VITE_AWS_COGNITO_IDENTITY_POOL_ID,
  region: import.meta.env.VITE_AWS_REGION,
  // Use proxy in development, direct URLs in production
  baseAuthApiUrl: import.meta.env.DEV
    ? '/api/auth'
    : import.meta.env.VITE_API_BASE_URL_AUTH ||
      'https://api.rewbase.identimi.com/auth',
  baseUserApiUrl: import.meta.env.DEV
    ? '/api/user'
    : import.meta.env.VITE_API_BASE_URL_USER ||
      'https://api.rewbase.identimi.com/user',
  appId: import.meta.env.VITE_APP_ID,
  apiVersion: import.meta.env.VITE_API_VERSION,
  userRegion: import.meta.env.VITE_USER_REGION,
};

export interface ApiRequestSettings {
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: string;
  contentType?: string;
  useAuth?: boolean;
  useUser?: boolean; // true for user API, false for auth API
}

// Common request body parameters
interface CommonRequestParams {
  q_reg: string;
  appid: string;
  ver: string;
}

export class AwsApiClient {
  private static instance: AwsApiClient;
  private credentialsHandler: CognitoCredentialsHandler;
  private signer: SignatureV4;

  private constructor() {
    this.credentialsHandler = CognitoCredentialsHandler.getInstance();
    this.signer = new SignatureV4({
      service: 'execute-api',
      region: COGNITO_CONFIG.region,
      credentials: async () => {
        const creds = await this.credentialsHandler.getCredentials();
        return {
          accessKeyId: creds.accessKeyId,
          secretAccessKey: creds.secretAccessKey,
          sessionToken: creds.sessionToken,
        };
      },
      sha256: Sha256,
      applyChecksum: false, // Don't add x-amz-content-sha256 header
      uriEscapePath: true, // Properly encode URI path components
    });
  }

  public static getInstance(): AwsApiClient {
    if (!AwsApiClient.instance) {
      AwsApiClient.instance = new AwsApiClient();
    }
    return AwsApiClient.instance;
  }

  /**
   * Get common request parameters that are included in all API calls
   */
  private getCommonParams(): CommonRequestParams {
    return {
      q_reg: COGNITO_CONFIG.userRegion,
      appid: COGNITO_CONFIG.appId,
      ver: COGNITO_CONFIG.apiVersion,
    };
  }

  /**
   * Make an authenticated API request
   */
  async makeRequest(
    settings: ApiRequestSettings,
  ): Promise<Record<string, unknown>> {
    try {
      // Get AWS credentials first (always needed)
      await this.credentialsHandler.getCredentials();

      // Always use direct API URLs (no proxy)
      const baseUrl = settings.useUser
        ? import.meta.env.VITE_API_BASE_URL_USER ||
          'https://api.rewbase.identimi.com/user'
        : import.meta.env.VITE_API_BASE_URL_AUTH ||
          'https://api.rewbase.identimi.com/auth';

      // Fix URL construction - remove leading slash from endpoint to preserve base path
      const endpointWithoutSlash = settings.endpoint.startsWith('/')
        ? settings.endpoint.slice(1)
        : settings.endpoint;
      const signingUrl = new URL(endpointWithoutSlash, baseUrl + '/');

      // Always use direct API URL (both dev and prod)
      const finalUrl = signingUrl.toString();

      // Create request with minimal headers for signing
      const request = new HttpRequest({
        method: settings.method,
        protocol: signingUrl.protocol,
        hostname: signingUrl.hostname,
        port: signingUrl.port ? parseInt(signingUrl.port) : undefined,
        path: signingUrl.pathname + signingUrl.search,
        headers: {
          'Content-Type': settings.contentType || 'application/json',
          Host: signingUrl.hostname,
        },
        body: settings.body,
      });

      // Sign the request with AWS Signature V4 (always for production URL)
      const signedRequest = await this.signer.sign(request);

      // Get all headers from the signed request
      const signedHeaders = signedRequest.headers;

      // Create headers object with required AWS auth headers
      // Note: AWS SDK returns lowercase header names
      const allowedHeaders: Record<string, string> = {
        'Content-Type': settings.contentType || 'application/json',
        Authorization: signedHeaders['authorization'] || '',
        'X-Amz-Date': signedHeaders['x-amz-date'] || '',
        'X-Amz-Security-Token': signedHeaders['x-amz-security-token'] || '',
      };

      // Remove any undefined headers
      Object.keys(allowedHeaders).forEach((key) => {
        if (!allowedHeaders[key]) {
          delete allowedHeaders[key];
        }
      });

      // Convert to fetch options
      const fetchOptions: RequestInit = {
        method: signedRequest.method,
        headers: allowedHeaders,
        body: signedRequest.body,
      };

      // Always use direct API URL (both dev and prod) for AWS-signed requests
      const fetchUrl = finalUrl;

      // Make the signed request (backend must have CORS configured)
      const response = await fetch(fetchUrl, fetchOptions);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(
          `API request failed: ${response.status} - ${errorText}`,
        );
      }

      // Get cookies from response headers
      // Use getSetCookie() for proper parsing if available, fallback to get()
      let cookieStrings: string[] = [];

      if (
        'getSetCookie' in response.headers &&
        typeof response.headers.getSetCookie === 'function'
      ) {
        // Modern browsers support getSetCookie() which returns an array
        cookieStrings = response.headers.getSetCookie();
      } else {
        // Fallback for older browsers - use getAll to capture multiple set-cookie headers
        const allCookieHeaders = response.headers.getAll('set-cookie');
        if (allCookieHeaders && allCookieHeaders.length > 0) {
          cookieStrings = allCookieHeaders;
        }
      }

      if (cookieStrings.length > 0) {
        if (import.meta.env.DEV) {
          console.log(
            `Got ${cookieStrings.length} cookie(s) from response:`,
            '[REDACTED]',
          );
        }
        // Set each cookie
        cookieStrings.forEach((cookie) => {
          document.cookie = cookie.trim();
        });
      }

      // Parse JSON response
      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error('AWS API request failed:', error);
      throw error;
    }
  }

  /**
   * Make an authenticated POST request with common parameters automatically included
   */
  async post<T = Record<string, unknown>>(
    endpoint: string,
    data: Record<string, unknown> = {},
    useUser: boolean = true,
  ): Promise<T> {
    const requestBody = JSON.stringify({
      ...this.getCommonParams(),
      ...data,
    });

    const response = await this.makeRequest({
      endpoint,
      method: 'POST',
      body: requestBody,
      contentType: 'application/json',
      useAuth: true,
      useUser,
    });

    return response as T;
  }

  /**
   * Make an unauthenticated POST request (for login/register endpoints)
   * These endpoints don't require AWS signature authentication
   */
  async postUnauthenticated<T = Record<string, unknown>>(
    endpoint: string,
    data: Record<string, unknown> = {},
    useUser: boolean = false,
  ): Promise<T> {
    const requestBody = JSON.stringify({
      ...this.getCommonParams(),
      ...data,
    });

    // Always use direct API URL (both dev and prod)
    const baseUrl = useUser
      ? import.meta.env.VITE_API_BASE_URL_USER ||
        'https://api.rewbase.identimi.com/user'
      : import.meta.env.VITE_API_BASE_URL_AUTH ||
        'https://api.rewbase.identimi.com/auth';

    const finalUrl = `${baseUrl}${endpoint}`;

    // Make the request without AWS signature
    const response = await fetch(finalUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: requestBody,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', response.status, errorText);
      throw new Error(`API request failed: ${response.status} - ${errorText}`);
    }

    // Parse JSON response
    const responseData = await response.json();
    return responseData as T;
  }

  /**
   * Make an authenticated GET request with common parameters as query params
   */
  async get<T = Record<string, unknown>>(
    endpoint: string,
    params: Record<string, unknown> = {},
    useUser: boolean = true,
  ): Promise<T> {
    const allParams = { ...this.getCommonParams(), ...params };
    const queryString = new URLSearchParams(
      Object.entries(allParams).map(([key, value]) => [key, String(value)]),
    ).toString();

    const endpointWithQuery = `${endpoint}${
      queryString ? '?' + queryString : ''
    }`;

    const response = await this.makeRequest({
      endpoint: endpointWithQuery,
      method: 'GET',
      useAuth: true,
      useUser,
    });

    return response as T;
  }

  /**
   * Clear cached credentials
   */
  clearCredentials(): void {
    this.credentialsHandler.clearCredentials();
  }
}

/**
 * Default API client instance
 */
export const awsApi = AwsApiClient.getInstance();
