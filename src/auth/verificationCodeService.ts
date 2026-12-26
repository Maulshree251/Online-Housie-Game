import crypto from "crypto";

export function generateVerificationCode(): string {
    return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashVerificationCode(code: string): string {
    return crypto
        .createHash("sha256")
        .update(code)
        .digest("hex");
}

export function verificationCodeMatches(
    code: string,
    codeHash: string
): boolean {
    const candidateHash = hashVerificationCode(code);

    const candidateBuffer = Buffer.from(candidateHash, "hex");
    const expectedBuffer = Buffer.from(codeHash, "hex");

    if (candidateBuffer.length !== expectedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(candidateBuffer, expectedBuffer);
}
