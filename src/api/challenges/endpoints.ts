import { awsApi } from '../awsApiClient';
import type {
  ChallengeListResponse,
  ReserveChallengeRequest,
  ReserveChallengeResponse,
  PlayChallengeRequest,
  PlayChallengeResponse,
  SkipChallengeRequest,
  SkipChallengeResponse,
  UpdateChallengeRequest,
  UpdateChallengeResponse,
} from './types';

/**
 * Get challenges list
 * POST /user/challenges/list
 */
export async function getChallengesList(): Promise<ChallengeListResponse> {
  const response = await awsApi.post<ChallengeListResponse>(
    '/challenges/list',
    {
      type: 'listsc',
      lang: import.meta.env.VITE_CHALLENGE_LANGUAGE || 'sv',
      exsch: '',
    } as unknown as Record<string, unknown>,
    true, // Use user API for challenges
  );

  return response;
}

/**
 * Reserve a challenge
 * POST /challenges/reserve
 * @param challengeId The ID of the challenge to reserve (format: providerId:baseChallengeId)
 * @returns Challenge data including game content if successful
 */
export async function reserveChallenge(
  challengeId: string,
): Promise<ReserveChallengeResponse> {
  const requestData: ReserveChallengeRequest = {
    cid: challengeId,
    getdata: '1',
  };

  const response = await awsApi.post<ReserveChallengeResponse>(
    '/challenges/reserve',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API for challenges
  );

  return response;
}

/**
 * Start playing a challenge
 * POST /challenges/play
 * @param challengeId The ID of the challenge to play (format: providerId:baseChallengeId)
 * @returns Response containing error code (if any) and active stats
 */
export async function playChallenge(
  challengeId: string,
): Promise<PlayChallengeResponse> {
  const requestData: PlayChallengeRequest = {
    cid: challengeId,
  };

  const response = await awsApi.post<PlayChallengeResponse>(
    '/challenges/play',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API for challenges
  );

  return response;
}

/**
 * Skip a challenge
 * POST /challenges/skip
 * @param challengeId The ID of the challenge to skip (format: providerId:baseChallengeId)
 * @returns Response containing error code (if any) and challenge id
 */
export async function skipChallenge(
  challengeId: string,
): Promise<SkipChallengeResponse> {
  const requestData: SkipChallengeRequest = {
    cid: challengeId,
  };

  const response = await awsApi.post<SkipChallengeResponse>(
    '/challenges/skip',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API for challenges
  );

  return response;
}

/**
 * Update challenge progress
 * POST /challenges/update
 * @param challengeIds Array of challenge IDs to update
 * @param pointsEarned Array of total points earned per challenge (sum across games)
 * @param scores Array of score values for each challenge (reserved, 0-120000)
 * @param replayData Array of replay data strings for each challenge
 * @returns Response containing error code and status of updates
 */
export async function updateChallenge(
  challengeIds: string[],
  pointsEarned: number[],
  scores: number[],
  replayData: string[],
): Promise<UpdateChallengeResponse> {
  // Validate input arrays have same length
  if (
    challengeIds.length !== pointsEarned.length ||
    challengeIds.length !== scores.length ||
    challengeIds.length !== replayData.length
  ) {
    throw new Error('All input arrays must have the same length');
  }

  // Validate value ranges
  if (pointsEarned.some((p) => p < 0 || p > 120000)) {
    throw new Error('Points must be between 0 and 120000');
  }
  if (scores.some((score) => score < 0 || score > 120000)) {
    throw new Error('Scores must be between 0 and 120000');
  }

  const requestData: UpdateChallengeRequest = {
    cids: challengeIds.join(','),
    cstrs: pointsEarned.join(','),
    score: scores.join(','),
    rdata: replayData.join('m'), // Join with 'm' as per the format R1mR2mR3
  };

  const response = await awsApi.post<UpdateChallengeResponse>(
    '/challenges/update',
    requestData as unknown as Record<string, unknown>,
    true, // Use user API for challenges
  );

  return response;
}
