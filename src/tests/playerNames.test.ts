import { GameController } from "../controllers/gameController";
import { GameManager } from "../game/gameManager";
import { GameRepository } from "../repositories/gameRepository";
import { RealtimeService } from "../realtime/realtimeService";
import { UserRepository } from "../repositories/userRepository";

describe("GameController playerName resolution", () => {
    it("includes playerName in players, winners, and history when resolved", async () => {
        const game = {
            id: "game-1",
            status: "COMPLETED",
            hostPlayerId: "u1",
            createdAt: new Date(),
            startedAt: new Date(),
            completedAt: new Date(),
            currentRound: 2,
            roundStartedAt: new Date(),
            numbersAnnouncedThisRound: 5,
            announcedNumbers: [1, 2, 3, 4, 5],
            playerTickets: [
                { playerId: "u1", ticket: [], markedNumbers: new Set<number>() },
                { playerId: "u2", ticket: [], markedNumbers: new Set<number>() },
            ],
            winners: [{ playerId: "u1", type: "FIRST_5", wonAt: new Date() }],
        };

        const gameManager = {
            getGame: jest.fn(() => ({ getGame: () => game })),
        } as unknown as GameManager;

        const gameRepository = {
            findCompletedGames: jest.fn().mockResolvedValue([game]),
            findCompletedGameById: jest.fn().mockResolvedValue(game),
        } as unknown as GameRepository;

        const userRepository = {
            findNamesByIds: jest.fn().mockResolvedValue(
                new Map([
                    ["u1", "Aarav"],
                    ["u2", "Priya"],
                ])
            ),
        } as unknown as UserRepository;

        const controller = new GameController(
            gameManager,
            gameRepository,
            { emitToGame: jest.fn() } as unknown as RealtimeService,
            userRepository
        );

        const makeRes = () => ({
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        });

        const playersRes = makeRes();
        await controller.getPlayers({ params: { gameId: "game-1" } } as any, playersRes as any);
        expect(playersRes.json).toHaveBeenCalledWith(
            expect.objectContaining({
                success: true,
                data: expect.objectContaining({
                    players: [
                        { playerId: "u1", playerName: "Aarav", isHost: true },
                        { playerId: "u2", playerName: "Priya", isHost: false },
                    ],
                }),
            })
        );

        const winnersRes = makeRes();
        await controller.getWinners({ params: { gameId: "game-1" } } as any, winnersRes as any);
        expect(winnersRes.json).toHaveBeenCalledWith(
            expect.objectContaining({
                success: true,
                data: expect.objectContaining({
                    winners: [expect.objectContaining({ playerId: "u1", playerName: "Aarav", type: "FIRST_5" })],
                }),
            })
        );

        const historyRes = makeRes();
        await controller.getGameHistory({} as any, historyRes as any);
        expect(historyRes.json).toHaveBeenCalledWith(
            expect.objectContaining({
                success: true,
                data: expect.objectContaining({
                    games: [
                        expect.objectContaining({
                            id: "game-1",
                            winners: [expect.objectContaining({ playerId: "u1", playerName: "Aarav" })],
                        }),
                    ],
                }),
            })
        );
    });
});
