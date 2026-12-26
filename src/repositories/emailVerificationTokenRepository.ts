import {
    EmailVerificationTokenModel,
    EmailVerificationTokenDocument,
} from "../database/models/emailVerificationTokenModel";
import { EmailVerificationToken } from "../models/emailVerificationToken";
import { hashVerificationCode } from "../auth/verificationCodeService";

export class EmailVerificationTokenRepository {

    public async create(
        token: EmailVerificationToken,
        rawCode: string
    ): Promise<EmailVerificationToken> {

        const document =
            await EmailVerificationTokenModel.create({
                id: token.id,
                userId: token.userId,
                codeHash: hashVerificationCode(rawCode),
                expiresAt: token.expiresAt,
                usedAt: token.usedAt,
                attempts: token.attempts,
                createdAt: token.createdAt,
            });

        return this.databaseToToken(document);
    }

    public async findLatestActiveForUser(
        userId: string
    ): Promise<EmailVerificationToken | null> {

        const document =
            await EmailVerificationTokenModel.findOne({
                userId,
                usedAt: null,
                expiresAt: {
                    $gt: new Date(),
                },
            })
                .sort({ createdAt: -1 })
                .lean();

        if (!document) {
            return null;
        }

        return this.databaseToToken(document);
    }

    public async markUsed(
        id: string
    ): Promise<void> {

        await EmailVerificationTokenModel.updateOne(
            {
                id,
                usedAt: null,
            },
            {
                $set: {
                    usedAt: new Date(),
                },
            }
        );
    }

    public async incrementAttempts(
        id: string
    ): Promise<void> {

        await EmailVerificationTokenModel.updateOne(
            { id },
            {
                $inc: {
                    attempts: 1,
                },
            }
        );
    }

    public async invalidateUserTokens(
        userId: string
    ): Promise<void> {

        await EmailVerificationTokenModel.updateMany(
            {
                userId,
                usedAt: null,
            },
            {
                $set: {
                    usedAt: new Date(),
                },
            }
        );
    }

    public async deleteAllForUser(
        userId: string
    ): Promise<void> {

        await EmailVerificationTokenModel.deleteMany({
            userId,
        });
    }

    private databaseToToken(
        document: EmailVerificationTokenDocument
    ): EmailVerificationToken {

        return {
            id: document.id,
            userId: document.userId,
            codeHash: document.codeHash,
            expiresAt: document.expiresAt,
            usedAt: document.usedAt,
            attempts: document.attempts ?? 0,
            createdAt: document.createdAt,
        };
    }
}
