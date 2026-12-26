import nodemailer, { Transporter } from "nodemailer";

export interface VerificationEmailResult {
    delivered: boolean;
}

let cachedTransporter: Transporter | null = null;

function isSmtpConfigured(): boolean {
    return Boolean(process.env.SMTP_HOST);
}

function getTransporter(): Transporter | null {
    if (!isSmtpConfigured()) {
        return null;
    }

    if (cachedTransporter) {
        return cachedTransporter;
    }

    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    cachedTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure:
            process.env.SMTP_SECURE === "true" ||
            port === 465,
        auth: user
            ? {
                user,
                pass,
            }
            : undefined,
    });

    return cachedTransporter;
}

export function isEmailDeliveryConfigured(): boolean {
    return isSmtpConfigured();
}

export async function sendVerificationEmail(
    to: string,
    name: string,
    code: string
): Promise<VerificationEmailResult> {

    const transporter = getTransporter();

    if (!transporter) {
        console.warn(
            `[email] SMTP is not configured. Verification code for ${to}: ${code}`
        );

        return { delivered: false };
    }

    const from =
        process.env.EMAIL_FROM ||
        "TambolaNight <no-reply@tambolanight.app>";

    try {
        await transporter.sendMail({
            from,
            to,
            subject: "Your TambolaNight verification code",
            text: `Hi ${name},\n\nYour TambolaNight verification code is ${code}.\n\nThis code expires in 15 minutes. If you did not create an account, you can ignore this email.`,
            html: `
                <div style="font-family: Arial, sans-serif; color: #1f172a;">
                    <h2>Verify your email</h2>
                    <p>Hi ${escapeHtml(name)},</p>
                    <p>Your TambolaNight verification code is:</p>
                    <p style="font-size: 30px; font-weight: 800; letter-spacing: 6px;">${code}</p>
                    <p>This code expires in 15 minutes.</p>
                    <p>If you did not create an account, you can ignore this email.</p>
                </div>
            `,
        });

        return { delivered: true };
    } catch (error) {
        console.error(
            `[email] Failed to send verification email to ${to}:`,
            error
        );

        return { delivered: false };
    }
}

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
