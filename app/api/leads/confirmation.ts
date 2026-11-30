import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

const COOKIE_NAME = 'budigere_lead_confirmation';
const MAX_AGE_SECONDS = 10 * 60;

const credentialsSchema = z.object({
    client_email: z.email(),
    private_key: z.string().min(1),
});

export function readLeadCredentials() {
    return credentialsSchema.parse(JSON.parse(process.env.BUDIGERE_GOOGLE_SERVICE_ACCOUNT_JSON ?? '{}'));
}

function signExpiry(expires: string, privateKey: string) {
    return createHmac('sha256', privateKey)
        .update(`phoenix-budigere:lead-confirmation:v1:${expires}`)
        .digest('hex');
}

export function createLeadConfirmation(privateKey: string) {
    const expires = String(Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS);
    return {
        name: COOKIE_NAME,
        value: `${expires}.${signExpiry(expires, privateKey)}`,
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

    try {
        const expected = signExpiry(expires, readLeadCredentials().private_key);
        return timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'));
    } catch {
        return false;
    }
}
