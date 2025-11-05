/**
 * AWS Cognito Authentication Handler
 * TypeScript implementation based on the Java CognitoCredentialsHandler
 */

import {
  CognitoIdentityClient,
  GetIdCommand,
  GetCredentialsForIdentityCommand,
} from '@aws-sdk/client-cognito-identity';

// Configuration from the Java example
const COGNITO_CONFIG = {
  identityPoolId: import.meta.env.VITE_AWS_COGNITO_IDENTITY_POOL_ID,
  region: import.meta.env.VITE_AWS_REGION,
  baseAuthApiUrl: import.meta.env.VITE_API_BASE_URL_AUTH,
  baseUserApiUrl: import.meta.env.VITE_API_BASE_URL_USER,
  appId: import.meta.env.VITE_APP_ID,
};

export interface CognitoCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string;
  identityId: string;
  expiresAt: number;
}

export class CognitoCredentialsHandler {
  private static instance: CognitoCredentialsHandler;
  private cognitoClient: CognitoIdentityClient;
  private credentials: CognitoCredentials | null = null;
  private credentialPromise: Promise<CognitoCredentials> | null = null;
  private hasLoggedInCredentials = false;

  private constructor() {
    this.cognitoClient = new CognitoIdentityClient({
      region: COGNITO_CONFIG.region,
    });
  }

  public static getInstance(): CognitoCredentialsHandler {
    if (!CognitoCredentialsHandler.instance) {
      CognitoCredentialsHandler.instance = new CognitoCredentialsHandler();
    }
    return CognitoCredentialsHandler.instance;
  }

  private isCredentialValid(): boolean {
    if (!this.credentials) return false;
    // Check if credentials expire in the next 5 minutes
    return this.credentials.expiresAt > Date.now() + 5 * 60 * 1000;
  }

  /**
   * Get AWS credentials from Cognito Identity Pool
   * Uses authenticated credentials if available, otherwise falls back to unauthenticated
   */
  async getCredentials(): Promise<CognitoCredentials> {
    // Return cached credentials if they're still valid
    if (this.isCredentialValid()) {
      return this.credentials!;
    }

    // If there's already a credential request in progress, return that promise
    if (this.credentialPromise) {
      return this.credentialPromise;
    }

    try {
      this.credentialPromise = this.fetchNewCredentials();
      const credentials = await this.credentialPromise;
      return credentials;
    } finally {
      this.credentialPromise = null;
    }
  }

  /**
   * Set authenticated credentials using OAuth token from API
   */
  async setAuthenticatedCredentials(
    oauthToken: string,
    identityId: string,
  ): Promise<void> {
    try {
      // Clear any existing credentials
      this.credentials = null;
      this.credentialPromise = null;

      // Resolve which identity ID to use:
      // 1) Prefer a valid Cognito identityId passed in (format: region:guid)
      // 2) Else try stored identity from localStorage
      // 3) Else request a new one via GetId
      const cognitoIdPattern = /.+:.+/;
      let identityToUse: string | undefined =
        identityId && cognitoIdPattern.test(identityId)
          ? identityId
          : undefined;

      if (!identityToUse) {
        const storedIdentity =
          localStorage.getItem('cognito_identity_id') || '';
        if (storedIdentity && cognitoIdPattern.test(storedIdentity)) {
          identityToUse = storedIdentity;
        }
      }

      if (!identityToUse) {
        const getIdCommand = new GetIdCommand({
          IdentityPoolId: COGNITO_CONFIG.identityPoolId,
        });
        const idResponse = await this.cognitoClient.send(getIdCommand);
        if (!idResponse.IdentityId) {
          throw new Error('Failed to get Cognito Identity ID');
        }
        identityToUse = idResponse.IdentityId;
        console.log('✅ Got Cognito identity ID:', identityToUse);
      }

      // Now get credentials using the chosen identity ID
      const getCredentialsCommand = new GetCredentialsForIdentityCommand({
        IdentityId: identityToUse,
      });

      let credentialsResponse;
      try {
        credentialsResponse = await this.cognitoClient.send(
          getCredentialsCommand,
        );
      } catch (error) {
        console.error('❌ Cognito credentials request failed:', error);
        if (error instanceof Error) {
          console.error('Error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack,
          });
        }
        throw error;
      }

      if (!credentialsResponse.Credentials) {
        throw new Error('Failed to get authenticated Cognito credentials');
      }

      const { AccessKeyId, SecretKey, SessionToken, Expiration } =
        credentialsResponse.Credentials;

      if (!AccessKeyId || !SecretKey || !SessionToken) {
        throw new Error('Incomplete Cognito credentials received');
      }

      // Store the authenticated credentials
      this.credentials = {
        accessKeyId: AccessKeyId,
        secretAccessKey: SecretKey,
        sessionToken: SessionToken,
        identityId: identityToUse, // Persist the resolved identity ID
        expiresAt: Expiration?.getTime() || Date.now() + 60 * 60 * 1000,
      };

      this.hasLoggedInCredentials = true;

      // Store tokens and identity for future use
      localStorage.setItem('api_oauth_token', oauthToken);
      localStorage.setItem('cognito_identity_id', identityToUse);

      console.log('✅ Successfully set authenticated credentials');
    } catch (error) {
      console.error('❌ Failed to set authenticated credentials:', error);
      this.clearCredentials();
      throw error;
    }
  }

  /**
   * Check if user has valid authenticated credentials
   */
  async hasAuthenticatedCredentials(): Promise<boolean> {
    try {
      // Check if we have the required tokens
      const oauthToken = localStorage.getItem('api_oauth_token');
      const identityId = localStorage.getItem('cognito_identity_id');
      if (!oauthToken || !identityId) {
        console.log('❌ Missing required tokens');
        return false;
      }

      // If credentials are expired or missing, try to refresh them
      if (!this.isCredentialValid()) {
        console.log('🔄 Refreshing expired credentials...');
        try {
          await this.setAuthenticatedCredentials(oauthToken, identityId);
        } catch (refreshError) {
          console.error('❌ Failed to refresh credentials:', refreshError);
          return false;
        }
      }

      // Double check we have valid credentials now
      if (!this.isCredentialValid()) {
        console.warn(
          '❌ Credentials are still expired or missing after refresh',
        );
        return false;
      }

      // Get and validate the credentials
      const credentials = await this.getCredentials();
      const isValid = !!(
        credentials &&
        credentials.accessKeyId &&
        credentials.secretAccessKey &&
        credentials.sessionToken &&
        credentials.identityId &&
        credentials.expiresAt > Date.now()
      );

      return isValid;
    } catch (error) {
      console.error('❌ Failed to validate credentials:', error);
      return false;
    }
  }

  private async fetchNewCredentials(): Promise<CognitoCredentials> {
    try {
      // Check if we have a stored identity ID
      const storedIdentityId = localStorage.getItem('cognito_identity_id');
      const storedOAuthToken = localStorage.getItem('api_oauth_token');

      let identityId: string;

      if (storedIdentityId && storedOAuthToken) {
        // Use stored identity ID for authenticated flow
        console.log('🔑 Using stored identity ID:', storedIdentityId);
        identityId = storedIdentityId;
      } else {
        // Get new identity ID for unauthenticated flow
        console.log('🔑 Getting new identity ID...');
        const getIdCommand = new GetIdCommand({
          IdentityPoolId: COGNITO_CONFIG.identityPoolId,
        });

        const idResponse = await this.cognitoClient.send(getIdCommand);

        if (!idResponse.IdentityId) {
          throw new Error('Failed to get Cognito Identity ID');
        }

        identityId = idResponse.IdentityId;
        console.log('✅ Got new identity ID:', identityId);
      }

      // Get credentials for identity
      const getCredentialsCommand = new GetCredentialsForIdentityCommand({
        IdentityId: identityId,
      });

      const credentialsResponse = await this.cognitoClient.send(
        getCredentialsCommand,
      );

      if (!credentialsResponse.Credentials) {
        throw new Error('Failed to get Cognito credentials');
      }

      const { AccessKeyId, SecretKey, SessionToken, Expiration } =
        credentialsResponse.Credentials;

      if (!AccessKeyId || !SecretKey || !SessionToken) {
        throw new Error('Incomplete Cognito credentials received');
      }

      this.credentials = {
        accessKeyId: AccessKeyId,
        secretAccessKey: SecretKey,
        sessionToken: SessionToken,
        identityId: identityId, // Use the passed identityId
        expiresAt: Expiration?.getTime() || Date.now() + 60 * 60 * 1000, // Default 1 hour expiration if not provided
      };

      return this.credentials;
    } catch (error) {
      console.error('Failed to get Cognito credentials:', error);
      throw new Error('AWS authentication failed');
    }
  }

  /**
   * Clear cached credentials
   */
  clearCredentials(): void {
    this.credentials = null;
    this.credentialPromise = null;
    this.hasLoggedInCredentials = false;
    localStorage.removeItem('google_id_token');
    localStorage.removeItem('api_oauth_token');
  }

  /**
   * Get configuration
   */
  static getConfig() {
    return COGNITO_CONFIG;
  }
}
