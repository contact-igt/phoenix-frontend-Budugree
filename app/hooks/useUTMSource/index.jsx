import { useEffect } from 'react';
import { UTM_FIELDS, UTM_MAX_LENGTH } from '@/app/data/leads';

const CAMPAIGN_KEY = 'budigere_utm';

function utmValue(value) {
    return typeof value === 'string' ? value.trim().slice(0, UTM_MAX_LENGTH) : '';
}

export function getLeadAttribution() {
    const params = new URLSearchParams(window.location.search);
    const hasCampaign = UTM_FIELDS.some(field => utmValue(params.get(field)));
    let saved = null;
    let legacySource = '';
    try {
        saved = JSON.parse(localStorage.getItem(CAMPAIGN_KEY) || 'null');
        legacySource = utmValue(localStorage.getItem('utm_source'));
    } catch {
        // The current URL still works when storage is unavailable.
    }

    const attribution = Object.fromEntries(UTM_FIELDS.map(field => [
        field,
        utmValue(hasCampaign ? params.get(field) : saved?.[field]),
    ]));
    if (!hasCampaign && !saved) {
        const referrer = document.referrer ? new URL(document.referrer) : null;
        const referredBy = referrer && referrer.origin !== window.location.origin ? referrer.hostname : '';
        attribution.utm_source = legacySource || referredBy || 'direct';
    }

    try {
        localStorage.setItem(CAMPAIGN_KEY, JSON.stringify(attribution));
    } catch {
        // Use the collected values for this page even without storage.
    }
    return attribution;
}

export default function useUTMSource() {
    useEffect(() => {
        getLeadAttribution();
    }, []);
}
