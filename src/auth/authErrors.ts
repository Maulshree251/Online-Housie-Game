export class AuthError extends Error {
    public readonly statusCode: number;
    public readonly code: string;

    constructor(
        message: string,
        code: string,
        statusCode: number = 400
    ) {
        super(message);
        this.name = "AuthError";
        this.code = code;
        this.statusCode = statusCode;
    }
}
