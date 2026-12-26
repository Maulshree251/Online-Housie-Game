export type AuthProvider = "local" | "google";

export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string | null;
    emailVerified: boolean;
    authProvider: AuthProvider;
    googleId: string | null;
    createdAt: Date;
    updatedAt: Date;
}
