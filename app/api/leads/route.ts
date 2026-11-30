import { NextResponse } from 'next/server';
import { leadSubmissionSchema } from '@/app/data/leads';
import { createLeadConfirmation, getLeadConfirmationSecret } from './confirmation';

function getAppsScriptUrl() {
    try {
        const url = new URL(process.env.BUDIGERE_APPS_SCRIPT_URL ?? '');
        if (url.origin === 'https://script.google.com' && !url.username && !url.password &&
            /^\/macros\/s\/[\w-]+\/exec\/?$/.test(url.pathname)) {
            return url;
        }
    } catch {
        // Missing or invalid server configuration.
    }
}

export async function POST(request: Request) {
    const submission = leadSubmissionSchema.safeParse(await request.json().catch(() => null));
    if (!submission.success) {
        return Response.json({ message: 'Please check your enquiry details and try again.' }, { status: 400 });
    }

    const url = getAppsScriptUrl();
    const secret = getLeadConfirmationSecret();
    if (!url || !secret) {
        console.error('Budigere lead integration configuration is missing or invalid.');
        return Response.json({ message: 'Online enquiries are temporarily unavailable. Please call us.' }, { status: 503 });
    }

    const { name, phone, ...attribution } = submission.data;
    try {
        const signal = AbortSignal.timeout(12_000);
        let response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name, mobile_number: phone, ...attribution }),
            redirect: 'manual',
            signal,
        });

        // Apps Script Content Service redirects to a one-time response URL. Only fetch the response by GET.
        const location = response.headers.get('location');
        if ((response.status === 302 || response.status === 303) && location) {
            const outputUrl = new URL(location, url);
            if (outputUrl.origin === 'https://script.googleusercontent.com' && !outputUrl.username && !outputUrl.password) {
                response = await fetch(outputUrl, { method: 'GET', redirect: 'manual', signal });
            }
        }

        if (!response.ok || (await response.json())?.ok !== true) {
            throw new Error('Apps Script did not confirm the save.');
        }
    } catch {
        console.error('Budigere Apps Script did not confirm the lead submission.');
        return Response.json({ message: 'We could not confirm your enquiry was saved. Please call us.' }, { status: 502 });
    }

    const response = NextResponse.json({ success: true }, { status: 201 });
    response.cookies.set(createLeadConfirmation(secret));
    return response;
}
