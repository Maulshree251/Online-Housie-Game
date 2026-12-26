import { UserRepository } from "../repositories/userRepository";
import { RefreshSessionRepository } from "../repositories/refreshSessionRepository";
import { PasswordResetTokenRepository } from "../repositories/passwordResetTokenRepository";
import { EmailVerificationTokenRepository } from "../repositories/emailVerificationTokenRepository";
import { toPublicUser } from "../auth/userPresenter";
import { issueEmailVerificationCode } from "./emailVerificationService";
import { GameManager } from "../game/gameManager";
import { RealtimeService } from "../realtime/realtimeService";
import { RealtimeEvent } from "../realtime/realtimeEvents";

export class UserService {

    constructor(
        private userRepository: UserRepository,
        private refreshSessionRepository: RefreshSessionRepository =
            new RefreshSessionRepository(),
        private passwordResetTokenRepository: PasswordResetTokenRepository =
            new PasswordResetTokenRepository(),
        private emailVerificationTokenRepository: EmailVerificationTokenRepository =
            new EmailVerificationTokenRepository(),
        private gameManager?: GameManager,
        private realtimeService?: RealtimeService
    ) { }

    public async getProfile(userId: string) {

        const user =
            await this.userRepository.findById(userId);

        if (!user) {
            throw new Error("User not found.");
        }

        return toPublicUser(user);
    }

    public async updateProfile(
        userId: string,
        input: {
            name?: string;
            email?: string;
        }
    ) {

        const currentUser =
            await this.userRepository.findById(userId);

        if (!currentUser) {
            throw new Error("User not found.");
        }

        const updates: {
            name?: string;
            email?: string;
        } = {};

        if (input.name !== undefined) {
            const name = input.name.trim();

            if (!name) {
                throw new Error("Name cannot be empty.");
            }

            updates.name = name;
        }

        if (input.email !== undefined) {
            const email =
                input.email.trim().toLowerCase();

            if (!email) {
                throw new Error("Email cannot be empty.");
            }

            const existingUser =
                await this.userRepository.findByEmail(email);

            if (
                existingUser &&
                existingUser.id !== userId
            ) {
                throw new Error(
                    "An account with this email already exists."
                );
            }

            if (email !== currentUser.email) {
                updates.email = email;
            }
        }

        if (
            updates.name === undefined &&
            updates.email === undefined
        ) {
            if (input.email !== undefined) {
                return toPublicUser(currentUser);
            }

            throw new Error(
                "At least one profile field is required."
            );
        }

        const user =
            await this.userRepository.updateProfile(
                userId,
                updates
            );

        if (!user) {
            throw new Error("User not found.");
        }

        const publicUser = toPublicUser(user);

        if (updates.email === undefined) {
            return publicUser;
        }

        const delivery =
            await issueEmailVerificationCode(
                user,
                this.emailVerificationTokenRepository
            );

        return {
            ...publicUser,
            verificationRequired: true,
            verificationSent: delivery.delivered,
            ...(delivery.devCode
                ? { devVerificationCode: delivery.devCode }
                : {}),
        };
    }

    public async deleteAccount(
        userId: string
    ): Promise<void> {

        const user =
            await this.userRepository.findById(userId);

        if (!user) {
            throw new Error("User not found.");
        }

        await this.removeFromWaitingGames(userId);

        /*
         * Game history only stores opaque player IDs. Player names
         * are resolved from the user record on read, so removing the
         * user anonymizes their historical participation without
         * breaking completed games.
         */
        await Promise.all([
            this.refreshSessionRepository.deleteAllForUser(userId),
            this.passwordResetTokenRepository.deleteAllForUser(userId),
            this.emailVerificationTokenRepository.deleteAllForUser(userId),
        ]);

        const deleted =
            await this.userRepository.deleteById(userId);

        if (!deleted) {
            throw new Error("User not found.");
        }
    }

    private async removeFromWaitingGames(
        userId: string
    ): Promise<void> {

        if (!this.gameManager) {
            return;
        }

        for (const gameEngine of this.gameManager.getAllGames()) {
            const game = gameEngine.getGame();

            if (
                game.status !== "WAITING" ||
                !game.playerTickets.some(
                    (player) => player.playerId === userId
                )
            ) {
                continue;
            }

            try {
                gameEngine.removePlayer(userId);

                await this.gameManager.saveGame(game.id);

                const updatedGame = gameEngine.getGame();

                this.realtimeService?.emitToGame(
                    game.id,
                    RealtimeEvent.PLAYER_LEFT,
                    {
                        gameId: game.id,
                        playerId: userId,
                        playerCount:
                            updatedGame.playerTickets.length,
                    }
                );
            } catch (error) {
                console.warn(
                    `[account] Failed to remove deleted user ${userId} from waiting game ${game.id}:`,
                    error
                );
            }
        }
    }
}
