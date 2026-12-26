import crypto from "crypto";
import { RefreshSessionRepository } from "../repositories/refreshSessionRepository";
import { hashPassword, verifyPassword } from "./passwordService";
import { User } from "../models/user";
import { UserRepository } from "../repositories/userRepository";
import { PasswordResetTokenRepository } from "../repositories/passwordResetTokenRepository";
import { EmailVerificationTokenRepository } from "../repositories/emailVerificationTokenRepository";
import { v4 as uuidv4 } from "uuid";
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
} from "./tokenService";
import { AuthError } from "./authErrors";
import {
    verificationCodeMatches,
} from "./verificationCodeService";
import {
    issueEmailVerificationCode,
    type VerificationDeliveryResult,
} from "../services/emailVerificationService";
import { verifyGoogleIdToken } from "./googleTokenService";
import { toPublicUser } from "./userPresenter";

const VERIFICATION_RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_VERIFICATION_ATTEMPTS = 5;

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export class AuthService {

    constructor(
        private userRepository: UserRepository,
        private refreshSessionRepository: RefreshSessionRepository,
        private passwordResetTokenRepository: PasswordResetTokenRepository,
        private emailVerificationTokenRepository: EmailVerificationTokenRepository =
            new EmailVerificationTokenRepository()
    ) { }

    public async register(
        input: RegisterInput
    ): Promise<{
        user: User;
        emailSent: boolean;
        devVerificationCode?: string;
    }> {

        const name = input.name?.trim();
        const email = input.email
            ?.trim()
            .toLowerCase();

        if (!name) {
            throw new Error("Name is required.");
        }

        if (!email) {
            throw new Error("Email is required.");
        }

        if (!input.password) {
            throw new Error("Password is required.");
        }

        if (input.password.length < 8) {
            throw new Error(
                "Password must be at least 8 characters."
            );
        }

        const existingUser =
            await this.userRepository.findByEmail(email);

        if (existingUser) {
            throw new Error(
                "An account with this email already exists."
            );
        }

        const passwordHash =
            await hashPassword(input.password);

        const now = new Date();

        const user: User = {
            id: crypto.randomUUID(),
            name,
            email,
            passwordHash,
            emailVerified: false,
            authProvider: "local",
            googleId: null,
            createdAt: now,
            updatedAt: now,
        };

        const createdUser =
            await this.userRepository.create(user);

        const delivery =
            await this.issueVerificationCode(createdUser);

        return {
            user: createdUser,
            emailSent: delivery.delivered,
            ...(delivery.devCode
                ? { devVerificationCode: delivery.devCode }
                : {}),
        };
    }

    public async login(input: LoginInput) {

        const email = input.email?.trim().toLowerCase();
        const password = input.password;

        if (!email || !password) {
            throw new Error("Email and password are required.");
        }

        const user =
            await this.userRepository.findByEmail(email);

        if (!user || !user.passwordHash) {
            throw new Error("Invalid email or password.");
        }

        const passwordValid =
            await verifyPassword(
                password,
                user.passwordHash
            );

        if (!passwordValid) {
            throw new Error("Invalid email or password.");
        }

        if (!user.emailVerified) {
            throw new AuthError(
                "Please verify your email before signing in.",
                "EMAIL_NOT_VERIFIED",
                403
            );
        }

        return this.createSession(user);
    }

    public async googleLogin(idToken: string) {

        if (!idToken || typeof idToken !== "string") {
            throw new AuthError(
                "Google ID token is required.",
                "INVALID_GOOGLE_TOKEN",
                400
            );
        }

        let profile;

        try {
            profile = await verifyGoogleIdToken(idToken);
        } catch (error) {
            const message =
                error instanceof Error &&
                error.message.includes("not configured")
                    ? error.message
                    : "Invalid Google ID token.";

            throw new AuthError(
                message,
                "INVALID_GOOGLE_TOKEN",
                401
            );
        }

        let user =
            await this.userRepository.findByGoogleId(profile.googleId);

        if (!user) {
            const existingByEmail =
                await this.userRepository.findByEmail(profile.email);

            if (existingByEmail) {
                if (
                    existingByEmail.googleId &&
                    existingByEmail.googleId !== profile.googleId
                ) {
                    throw new AuthError(
                        "This email is already linked to a different Google account.",
                        "GOOGLE_ACCOUNT_CONFLICT",
                        409
                    );
                }

                const linkedUser =
                    await this.userRepository.linkGoogleAccount(
                        existingByEmail.id,
                        profile.googleId,
                        profile.emailVerified
                    );

                if (!linkedUser) {
                    throw new AuthError(
                        "User not found.",
                        "USER_NOT_FOUND",
                        404
                    );
                }

                await this.emailVerificationTokenRepository
                    .invalidateUserTokens(linkedUser.id);

                user = linkedUser;
            } else {
                const now = new Date();

                user = await this.userRepository.create({
                    id: crypto.randomUUID(),
                    name: profile.name,
                    email: profile.email,
                    passwordHash: null,
                    emailVerified: true,
                    authProvider: "google",
                    googleId: profile.googleId,
                    createdAt: now,
                    updatedAt: now,
                });
            }
        }

        return this.createSession(user);
    }

    public async verifyEmail(
        email: string,
        code: string
    ): Promise<{ message: string }> {

        const normalizedEmail =
            email?.trim().toLowerCase();
        const normalizedCode =
            typeof code === "string" ? code.trim() : "";

        if (!normalizedEmail || !normalizedCode) {
            throw new AuthError(
                "Email and verification code are required.",
                "INVALID_VERIFICATION_CODE",
                400
            );
        }

        const user =
            await this.userRepository.findByEmail(normalizedEmail);

        if (!user) {
            throw new AuthError(
                "Invalid or expired verification code.",
                "INVALID_VERIFICATION_CODE",
                400
            );
        }

        if (user.emailVerified) {
            return {
                message: "Email is already verified.",
            };
        }

        const token =
            await this.emailVerificationTokenRepository
                .findLatestActiveForUser(user.id);

        if (!token || token.attempts >= MAX_VERIFICATION_ATTEMPTS) {
            if (token) {
                await this.emailVerificationTokenRepository
                    .markUsed(token.id);
            }

            throw new AuthError(
                "Invalid or expired verification code.",
                "INVALID_VERIFICATION_CODE",
                400
            );
        }

        if (!verificationCodeMatches(normalizedCode, token.codeHash)) {
            await this.emailVerificationTokenRepository
                .incrementAttempts(token.id);

            if (token.attempts + 1 >= MAX_VERIFICATION_ATTEMPTS) {
                await this.emailVerificationTokenRepository
                    .markUsed(token.id);
            }

            throw new AuthError(
                "Invalid or expired verification code.",
                "INVALID_VERIFICATION_CODE",
                400
            );
        }

        await this.emailVerificationTokenRepository
            .markUsed(token.id);

        await this.userRepository.markEmailVerified(user.id);

        return {
            message: "Email verified successfully.",
        };
    }

    public async resendVerificationEmail(
        email: string
    ): Promise<{
        message: string;
        verificationSent: boolean;
        expiresAt: Date;
        devVerificationCode?: string;
    }> {

        const normalizedEmail =
            email?.trim().toLowerCase();

        if (!normalizedEmail) {
            throw new AuthError(
                "Email is required.",
                "INVALID_EMAIL",
                400
            );
        }

        const user =
            await this.userRepository.findByEmail(normalizedEmail);

        if (!user) {
            throw new AuthError(
                "User not found.",
                "USER_NOT_FOUND",
                404
            );
        }

        if (user.emailVerified) {
            throw new AuthError(
                "Email is already verified.",
                "EMAIL_ALREADY_VERIFIED",
                400
            );
        }

        const existingToken =
            await this.emailVerificationTokenRepository
                .findLatestActiveForUser(user.id);

        if (
            existingToken &&
            Date.now() - existingToken.createdAt.getTime() <
            VERIFICATION_RESEND_COOLDOWN_MS
        ) {
            throw new AuthError(
                "Please wait a moment before requesting another verification code.",
                "VERIFICATION_COOLDOWN",
                429
            );
        }

        const delivery =
            await this.issueVerificationCode(user);

        return {
            message: delivery.delivered
                ? "Verification code sent to your email."
                : "Verification code generated.",
            verificationSent: delivery.delivered,
            expiresAt: delivery.expiresAt,
            ...(delivery.devCode
                ? { devVerificationCode: delivery.devCode }
                : {}),
        };
    }

    public async getCurrentUser(userId: string) {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new Error("User not found.");
        }

        return toPublicUser(user);
    }

    public async refresh(refreshToken: string) {

        if (!refreshToken) {
            throw new Error("Refresh token is required.");
        }

        let payload;

        try {
            payload = verifyRefreshToken(refreshToken);
        } catch {
            throw new Error("Invalid or expired refresh token.");
        }

        const session =
            await this.refreshSessionRepository.findActiveByToken(
                refreshToken
            );

        if (!session) {
            throw new Error(
                "Refresh token is invalid or has been revoked."
            );
        }

        if (session.userId !== payload.userId) {
            throw new Error("Invalid refresh token.");
        }

        // Revoke the old refresh session
        await this.refreshSessionRepository.revoke(
            session.id
        );

        // Generate a completely new token pair
        const newAccessToken =
            generateAccessToken(payload.userId);

        const newRefreshToken =
            generateRefreshToken(payload.userId);

        const newSessionId = uuidv4();

        const now = new Date();

        const expiresAt = new Date(
            now.getTime() +
            7 * 24 * 60 * 60 * 1000
        );

        await this.refreshSessionRepository.create(
            {
                id: newSessionId,
                userId: payload.userId,
                refreshTokenHash: newRefreshToken,
                createdAt: now,
                expiresAt,
                revokedAt: null,
            }
        );

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        };
    }

    public async logout(refreshToken: string): Promise<void> {

        if (!refreshToken) {
            throw new Error("Refresh token is required.");
        }

        const session =
            await this.refreshSessionRepository.findActiveByToken(
                refreshToken
            );

        // Make logout idempotent.
        // Even if the token is already revoked/invalid,
        // we don't reveal whether the session existed.
        if (!session) {
            return;
        }

        await this.refreshSessionRepository.revoke(
            session.id
        );
    }

    public async changePassword(
        userId: string,
        currentPassword: string,
        newPassword: string
    ): Promise<void> {

        if (!currentPassword || !newPassword) {
            throw new Error(
                "Current password and new password are required."
            );
        }

        if (newPassword.length < 8) {
            throw new Error(
                "New password must be at least 8 characters."
            );
        }

        if (currentPassword === newPassword) {
            throw new Error(
                "New password must be different from the current password."
            );
        }

        const user =
            await this.userRepository.findById(userId);

        if (!user) {
            throw new Error("User not found.");
        }

        if (!user.passwordHash) {
            throw new Error(
                "This account does not have a password. Use Google sign-in or reset your password."
            );
        }

        const currentPasswordValid =
            await verifyPassword(
                currentPassword,
                user.passwordHash
            );

        if (!currentPasswordValid) {
            throw new Error(
                "Current password is incorrect."
            );
        }

        const newPasswordHash =
            await hashPassword(newPassword);

        await this.userRepository.updatePassword(
            userId,
            newPasswordHash
        );

        await this.refreshSessionRepository.revokeAllForUser(
            userId
        );
    }

    public async forgotPassword(
        email: string
    ) {

        const normalizedEmail =
            email?.trim().toLowerCase();

        if (!normalizedEmail) {
            throw new Error("Email is required.");
        }

        const user =
            await this.userRepository.findByEmail(
                normalizedEmail
            );

        /*
         * In production, don't reveal whether
         * an email exists in the database.
         *
         * For our development/testing phase,
         * we return the token so Postman can test
         * the complete reset flow.
         */
        if (!user) {
            throw new Error("User not found.");
        }

        // Invalidate any previous reset tokens
        await this.passwordResetTokenRepository
            .invalidateUserTokens(user.id);

        // Generate a cryptographically secure token
        const resetToken =
            crypto.randomBytes(32).toString("hex");

        const now = new Date();

        // Token valid for 15 minutes
        const expiresAt =
            new Date(
                now.getTime() +
                15 * 60 * 1000
            );

        const resetTokenId =
            uuidv4();

        await this.passwordResetTokenRepository.create(
            {
                id: resetTokenId,
                userId: user.id,
                tokenHash: "",
                expiresAt,
                usedAt: null,
                createdAt: now,
            },
            resetToken
        );

        return {
            resetToken,
            expiresAt,
        };
    }

    public async resetPassword(
        resetToken: string,
        newPassword: string
    ): Promise<void> {

        if (!resetToken || !newPassword) {
            throw new Error(
                "Reset token and new password are required."
            );
        }

        if (newPassword.length < 8) {
            throw new Error(
                "Password must be at least 8 characters."
            );
        }

        const resetSession =
            await this.passwordResetTokenRepository
                .findValidByToken(resetToken);

        if (!resetSession) {
            throw new Error(
                "Invalid or expired reset token."
            );
        }

        const user =
            await this.userRepository.findById(
                resetSession.userId
            );

        if (!user) {
            throw new Error("User not found.");
        }

        const newPasswordHash =
            await hashPassword(newPassword);

        await this.userRepository.updatePassword(
            user.id,
            newPasswordHash
        );

        // Reset token can only be used once
        await this.passwordResetTokenRepository
            .markUsed(resetSession.id);

        // Log out every existing session
        await this.refreshSessionRepository
            .revokeAllForUser(user.id);

        // Invalidate any other reset tokens
        await this.passwordResetTokenRepository
            .invalidateUserTokens(user.id);
    }

    private async issueVerificationCode(
        user: User
    ): Promise<VerificationDeliveryResult> {

        return issueEmailVerificationCode(
            user,
            this.emailVerificationTokenRepository
        );
    }

    private async createSession(user: User) {
        const accessToken =
            generateAccessToken(user.id);

        const refreshToken =
            generateRefreshToken(user.id);

        const refreshSessionId =
            uuidv4();

        const now = new Date();

        const expiresAt = new Date(
            now.getTime() +
            7 * 24 * 60 * 60 * 1000
        );

        await this.refreshSessionRepository.create(
            {
                id: refreshSessionId,
                userId: user.id,
                refreshTokenHash: refreshToken,
                createdAt: now,
                expiresAt,
                revokedAt: null,
            }
        );

        return {
            accessToken,
            refreshToken,
            user: toPublicUser(user),
        };
    }
}
