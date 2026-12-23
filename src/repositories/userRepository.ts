import mongoose from "mongoose";
import { User } from "../models/user";
import { UserModel } from "../database/models/userModel";

function databaseToUser(document: any): User {
    return {
        id: document.id,
        name: document.name,
        email: document.email,
        passwordHash: document.passwordHash,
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
                    updatedAt: new Date(),
                },
            },
            {
                new: true,
            }
        );

        if (!document) {
            return null;
        }

        return databaseToUser(document);
    }
}