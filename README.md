# Identimi

A smart email management application with Google OAuth authentication and Gmail integration.

## Setup

### Install dependencies:

```bash
bun install
```

### Environment Variables

Create a `.env` file in the root directory with the variables from ex.

### Security Note

The default values shown above are already configured in the code as fallbacks. For production deployments, make sure to:

1. **Set custom values** for sensitive configuration like `VITE_AWS_COGNITO_IDENTITY_POOL_ID`
2. **Use environment-specific URLs** for different deployment environments
3. **Keep your `.env` file secure** and never commit it to version control
4. **Validate all environment variables** before deployment

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API and Google+ API
4. Go to "Credentials" and create an OAuth 2.0 Client ID
5. Add your domain to authorized origins:
   - `http://localhost:3000` (for development)
   - Your production domain
6. Add the callback URL:
   - `http://localhost:3000/auth/google/callback` (for development)
   - `https://yourdomain.com/auth/google/callback` (for production)
7. Copy the Client ID and Client Secret to your `.env` file

### Required Scopes

The application requests the following Google OAuth scopes:

- `openid` - User identification
- `email` - User email address
- `profile` - Basic profile information
- `https://www.googleapis.com/auth/gmail.readonly` - Read Gmail messages
- `https://www.googleapis.com/auth/gmail.modify` - Modify Gmail messages (for organizing)

## Development

To run the development server:

```bash
bun run dev
```

The app will be available at `http://localhost:5175`

## Features

- ✅ Google OAuth 2.0 authentication
- ✅ Gmail API integration with read/modify permissions
- ✅ Automatic token refresh
- ✅ Secure token storage
- ✅ API client with automatic authentication headers
- ✅ Challenge system integration

This project was created using `bun init` in bun v1.2.15. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.
