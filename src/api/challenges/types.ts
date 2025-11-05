// Types for challenges/list endpoint
export interface ChallengeListRequest {
  type: string; // Type parameter (use "listsc" to get challenge ids)
  lang: string; // Language code
  exsch: string; // Extension schema parameter
}

// Response structure for challenges/list with type="listsc"
export interface ChallengeListResponse {
  ecode?: string; // Error-code. (1/2: internal server error)
  cids: string; // Challenge ids as Comma separated values (CSV). Format: providerId:challengeId
  regs: string; // CSV with region index for challenges. 0 = same region as user, 1 = first parent region, etc.
  plys: string; // CSV with playcount for each challenge
  coins: string; // CSV with number of coins collected per challenge (value is -1 if not played)
  next: string; // If paged, start-id for next request. If not, set to "none". Page size is 100 max.
  scs: string; // CSV with status codes. [-1: not played, 0: reserved, 1: played, 2: skipped, 5: playing, 8: multiplayed]
  whs: string; // CSV with weight values for listing priority. Higher value = prioritized
}

// Request parameters for /challenges/reserve endpoint
export interface ReserveChallengeRequest {
  cid: string; // Challenge ID in format: providerId:baseChallengeId
  getdata: string; // Set to '1' to get challenge data in response
}

// Request parameters for /challenges/play endpoint
export interface PlayChallengeRequest {
  cid: string; // Challenge ID in format: providerId:baseChallengeId
}

// Game data for each game in the challenge
export interface ChallengeGameData {
  arr: unknown[]; // Game-specific data array
  idx: number[]; // Index array for game data
}

// Challenge content data
export interface ChallengeData {
  mpoints: number; // Maximum number of coins available in this challenges
  s3folderBase: string; // The cloudfront base folder to use when fetching content data
  s3folder: string; // The cloudfront folder path
  cgames: string; // Comma separated list of challenge game type ids. Available game types: -1: Video, 0 = Quiz, 1 = Image Quiz, 16 = Poll, 20 = Info Text
  cat: string; // Challenge category
  name: string; // Challenge name
  locations: string; // Comma separated list of enabled regions. E.g. ww for worldwide
  lang: string; // Language code for the challenge. E.g sv for Swedish
  chimg: string; // Path for main image for challenge. Prepend {s3folderBase}/ to this for full image path
  statusCode: number; // Status code for challenge. Values: 1=pending, 2=rejected, 3=approved, 4=aborted, 5=canceled, 6=archieved, 7=active, 8=finished
  info: string; // Challenge description text
  budget: number; // Challenge budget in minimum currency unit. (Öre for providers using Swedish currency)
  launchEpoch: number; // Epoch time when the challenge was launched
  trgMinAge?: number; // Minimum age of target audience (optional)
  trgMaxAge?: number; // Maximum age of target audience (optional)
  trgGender?: 'F' | 'M'; // Gender for target audience. F = Female, M = Male (optional)
  endEpoch?: number; // Epoch time when the challenge will end (optional)
  mgdata: ChallengeGameData[]; // Array of game data in the challenge
}

// Response structure for /challenges/reserve endpoint
export interface ReserveChallengeResponse {
  ecode?: string; // Error code
  cid: string; // The challenge-id. Format: providerId:baseChallengeId
  chdata: ChallengeData; // Challenge content data
}

// Active challenge stats structure (parsed from JSON string)
export interface ActiveChallengeStats {
  [key: string]: unknown; // Add specific fields as they become known
}

// Response structure for /challenges/play endpoint
export interface PlayChallengeResponse {
  ecode?: string; // Error-code. (1: internal server error, 2: challenge is not in reserved state (state 0), 3: challenge has no budget left, 4: challenge is no longer available, 10: bad request)
  active_stats: string; // Active challenge stats as a json-string
}

// Request parameters for /challenges/skip endpoint
export interface SkipChallengeRequest {
  cid: string; // Challenge ID in format: providerId:baseChallengeId
}

// Response structure for /challenges/skip endpoint
export interface SkipChallengeResponse {
  ecode?: string; // Error-code
  cid?: string; // Challenge-id (present if request was successful)
}

// Request parameters for /challenges/update endpoint
export interface UpdateChallengeRequest {
  cids: string; // CSV for challenge ids. Order must be same here as in other related parameters
  cstrs: string; // CSV for claimed coins in challenges. Each value must be between 0 and 100
  score: string; // CSV for challenge score values. Should each be between 0 and the theoretical max value of 120000
  rdata: string; // CSV for replay data. Format: R1mR2mR3.. where Rx is:
  // Quiz: C: correct answer, T: timed out or Wi: wrong answer (i is wrong answer index)
  // Poll: Ai&Aj.. (i,j are answer indices, e.g. A0&A2 for answers 1 and 3)
  // Other: X
}

// Response structure for /challenges/update endpoint
export interface UpdateChallengeResponse {
  ecode?: string; // Error-code
  scids?: string; // Challenge ids that were successful
  ecids?: string; // Challenge ids of failed requests
  pcids?: string; // Output for played challenges in request
}

// Helper function to parse active_stats
export function parseActiveStats(stats: string): ActiveChallengeStats {
  try {
    return JSON.parse(stats);
  } catch (e) {
    console.error('Failed to parse active_stats:', e);
    return {};
  }
}
