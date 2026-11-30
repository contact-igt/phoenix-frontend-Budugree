import { sign } from 'node:crypto';
import { after, NextResponse } from 'next/server';
import { z } from 'zod';
import { BUDIGERE_BRANCH } from '@/app/data/constants';
import { leadSchema, type Lead } from '@/app/data/leads';
import { createLeadConfirmation, readLeadCredentials } from './confirmation';

const SPREADSHEET_ID = '1b6Qfp67_NEYDUYtbon8P9AxREIDYadm3rbY7BGHI2SA';
const SHEETS_URL = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}`;
const LEADS_RANGE = 'Leads!A:F';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

async function getAccessToken(credentials: ReturnType<typeof readLeadCredentials>) {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
    const claims = Buffer.from(JSON.stringify({
        iss: credentials.client_email,
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        aud: TOKEN_URL,
        iat: issuedAt,
        exp: issuedAt + 3600,
    })).toString('base64url');
    const unsigned = `${header}.${claims}`;
    const signature = sign('RSA-SHA256', Buffer.from(unsigned), credentials.private_key)
        .toString('base64url');

    const response = await fetch(TOKEN_URL, {
        method: 'POST',
        body: new URLSearchParams({
            grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            assertion: `${unsigned}.${signature}`,
        }),
        signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Google token request returned HTTP ${response.status}.`);

    const token = z.object({ access_token: z.string().min(1) }).safeParse(await response.json());
    if (!token.success) throw new Error('Google token response was missing an access token.');
    return token.data.access_token;
}

async function appendLead(lead: Lead, timestamp: string, token: string) {
    const range = encodeURIComponent(LEADS_RANGE);
    const url = `${SHEETS_URL}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        // RAW keeps the phone value as text and prevents Sheets from interpreting input as a formula.
        body: JSON.stringify({
            values: [[timestamp, lead.name, `+91 ${lead.phone}`, lead.interest, BUDIGERE_BRANCH.name, lead.selectedPlan ?? '']],
        }),
        signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Google Sheets append returned HTTP ${response.status}.`);

    const result = await response.json();
    if (result?.spreadsheetId !== SPREADSHEET_ID || result.updates?.updatedRows !== 1) {
        throw new Error('Google Sheets did not confirm that one lead was saved.');
    }
}

async function resizeLeadColumns(token: string) {
    const signal = AbortSignal.timeout(8_000);
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const query = new URLSearchParams({
        ranges: LEADS_RANGE,
        fields: 'sheets(properties(sheetId),data(rowData(values(formattedValue)),columnMetadata(pixelSize)))',
    });
    const response = await fetch(`${SHEETS_URL}?${query}`, { headers, signal, cache: 'no-store' });
    if (!response.ok) throw new Error('Could not read lead column data.');

    const result: {
        sheets?: {
            properties: { sheetId: number };
            data?: {
                rowData?: { values?: { formattedValue?: string }[] }[];
                columnMetadata?: { pixelSize?: number }[];
            }[];
        }[];
    } = await response.json();
    const sheet = result.sheets?.[0];
    const grid = sheet?.data?.[0];
    if (!sheet || !grid?.rowData) throw new Error('Lead column data was missing.');

    const widths = Array<number>(6).fill(120);
    for (const row of grid.rowData) {
        row.values?.slice(0, widths.length).forEach(({ formattedValue }, index) => {
            for (const line of (formattedValue ?? '').split('\n')) {
                const estimatedWidth = Array.from(line).length * 8 + 24;
                widths[index] = Math.max(widths[index], Math.min(320, estimatedWidth));
            }
        });
    }

    // Apply bounded widths in one update, without changing any cell or sheet properties.
    const requests = widths.flatMap((pixelSize, index) =>
        pixelSize === grid.columnMetadata?.[index]?.pixelSize ? [] : [{
            updateDimensionProperties: {
                range: { sheetId: sheet.properties.sheetId, dimension: 'COLUMNS', startIndex: index, endIndex: index + 1 },
                properties: { pixelSize },
                fields: 'pixelSize',
            },
        }]
    );
    if (!requests.length) return;

    const update = await fetch(`${SHEETS_URL}:batchUpdate`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ requests }),
        signal,
    });
    if (!update.ok) throw new Error('Could not resize lead columns.');
}

export async function POST(request: Request) {
    const lead = leadSchema.safeParse(await request.json().catch(() => null));
    if (!lead.success) {
        return Response.json({ message: 'Please check your enquiry details and try again.' }, { status: 400 });
    }

    let credentials;
    try {
        credentials = readLeadCredentials();
    } catch {
        console.error('Budigere Google Sheets credentials are missing or invalid.');
        return Response.json({ message: 'Online enquiries are temporarily unavailable. Please call us.' }, { status: 503 });
    }

    let token: string;
    try {
        const timestamp = new Date().toISOString();
        token = await getAccessToken(credentials);
        await appendLead(lead.data, timestamp, token);
    } catch (error) {
        console.error('Budigere lead save failed:', error instanceof Error ? error.name : 'Unknown error');
        return Response.json({ message: 'We could not confirm your enquiry was saved. Please call us.' }, { status: 502 });
    }

    try {
        after(() => resizeLeadColumns(token).catch(() => console.warn('Budigere lead column resize failed.')));
    } catch {
        console.warn('Budigere lead column resize could not be scheduled.');
    }
    const response = NextResponse.json({ success: true }, { status: 201 });
    response.cookies.set(createLeadConfirmation(credentials.private_key));
    return response;
}
