import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { hasLeadConfirmation, LEAD_CONFIRMATION_COOKIE } from '@/app/api/leads/confirmation';
import ThankYouContent from './ThankYouContent';

export default async function ThankYouPage() {
    const confirmation = (await cookies()).get(LEAD_CONFIRMATION_COOKIE);
    if (!hasLeadConfirmation(confirmation?.value)) redirect('/#hero-form');

    return <ThankYouContent />;
}
