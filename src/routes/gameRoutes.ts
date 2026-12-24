import { Router } from "express";
import { GameController } from "../controllers/gameController";
import { GameManager } from "../game/gameManager";
import { requireAuth } from "../middleware/authMiddleware";
import { GameRepository } from "../repositories/gameRepository";
import { RealtimeService } from "../realtime/realtimeService";

export function createGameRoutes(gameManager: GameManager,
    gameRepository: GameRepository,
    realtimeService: RealtimeService) {

    const router = Router();

    const gameController = new GameController(gameManager, gameRepository, realtimeService);

    router.get("/current", gameController.getCurrentGame);
    router.get("/schedule", gameController.getSchedule);

    router.post(
        "/:gameId/join",
        requireAuth,
        gameController.joinGame
    );
    router.post(
        "/:gameId/leave",
        requireAuth,
        gameController.leaveGame
    );
    router.get(
        "/:gameId/players",
        gameController.getPlayers
    );
    router.get(
        "/:gameId/my-ticket",
        requireAuth,
        gameController.getMyTicket
    );
    router.post(
        "/:gameId/mark",
        requireAuth,
        gameController.markNumber
    );
    router.get(
        "/:gameId/winning-categories",
        gameController.getWinningCategories
    );
    router.post(
        "/:gameId/claim",
        requireAuth,
        gameController.claimWinner
    );
    router.get(
        "/:gameId/winners",
        gameController.getWinners
    );
    router.get(
        "/history",
        gameController.getGameHistory
    );

    router.get(
        "/history/:gameId",
        gameController.getGameHistoryById
    );
    router.get("/:gameId", gameController.getGameById);
    return router;
}