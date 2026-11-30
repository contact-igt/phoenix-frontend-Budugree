import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'budigere_lead_confirmation';
const MAX_AGE_SECONDS = 10 * 60;

export function getLeadConfirmationSecret() {
    const secret = process.env.BUDIGERE_CONFIRMATION_SECRET?.trim();
    return secret && secret.length >= 32 ? secret : undefined;
}

function signExpiry(expires: string, secret: string) {
    return createHmac('sha256', secret)
        .update(`phoenix-budigere:lead-confirmation:v1:${expires}`)
        .digest('hex');
}

export function createLeadConfirmation(secret: string) {
    const expires = String(Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS);
    return {
        name: COOKIE_NAME,
        value: `${expires}.${signExpiry(expires, secret)}`,
        maxAge: MAX_AGE_SECONDS,
        path: '/thank-you',
        httpOnly: true,
        sameSite: 'lax' as const,
        secure: process.env.NODE_ENV === 'production',
    };
}

export { COOKIE_NAME as LEAD_CONFIRMATION_COOKIE };

export function hasLeadConfirmation(value?: string) {
    const match = value?.match(/^(\d{10})\.([0-9a-f]{64})$/);
    if (!match) return false;

    const [, expires, signature] = match;
    if (Number(expires) <= Math.floor(Date.now() / 1000)) return false;

    const secret = getLeadConfirmationSecret();
    if (!secret) return false;

    const expected = signExpiry(expires, secret);
    return timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'));
}
