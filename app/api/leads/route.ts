import { NextResponse } from 'next/server';
import { leadSubmissionSchema } from '@/app/data/leads';
import { createLeadConfirmation, getLeadConfirmationSecret } from './confirmation';

function getLeadApiUrl() {
    const base = process.env.PHOENIX_LEADS_API_BASE_URL ??
        (process.env.NODE_ENV === 'development' ? 'http://localhost:8000/api/v1' : '');
    return base ? `${base.replace(/\/+$/, '')}/phoenix-fitness/branch/register` : '';
}

export async function POST(request: Request) {
    const submission = leadSubmissionSchema.safeParse(await request.json().catch(() => null));
    if (!submission.success) {
        return Response.json({ message: 'Please check your enquiry details and try again.' }, { status: 400 });
    }

    const url = getLeadApiUrl();
    const secret = getLeadConfirmationSecret();
    if (!url || !secret) {
        console.error('Budigere lead integration configuration is missing or invalid.');
        return Response.json({ message: 'Online enquiries are temporarily unavailable. Please call us.' }, { status: 503 });
    }

    const { name, phone, ...attribution } = submission.data;
    try {
        const signal = AbortSignal.timeout(12_000);
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Client-Key': process.env.PHOENIX_LEADS_CLIENT_KEY || 'phoenix_fitness',
            },
            body: JSON.stringify({
                requestId: crypto.randomUUID(), name, mobile_number: phone,
                branch: 'Budegere Cross', ...attribution,
            }),
            signal,
        });

        if (!response.ok || (await response.json())?.success !== true) {
            throw new Error('Invictus backend did not confirm the save.');
        }
    } catch {
        console.error('Budigere Invictus backend did not confirm the lead submission.');
        return Response.json({ message: 'We could not confirm your enquiry was saved. Please call us.' }, { status: 502 });
    }

    const response = NextResponse.json({ success: true }, { status: 201 });
    response.cookies.set(createLeadConfirmation(secret));
    return response;
}
