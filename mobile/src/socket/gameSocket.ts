import { io, Socket } from "socket.io-client";
import { API_BASE_URL } from "../config/env";
import {
  GameCompletedEventData,
  GameStateEventData,
  NumberAnnouncedEventData,
  SocketEnvelope,
  WinnerClaimedEventData,
} from "../types/api";

export interface GameSocketListeners {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onGameState?: (data: GameStateEventData) => void;
  onPlayerChanged?: (data: {
    gameId: string;
    playerId: string;
    playerName?: string;
    playerCount: number;
  }) => void;
  onNumberAnnounced?: (data: NumberAnnouncedEventData) => void;
  onRoundStarted?: (data: {
    gameId: string;
    round: number;
    startedAt: string;
  }) => void;
  onRoundCompleted?: (data: { gameId: string; round: number }) => void;
  onWinnerClaimed?: (data: WinnerClaimedEventData) => void;
  onGameCompleted?: (data: GameCompletedEventData) => void;
  onError?: (message: string) => void;
}

export function createGameSocket(
  token: string,
  gameId: string,
  listeners: GameSocketListeners
): Socket {
  const socket = io(API_BASE_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1500,
  });

  socket.on("connect", () => {
    listeners.onConnect?.();
    socket.emit("joinGame", { gameId });
  });

  socket.on("disconnect", () => {
    listeners.onDisconnect?.();
  });

  socket.on("connect_error", (err) => {
    listeners.onError?.(err.message || "Realtime connection failed.");
  });

  socket.on("GAME_STATE", (payload: SocketEnvelope<GameStateEventData>) => {
    listeners.onGameState?.(payload.data);
  });

  socket.on(
    "PLAYER_JOINED",
    (
      payload: SocketEnvelope<{
        gameId: string;
        playerId: string;
        playerName?: string;
        playerCount: number;
      }>
    ) => {
      listeners.onPlayerChanged?.(payload.data);
    }
  );

  socket.on(
    "PLAYER_LEFT",
    (
      payload: SocketEnvelope<{
        gameId: string;
        playerId: string;
        playerCount: number;
      }>
    ) => {
      listeners.onPlayerChanged?.(payload.data);
    }
  );

  socket.on(
    "NUMBER_ANNOUNCED",
    (payload: SocketEnvelope<NumberAnnouncedEventData>) => {
      listeners.onNumberAnnounced?.(payload.data);
    }
  );

  socket.on(
    "ROUND_STARTED",
    (
      payload: SocketEnvelope<{ gameId: string; round: number; startedAt: string }>
    ) => {
      listeners.onRoundStarted?.(payload.data);
    }
  );

  socket.on(
    "ROUND_COMPLETED",
    (payload: SocketEnvelope<{ gameId: string; round: number }>) => {
      listeners.onRoundCompleted?.(payload.data);
    }
  );

  socket.on(
    "WINNER_CLAIMED",
    (payload: SocketEnvelope<WinnerClaimedEventData>) => {
      listeners.onWinnerClaimed?.(payload.data);
    }
  );

  socket.on(
    "GAME_COMPLETED",
    (payload: SocketEnvelope<GameCompletedEventData>) => {
      listeners.onGameCompleted?.(payload.data);
    }
  );

  socket.on("GAME_ERROR", (payload: SocketEnvelope<{ message: string }>) => {
    listeners.onError?.(payload.data?.message || "Game error.");
  });

  return socket;
}
