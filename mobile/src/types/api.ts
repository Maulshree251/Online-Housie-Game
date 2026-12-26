export type GameStatus = "WAITING" | "ACTIVE" | "COMPLETED";

export type WinnerType =
  | "FIRST_5"
  | "ONE_LINE"
  | "TWO_LINES"
  | "THREE_LINES"
  | "FULL_HOUSE";

export type TicketCell = number | null;
export type Ticket = TicketCell[][];

export interface ApiErrorPayload {
  code?: string;
  message?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: ApiErrorPayload;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  authProvider?: "local" | "google";
  hasPassword?: boolean;
  googleLinked?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface RegisterResult extends UserProfile {
  verificationRequired: boolean;
  verificationSent: boolean;
  devVerificationCode?: string;
}

export interface VerifyEmailResult {
  message: string;
}

export interface ResendVerificationResult {
  message: string;
  verificationSent: boolean;
  expiresAt: string;
  devVerificationCode?: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface GameSchedule {
  dayOfWeek: number;
  hour: number;
  minute: number;
}

export interface CurrentGame {
  id: string;
  status: GameStatus;
  hostPlayerId: string | null;
  createdAt: string;
  playerCount: number;
  maxPlayers: number;
  minPlayers: number;
  schedule?: GameSchedule;
}

export interface GameDetails extends CurrentGame {
  startedAt: string | null;
  completedAt: string | null;
  currentRound: number;
  roundStartedAt: string | null;
  numbersAnnouncedThisRound: number;
}

export interface GamePlayer {
  playerId: string;
  playerName?: string;
  isHost: boolean;
}

export interface Winner {
  playerId: string;
  playerName?: string;
  type: WinnerType;
  wonAt: string;
}

export interface WinningCategoryStatus {
  type: WinnerType;
  claimed: boolean;
}

export interface MyTicketData {
  gameId: string;
  playerId: string;
  ticket: Ticket;
  markedNumbers: number[];
}

export interface GameHistorySummary {
  id: string;
  status: GameStatus;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  currentRound: number;
  playerCount: number;
  winners: Winner[];
}

export interface GameHistoryDetail extends GameHistorySummary {
  roundStartedAt: string | null;
  numbersAnnouncedThisRound: number;
  announcedNumbers: number[];
}

export interface SocketEnvelope<T> {
  event: string;
  data: T;
}

export interface GameStateEventData {
  gameId: string;
  status: GameStatus;
  currentRound: number;
  announcedNumbers: number[];
  playerCount: number;
  winners: Winner[];
}

export interface NumberAnnouncedEventData {
  gameId: string;
  number: number;
  round: number;
  announcedCount: number;
  totalNumbers: number;
}

export interface WinnerClaimedEventData {
  gameId: string;
  playerId: string;
  playerName?: string;
  type: WinnerType;
  wonAt: string;
}

export interface GameCompletedEventData {
  gameId: string;
  completedAt: string;
  winner: {
    playerId: string;
    playerName?: string;
    type: WinnerType;
  };
}
