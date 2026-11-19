import axiosInstance from "./axiosInstance";
import type { ApiResponse, CurrentGame } from "../../../../src/models/game";
import type {
  MyTicketResponse
} from "../../types/ticket";

// Winning categories supported by our backend
export type WinnerType =
  | "FIRST_5"
  | "ONE_LINE"
  | "TWO_LINES"
  | "THREE_LINES"
  | "FULL_HOUSE";

export const gameApi = {
  // Get the current active or waiting game
  getCurrentGame: async (): Promise<ApiResponse<CurrentGame>> => {
    const response = await axiosInstance.get<ApiResponse<CurrentGame>>(
      "/games/current"
    );

    return response.data;
  },

  // Get details of a particular game
  getGameById: async (gameId: string) => {
    const response = await axiosInstance.get(`/games/${gameId}`);
    return response.data;
  },

  // Join a game and receive a ticket
  joinGame: async (gameId: string) => {
    const response = await axiosInstance.post(
      `/games/${gameId}/join`
    );
    return response.data;
  },

  // Leave a game
  leaveGame: async (gameId: string) => {
    const response = await axiosInstance.post(
      `/games/${gameId}/leave`
    );
    return response.data;
  },

  // Get all players in a game
  getPlayers: async (gameId: string) => {
    const response = await axiosInstance.get(
      `/games/${gameId}/players`
    );
    return response.data;
  },

  // Get the logged-in player's ticket

  getMyTicket: async (gameId: string) => {
    const response = await axiosInstance.get<
      ApiResponse<MyTicketResponse>
    >(`/games/${gameId}/my-ticket`);

    return response.data;
  },

  // Mark an announced number on the player's ticket
  markNumber: async (gameId: string, number: number) => {
    const response = await axiosInstance.post(
      `/games/${gameId}/mark`,
      { number }
    );
    return response.data;
  },

  // Get the status of all winning categories
  getWinningCategories: async (gameId: string) => {
    const response = await axiosInstance.get(
      `/games/${gameId}/winning-categories`
    );
    return response.data;
  },

  // Claim a winning category
  claimWinner: async (gameId: string, type: WinnerType) => {
    const response = await axiosInstance.post(
      `/games/${gameId}/claim`,
      { type }
    );
    return response.data;
  },

  // Get winners of a particular game
  getWinners: async (gameId: string) => {
    const response = await axiosInstance.get(
      `/games/${gameId}/winners`
    );
    return response.data;
  },

  // Get completed game history
  getGameHistory: async () => {
    const response = await axiosInstance.get("/games/history");
    return response.data;
  },

  // Get details of a completed historical game
  getGameHistoryById: async (gameId: string) => {
    const response = await axiosInstance.get(
      `/games/history/${gameId}`
    );
    return response.data;
  },
};
