import { reserveChallenge } from '../../api/challenges/endpoints';
import type { ChallengeData } from '../../api/challenges/types';

const MAX_RETRIES = 3;
const INITIAL_DELAY = 100;

async function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchChallengeDetails(
  challengeId: string,
): Promise<ChallengeData> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      // Add a delay for retries (exponential backoff)
      if (attempt > 0) {
        await wait(INITIAL_DELAY * Math.pow(2, attempt - 1));
      }

      const response = await reserveChallenge(challengeId);

      // If we get the data directly, return it
      if (response.chdata) {
        return response.chdata;
      }

      // If we get ecode: '1', it means we need to retry
      if (response.ecode === '1') {
        lastError = new Error('Challenge reservation pending');
        continue;
      }

      // Any other ecode is an error
      if (response.ecode) {
        throw new Error(`API error code: ${response.ecode}`);
      }

      // If we get here, the response format is unexpected
      throw new Error('Unexpected API response format');
    } catch (err) {
      lastError =
        err instanceof Error ? err : new Error('Failed to fetch challenge');

      // On last attempt, throw the error
      if (attempt === MAX_RETRIES - 1) {
        throw lastError;
      }
    }
  }

  // This should never happen due to the throw in the loop, but TypeScript needs it
  throw lastError || new Error('Failed to fetch challenge after retries');
}
