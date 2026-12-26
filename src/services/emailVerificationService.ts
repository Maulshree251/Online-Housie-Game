import { v4 as uuidv4 } from "uuid";
import { User } from "../models/user";
import { EmailVerificationTokenRepository } from "../repositories/emailVerificationTokenRepository";
import { generateVerificationCode } from "../auth/verificationCodeService";
import { sendVerificationEmail } from "./emailService";

export const EMAIL_VERIFICATION_CODE_TTL_MS = 15 * 60 * 1000;

export interface VerificationDeliveryResult {
    delivered: boolean;
    expiresAt: Date;
    devCode?: string;
}

export async function issueEmailVerificationCode(
    user: User,
    tokenRepository: EmailVerificationTokenRepository
): Promise<VerificationDeliveryResult> {

    await tokenRepository.invalidateUserTokens(user.id);

    const code = generateVerificationCode();
    const now = new Date();
    const expiresAt = new Date(
        now.getTime() + EMAIL_VERIFICATION_CODE_TTL_MS
    );

    await tokenRepository.create(
        {
            id: uuidv4(),
            userId: user.id,
            codeHash: "",
            expiresAt,
            usedAt: null,
            attempts: 0,
            createdAt: now,
        },
        code
    );

    const { delivered } =
        await sendVerificationEmail(
            user.email,
            user.name,
            code
        );

    const devCode =
        !delivered &&
        process.env.NODE_ENV !== "production"
            ? code
            : undefined;

    return {
        delivered,
        expiresAt,
        ...(devCode ? { devCode } : {}),
    };
}
