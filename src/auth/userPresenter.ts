import { User } from "../models/user";

export interface PublicUser {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    authProvider: "local" | "google";
    hasPassword: boolean;
    googleLinked: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export function toPublicUser(user: User): PublicUser {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        authProvider: user.authProvider,
        hasPassword: Boolean(user.passwordHash),
        googleLinked: Boolean(user.googleId),
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}
