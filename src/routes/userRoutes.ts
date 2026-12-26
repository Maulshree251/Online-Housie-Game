import { Router } from "express";

import { requireAuth } from "../middleware/authMiddleware";
import { UserRepository } from "../repositories/userRepository";
import { RefreshSessionRepository } from "../repositories/refreshSessionRepository";
import { PasswordResetTokenRepository } from "../repositories/passwordResetTokenRepository";
import { EmailVerificationTokenRepository } from "../repositories/emailVerificationTokenRepository";
import { UserService } from "../services/userService";
import { UserController } from "../controllers/userController";
import { GameManager } from "../game/gameManager";
import { RealtimeService } from "../realtime/realtimeService";

export function createUserRoutes(
    gameManager?: GameManager,
    realtimeService?: RealtimeService
): Router {

    const router = Router();

    const userRepository =
        new UserRepository();

    const userService =
        new UserService(
            userRepository,
            new RefreshSessionRepository(),
            new PasswordResetTokenRepository(),
            new EmailVerificationTokenRepository(),
            gameManager,
            realtimeService
        );

    const userController =
        new UserController(userService);

    router.get(
        "/me",
        requireAuth,
        userController.me
    );
    router.patch(
        "/me",
        requireAuth,
        userController.updateMe
    );
    router.delete(
        "/me",
        requireAuth,
        userController.deleteMe
    );

    return router;
}
