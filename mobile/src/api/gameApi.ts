import { apiRequest } from "./client";
import {
  CurrentGame,
  GameDetails,
  GameHistoryDetail,
  GameHistorySummary,
  GamePlayer,
  GameSchedule,
  MyTicketData,
  Ticket,
  Winner,
  WinnerType,
  WinningCategoryStatus,
} from "../types/api";

export const gameApi = {
  getSchedule: () =>
    apiRequest<GameSchedule>("/api/games/schedule", { auth: false }),

  getCurrentGame: () =>
    apiRequest<CurrentGame>("/api/games/current", { auth: false }),

  getGameById: (gameId: string) =>
    apiRequest<GameDetails>(`/api/games/${gameId}`, { auth: false }),

  joinGame: (gameId: string) =>
    apiRequest<{
      gameId: string;
      playerId: string;
      isHost: boolean;
      ticket: Ticket;
    }>(`/api/games/${gameId}/join`, { method: "POST" }),

  leaveGame: (gameId: string) =>
    apiRequest<{ gameId: string; playerId: string; message: string }>(
      `/api/games/${gameId}/leave`,
      { method: "POST" }
    ),

  getPlayers: (gameId: string) =>
    apiRequest<{ gameId: string; players: GamePlayer[]; playerCount: number }>(
      `/api/games/${gameId}/players`,
      { auth: false }
    ),

  getMyTicket: (gameId: string) =>
    apiRequest<MyTicketData>(`/api/games/${gameId}/my-ticket`),

  markNumber: (gameId: string, number: number) =>
    apiRequest<{ gameId: string; number: number; marked: boolean }>(
      `/api/games/${gameId}/mark`,
      {
        method: "POST",
        body: { number },
      }
    ),

  getWinningCategories: (gameId: string) =>
    apiRequest<{ gameId: string; categories: WinningCategoryStatus[] }>(
      `/api/games/${gameId}/winning-categories`,
      { auth: false }
    ),

  claimWinner: (gameId: string, type: WinnerType) =>
    apiRequest<{
      gameId: string;
      winner: Winner;
      gameStatus: string;
    }>(`/api/games/${gameId}/claim`, {
      method: "POST",
      body: { type },
    }),

  getWinners: (gameId: string) =>
    apiRequest<{ gameId: string; winners: Winner[] }>(
      `/api/games/${gameId}/winners`,
      { auth: false }
    ),

  getGameHistory: () =>
    apiRequest<{ games: GameHistorySummary[] }>("/api/games/history", {
      auth: false,
    }),

  getGameHistoryById: (gameId: string) =>
    apiRequest<{ game: GameHistoryDetail }>(`/api/games/history/${gameId}`, {
      auth: false,
    }),
};
