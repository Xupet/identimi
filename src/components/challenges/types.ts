// Challenge content type definitions
export enum ChallengeContentType {
  VIDEO = -1,
  QUIZ = 0,
  IMAGE_QUIZ = 1,
  POLL = 16,
  INFO_TEXT = 20,
}

export interface ChallengeContentTypeInfo {
  id: ChallengeContentType;
  name: string;
  pointsValue: number;
}

export const CHALLENGE_CONTENT_TYPES: Record<
  ChallengeContentType,
  ChallengeContentTypeInfo
> = {
  [ChallengeContentType.VIDEO]: {
    id: ChallengeContentType.VIDEO,
    name: 'Video',
    pointsValue: 0, // Points come from API mpoints field
  },
  [ChallengeContentType.QUIZ]: {
    id: ChallengeContentType.QUIZ,
    name: 'Quiz',
    pointsValue: 0, // Points come from API mpoints field
  },
  [ChallengeContentType.IMAGE_QUIZ]: {
    id: ChallengeContentType.IMAGE_QUIZ,
    name: 'Image Quiz',
    pointsValue: 0, // Points come from API mpoints field
  },
  [ChallengeContentType.POLL]: {
    id: ChallengeContentType.POLL,
    name: 'Poll',
    pointsValue: 0, // Points come from API mpoints field
  },
  [ChallengeContentType.INFO_TEXT]: {
    id: ChallengeContentType.INFO_TEXT,
    name: 'Info Text',
    pointsValue: 0, // Points come from API mpoints field
  },
};

// UI representation of a challenge
export interface Challenge {
  id: string;
  contentType: ChallengeContentType;
  name: string;
  description?: string;
  points?: number;
  status: number;
  // Add other challenge fields as needed
}

// Helper function to transform API response to Challenge type
export function transformApiResponseToChallenge(
  challengeId: string,
  response: {
    chdata?: {
      cgames?: string;
      name?: string;
      info?: string;
      mpoints?: number;
      statusCode?: number;
    };
  },
): Challenge {
  if (!response.chdata) {
    throw new Error('Invalid response: missing chdata');
  }

  const { cgames, name, info, mpoints, statusCode } = response.chdata;

  if (!cgames || !name) {
    throw new Error('Invalid response: missing required fields');
  }

  // Get the first game type from cgames (comma-separated list)
  const gameTypes = cgames.split(',').map(Number);
  const contentType = gameTypes[0] as ChallengeContentType;

  return {
    id: challengeId,
    contentType,
    name,
    description: info,
    points: mpoints,
    status: statusCode || 0,
  };
}
