interface GmailMessageDetails {
  id: string;
  threadId: string;
  snippet: string;
  payload: {
    headers: Array<{
      name: string;
      value: string;
    }>;
  };
}

interface SubscriptionEmail {
  id: string;
  from: string;
  fromName?: string;
  subject: string;
  date: string;
  snippet: string;
  isSubscription: boolean;
  unsubscribeLink?: string;
}

interface TokenInfo {
  scope: string;
  expires_in: number;
  access_type?: string;
}

export class GmailApi {
  private static readonly BASE_URL = 'https://www.googleapis.com/gmail/v1';

  /**
   * Verify token and check scopes
   */
  static async verifyTokenScopes(accessToken: string): Promise<TokenInfo> {
    try {
      const response = await fetch(
        `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${accessToken}`,
      );

      if (!response.ok) {
        throw new Error(`Token verification failed: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Failed to verify token:', error);
      throw error;
    }
  }

  /**
   * Search for subscription emails in the user's mailbox
   */
  static async scanForSubscriptions(
    accessToken: string,
    maxResults: number = 50,
  ): Promise<SubscriptionEmail[]> {
    try {
      // First verify the token has the required scopes
      const tokenInfo = await this.verifyTokenScopes(accessToken);
      console.log('Token scopes:', tokenInfo.scope);

      const requiredScopes = [
        'https://www.googleapis.com/auth/gmail.readonly',
        'https://www.googleapis.com/auth/gmail.modify',
      ];

      const hasRequiredScopes = requiredScopes.some((scope) =>
        tokenInfo.scope.includes(scope),
      );

      if (!hasRequiredScopes) {
        throw new Error(
          `Missing required Gmail scopes. Current scopes: ${tokenInfo.scope}`,
        );
      }

      // Search for emails that are likely subscriptions/newsletters
      const searchQuery = `(unsubscribe OR newsletter OR "marketing" OR "promotional" OR "email list" OR "mailing list") -is:sent -in:spam`;

      const messagesResponse = await fetch(
        `${this.BASE_URL}/users/me/messages?q=${encodeURIComponent(searchQuery)}&maxResults=${maxResults}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (!messagesResponse.ok) {
        const errorText = await messagesResponse.text();
        console.error('Gmail API error response:', errorText);

        if (messagesResponse.status === 403) {
          throw new Error(
            `Gmail API access denied. Please re-authenticate with Gmail permissions. Status: 403`,
          );
        } else if (messagesResponse.status === 401) {
          throw new Error(
            `Gmail API authentication failed. Token may be expired. Status: 401`,
          );
        } else {
          throw new Error(
            `Gmail API error: ${messagesResponse.status} - ${errorText}`,
          );
        }
      }

      const messagesData = await messagesResponse.json();

      if (!messagesData.messages) {
        return [];
      }

      // Get detailed information for each message
      const subscriptionEmails: SubscriptionEmail[] = [];

      // Process messages in batches to avoid rate limiting
      for (const message of messagesData.messages) {
        try {
          const details = await this.getMessageDetails(accessToken, message.id);

          if (details) {
            const subscriptionEmail = this.parseSubscriptionEmail(details);
            if (subscriptionEmail.isSubscription) {
              subscriptionEmails.push(subscriptionEmail);
            }
          }

          // Add small delay to respect rate limits
          await new Promise((resolve) => setTimeout(resolve, 100));
        } catch (error) {
          console.warn(`Failed to process message ${message.id}:`, error);
          continue;
        }
      }

      return subscriptionEmails;
    } catch (error) {
      console.error('Failed to scan for subscriptions:', error);
      throw error;
    }
  }

  /**
   * Get detailed information for a specific message
   */
  private static async getMessageDetails(
    accessToken: string,
    messageId: string,
  ): Promise<GmailMessageDetails | null> {
    try {
      const response = await fetch(
        `${this.BASE_URL}/users/me/messages/${messageId}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date&metadataHeaders=List-Unsubscribe`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (!response.ok) {
        return null;
      }

      return response.json();
    } catch (error) {
      console.warn(`Failed to get message details for ${messageId}:`, error);
      return null;
    }
  }

  /**
   * Parse message details into subscription email format
   */
  private static parseSubscriptionEmail(
    details: GmailMessageDetails,
  ): SubscriptionEmail {
    const headers = details.payload.headers;

    const fromHeader =
      headers.find((h) => h.name.toLowerCase() === 'from')?.value || '';
    const subjectHeader =
      headers.find((h) => h.name.toLowerCase() === 'subject')?.value || '';
    const dateHeader =
      headers.find((h) => h.name.toLowerCase() === 'date')?.value || '';
    const unsubscribeHeader = headers.find(
      (h) => h.name.toLowerCase() === 'list-unsubscribe',
    )?.value;

    // Extract sender name and email
    const fromMatch = fromHeader.match(/^(.*?)\s*<(.+?)>$/) || [
      null,
      fromHeader,
      fromHeader,
    ];
    const fromName = fromMatch[1]?.replace(/"/g, '').trim() || '';
    const fromEmail = fromMatch[2] || fromHeader;

    // Extract unsubscribe link if available
    let unsubscribeLink: string | undefined;
    if (unsubscribeHeader) {
      const linkMatch = unsubscribeHeader.match(/<(https?:\/\/[^>]+)>/);
      unsubscribeLink = linkMatch?.[1];
    }

    // Determine if this is likely a subscription email
    const isSubscription = this.isLikelySubscription(
      fromEmail,
      subjectHeader,
      details.snippet,
      unsubscribeHeader,
    );

    return {
      id: details.id,
      from: fromEmail,
      fromName: fromName || undefined,
      subject: subjectHeader,
      date: dateHeader,
      snippet: details.snippet,
      isSubscription,
      unsubscribeLink,
    };
  }

  /**
   * Determine if an email is likely a subscription/newsletter
   */
  private static isLikelySubscription(
    fromEmail: string,
    subject: string,
    snippet: string,
    unsubscribeHeader?: string,
  ): boolean {
    // Strong indicators
    if (unsubscribeHeader) return true;

    const subscriptionKeywords = [
      'newsletter',
      'unsubscribe',
      'email preferences',
      'mailing list',
      'email list',
      'promotional',
      'marketing',
      'offers',
      'deals',
      'sale',
      'discount',
      'subscribe',
      'weekly digest',
      'daily digest',
      'update',
      'notification',
    ];

    const fromDomains = [
      'noreply',
      'no-reply',
      'donotreply',
      'newsletter',
      'marketing',
      'notifications',
      'updates',
      'info',
      'news',
    ];

    const content = `${subject} ${snippet} ${fromEmail}`.toLowerCase();

    // Check for subscription keywords in content
    const hasSubscriptionKeywords = subscriptionKeywords.some((keyword) =>
      content.includes(keyword),
    );

    // Check for typical no-reply domains
    const hasNoReplyDomain = fromDomains.some((domain) =>
      fromEmail.toLowerCase().includes(domain),
    );

    return hasSubscriptionKeywords || hasNoReplyDomain;
  }

  /**
   * Get subscription statistics
   */
  static async getSubscriptionStats(accessToken: string): Promise<{
    totalSubscriptions: number;
    topSenders: Array<{ email: string; count: number }>;
  }> {
    try {
      const subscriptions = await this.scanForSubscriptions(accessToken, 100);

      // Count emails by sender
      const senderCounts = new Map<string, number>();

      subscriptions.forEach((email) => {
        const count = senderCounts.get(email.from) || 0;
        senderCounts.set(email.from, count + 1);
      });

      // Get top senders
      const topSenders = Array.from(senderCounts.entries())
        .map(([email, count]) => ({ email, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return {
        totalSubscriptions: subscriptions.length,
        topSenders,
      };
    } catch (error) {
      console.error('Failed to get subscription stats:', error);
      throw error;
    }
  }
}
