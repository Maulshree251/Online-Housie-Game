import mongoose, { Schema, Document } from "mongoose";

export interface UserDocument extends Document {
    id: string;
    name: string;
    email: string;
    passwordHash: string | null;
    emailVerified: boolean;
    authProvider: "local" | "google";
    googleId: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
    {
        id: {
            type: String,
            required: true,
            unique: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        passwordHash: {
            type: String,
            default: null,
        },

        emailVerified: {
            type: Boolean,
            // Legacy accounts created before email verification
            // existed are treated as verified.
            default: true,
        },

        authProvider: {
            type: String,
            enum: ["local", "google"],
            default: "local",
        },

        googleId: {
            type: String,
            default: null,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

export const UserModel = mongoose.model<UserDocument>(
    "User",
    userSchema
);
