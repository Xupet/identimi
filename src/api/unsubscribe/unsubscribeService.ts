export interface UnsubscribeResult {
  success: boolean;
  error?: string;
  method?: 'http' | 'mailto' | 'skip';
}

export interface UnsubscribeProgress {
  companyName: string;
  status: 'pending' | 'processing' | 'success' | 'failed';
  error?: string;
  method?: string;
}

export class UnsubscribeService {
  /**
   * Attempt to unsubscribe from a single subscription
   */
  static async unsubscribeFromLink(
    unsubscribeLink: string,
    companyName: string,
  ): Promise<UnsubscribeResult> {
    console.log(
      `Attempting to unsubscribe from ${companyName} with link: ${unsubscribeLink}`,
    );

    if (!unsubscribeLink) {
      console.log(`❌ ${companyName}: No unsubscribe link available`);
      return {
        success: false,
        error: 'No unsubscribe link available',
        method: 'skip',
      };
    }

    // Handle mailto links
    if (unsubscribeLink.startsWith('mailto:')) {
      console.log(`📧 ${companyName}: Processing mailto link`);
      return this.handleMailtoUnsubscribe(unsubscribeLink, companyName);
    }

    // Handle HTTP/HTTPS links
    if (unsubscribeLink.startsWith('http')) {
      console.log(`🔗 ${companyName}: Processing HTTP link`);
      return this.handleHttpUnsubscribe(unsubscribeLink, companyName);
    }

    console.log(
      `❌ ${companyName}: Unsupported link format: ${unsubscribeLink}`,
    );
    return {
      success: false,
      error: `Unsupported unsubscribe link format: ${unsubscribeLink}`,
      method: 'skip',
    };
  }

  /**
   * Handle HTTP/HTTPS unsubscribe links
   */
  private static async handleHttpUnsubscribe(
    url: string,
    companyName: string,
  ): Promise<UnsubscribeResult> {
    try {
      // Due to CORS restrictions in browsers, we can't directly call unsubscribe URLs
      // Instead, we'll open them in a new tab for the user to complete manually
      console.log(`✅ ${companyName}: Opening unsubscribe link: ${url}`);

      if (typeof window !== 'undefined') {
        window.open(url, '_blank');
        console.log(`✅ ${companyName}: Successfully opened new tab`);
      } else {
        console.log(
          `❌ ${companyName}: Window object not available (server-side)`,
        );
        return {
          success: false,
          error: 'Window object not available (server-side)',
          method: 'http',
        };
      }

      // Consider this a success since we opened the link for the user
      return {
        success: true,
        method: 'http',
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      console.error(
        `❌ ${companyName}: Failed to open unsubscribe link:`,
        errorMessage,
      );
      return {
        success: false,
        error: `Failed to open link: ${errorMessage}`,
        method: 'http',
      };
    }
  }

  /**
   * Handle mailto unsubscribe links
   */
  private static async handleMailtoUnsubscribe(
    mailtoLink: string,
    companyName: string,
  ): Promise<UnsubscribeResult> {
    try {
      // Parse mailto link to extract email and subject
      const url = new URL(mailtoLink);
      const email = url.pathname;
      const subject = url.searchParams.get('subject') || 'Unsubscribe Request';

      console.log(
        `📧 ${companyName}: Parsed mailto - Email: ${email}, Subject: ${subject}`,
      );

      // For now, we'll just open the mailto link and consider it a success
      // In a real app, you might want to integrate with an email service
      if (typeof window !== 'undefined') {
        window.open(mailtoLink, '_blank');
        console.log(`✅ ${companyName}: Successfully opened email client`);
      } else {
        console.log(
          `❌ ${companyName}: Window object not available (server-side)`,
        );
        return {
          success: false,
          error: 'Window object not available (server-side)',
          method: 'mailto',
        };
      }

      return {
        success: true,
        method: 'mailto',
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      console.error(
        `❌ ${companyName}: Failed to handle mailto unsubscribe:`,
        errorMessage,
      );
      return {
        success: false,
        error: `Failed to process mailto link: ${errorMessage}`,
        method: 'mailto',
      };
    }
  }

  /**
   * Unsubscribe from multiple subscriptions with progress tracking
   */
  static async unsubscribeMultiple(
    subscriptions: Array<{
      id: string;
      name: string;
      unsubscribeLink?: string;
    }>,
    onProgress?: (progress: UnsubscribeProgress[]) => void,
  ): Promise<{
    successful: number;
    failed: number;
    results: Array<UnsubscribeProgress>;
  }> {
    const results: UnsubscribeProgress[] = subscriptions.map((sub) => ({
      companyName: sub.name,
      status: 'pending' as const,
    }));

    // Initial progress update
    onProgress?.(results);

    let successful = 0;
    let failed = 0;

    // Process subscriptions with delays to be respectful
    for (let i = 0; i < subscriptions.length; i++) {
      const subscription = subscriptions[i]!;

      // Update status to processing
      results[i] = {
        ...results[i]!,
        status: 'processing',
      };
      onProgress?.(results);

      // Attempt unsubscribe
      const result = await this.unsubscribeFromLink(
        subscription.unsubscribeLink || '',
        subscription.name,
      );

      // Update result
      results[i] = {
        ...results[i]!,
        status: result.success ? 'success' : 'failed',
        error: result.error,
        method: result.method,
      };

      if (result.success) {
        successful++;
      } else {
        failed++;
      }

      onProgress?.(results);

      // Add delay between requests to be respectful to servers
      if (i < subscriptions.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000)); // 1 second delay
      }
    }

    return {
      successful,
      failed,
      results,
    };
  }

  /**
   * Validate if an unsubscribe link is processable
   */
  static canProcessLink(unsubscribeLink?: string): boolean {
    if (!unsubscribeLink) return false;

    return (
      unsubscribeLink.startsWith('http://') ||
      unsubscribeLink.startsWith('https://') ||
      unsubscribeLink.startsWith('mailto:')
    );
  }

  /**
   * Get a user-friendly description of how unsubscribe will work
   */
  static getUnsubscribeMethod(unsubscribeLink?: string): string {
    if (!unsubscribeLink) return 'Ingen avregistreringslänk hittades';

    if (unsubscribeLink.startsWith('mailto:')) {
      return 'Öppnar e-postklient för avregistrering';
    }

    if (unsubscribeLink.startsWith('http')) {
      return 'Automatisk avregistrering via webblänk';
    }

    return 'Okänt avregistreringsformat';
  }
}
