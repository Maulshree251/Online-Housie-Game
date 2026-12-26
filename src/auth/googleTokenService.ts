import { OAuth2Client } from "google-auth-library";

export interface VerifiedGoogleProfile {
    googleId: string;
    email: string;
    name: string;
    emailVerified: boolean;
}

function getGoogleAudiences(): string[] {
    return [
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_ANDROID_CLIENT_ID,
        process.env.GOOGLE_IOS_CLIENT_ID,
    ]
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value));
}

export async function verifyGoogleIdToken(
    idToken: string
): Promise<VerifiedGoogleProfile> {

    const audiences = getGoogleAudiences();

    if (audiences.length === 0) {
        throw new Error(
            "Google sign-in is not configured on the server."
        );
    }

    const client = new OAuth2Client();

    const ticket = await client.verifyIdToken({
        idToken,
        audience: audiences,
    });

    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email) {
        throw new Error("Invalid Google account token.");
    }

    if (!payload.email_verified) {
        throw new Error("Google account email is not verified.");
    }

    const email = payload.email.trim().toLowerCase();
    const name =
        payload.name?.trim() ||
        email.split("@")[0] ||
        "Tambola Player";

    return {
        googleId: payload.sub,
        email,
        name,
        emailVerified: true,
    };
}
