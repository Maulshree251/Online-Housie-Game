import mongoose from "mongoose";
import { User } from "../models/user";
import { UserModel } from "../database/models/userModel";

function databaseToUser(document: any): User {
    return {
        id: document.id,
        name: document.name,
        email: document.email,
        passwordHash: document.passwordHash ?? null,
        emailVerified: document.emailVerified !== false,
        authProvider:
            document.authProvider === "google"
                ? "google"
                : "local",
        googleId: document.googleId ?? null,
        createdAt: new Date(document.createdAt),
        updatedAt: new Date(document.updatedAt),
    };
}

export class UserRepository {

    public async create(user: User): Promise<User> {
        const document = await UserModel.create({
            id: user.id,
            name: user.name,
            email: user.email,
            passwordHash: user.passwordHash,
            emailVerified: user.emailVerified,
            authProvider: user.authProvider,
            googleId: user.googleId,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        });

        return databaseToUser(document);
    }

    public async findByEmail(
        email: string
    ): Promise<User | null> {

        const document = await UserModel
            .findOne({ email: email.toLowerCase() })
            .lean();

        if (!document) {
            return null;
        }

        return databaseToUser(document);
    }

    public async findById(
        userId: string
    ): Promise<User | null> {

        const document = await UserModel
            .findOne({ id: userId })
            .lean();

        if (!document) {
            return null;
        }

        return databaseToUser(document);
    }

    public async findByGoogleId(
        googleId: string
    ): Promise<User | null> {

        const document = await UserModel
            .findOne({ googleId })
            .lean();

        if (!document) {
            return null;
        }

        return databaseToUser(document);
    }

    public async findNamesByIds(
        userIds: string[]
    ): Promise<Map<string, string>> {
        if (mongoose.connection.readyState !== 1) {
            return new Map();
        }

        const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
        if (uniqueIds.length === 0) {
            return new Map();
        }

        const documents = await UserModel
            .find({ id: { $in: uniqueIds } })
            .select({ id: 1, name: 1, _id: 0 })
            .lean();

        const names = new Map<string, string>();
        for (const doc of documents) {
            if (doc.id && doc.name) {
                names.set(doc.id, doc.name);
            }
        }
        return names;
    }

    public async updatePassword(
        userId: string,
        passwordHash: string
    ): Promise<void> {

        await UserModel.updateOne(
            { id: userId },
            {
                $set: {
                    passwordHash,
                    updatedAt: new Date(),
                },
            }
        );
    }

    public async markEmailVerified(
        userId: string
    ): Promise<void> {

        await UserModel.updateOne(
            { id: userId },
            {
                $set: {
                    emailVerified: true,
                    updatedAt: new Date(),
                },
            }
        );
    }

    public async linkGoogleAccount(
        userId: string,
        googleId: string,
        emailVerified: boolean
    ): Promise<User | null> {

        const document = await UserModel.findOneAndUpdate(
            { id: userId },
            {
                $set: {
                    googleId,
                    ...(emailVerified
                        ? { emailVerified: true }
                        : {}),
                    updatedAt: new Date(),
                },
            },
            {
                returnDocument: "after",
            }
        ).lean();

        if (!document) {
            return null;
        }

        return databaseToUser(document);
    }

    public async updateProfile(
        userId: string,
        updates: {
            name?: string;
            email?: string;
        }
    ): Promise<User | null> {

        const document = await UserModel.findOneAndUpdate(
            { id: userId },
            {
                $set: {
                    ...updates,
                    ...(updates.email !== undefined
                        ? { emailVerified: false }
                        : {}),
                    updatedAt: new Date(),
                },
            },
            {
                returnDocument: "after",
            }
        ).lean();

        if (!document) {
            return null;
        }

        return databaseToUser(document);
    }

    public async deleteById(
        userId: string
    ): Promise<boolean> {

        const result = await UserModel.deleteOne({
            id: userId,
        });

        return result.deletedCount > 0;
    }
}
