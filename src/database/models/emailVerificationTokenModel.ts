import mongoose, {
    Schema,
    Document,
} from "mongoose";

export interface EmailVerificationTokenDocument
    extends Document {

    id: string;
    userId: string;
    codeHash: string;
    expiresAt: Date;
    usedAt: Date | null;
    attempts: number;
    createdAt: Date;
}

const emailVerificationTokenSchema =
    new Schema<EmailVerificationTokenDocument>(
        {
            id: {
                type: String,
                required: true,
                unique: true,
            },

            userId: {
                type: String,
                required: true,
                index: true,
            },

            codeHash: {
                type: String,
                required: true,
            },

            expiresAt: {
                type: Date,
                required: true,
                index: true,
            },

            usedAt: {
                type: Date,
                default: null,
            },

            attempts: {
                type: Number,
                default: 0,
            },

            createdAt: {
                type: Date,
                default: Date.now,
            },
        }
    );

export const EmailVerificationTokenModel =
    mongoose.model<EmailVerificationTokenDocument>(
        "EmailVerificationToken",
        emailVerificationTokenSchema
    );
