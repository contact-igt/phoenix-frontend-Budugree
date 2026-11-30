import { z } from 'zod';
import { BUDIGERE_BRANCH, type Offer } from './constants';

export const INTERESTS = ['Gym Membership', 'Personal Training', 'Both'] as const;

export type PlanSelection = { title: string };

export const PLAN_INTEREST = {
    gym: 'Gym Membership',
    pt: 'Personal Training',
} satisfies Record<Offer['category'], (typeof INTERESTS)[number]>;

export const leadSchema = z.strictObject({
    name: z.string().trim()
        .min(2, 'Name must be at least 2 characters.')
        .max(100, 'Name must be 100 characters or fewer.')
        .regex(/^[^\u0000-\u001f\u007f]+$/u, 'Enter a valid name.'),
    phone: z.string().trim().regex(/^[0-9]{10}$/, 'Phone number must be 10 digits.'),
    interest: z.enum(INTERESTS, { error: 'Please select an interest.' }),
    selectedPlan: z.string().optional(),
}).superRefine(({ selectedPlan, interest }, ctx) => {
    if (selectedPlan === undefined) return;

    const plan = BUDIGERE_BRANCH.offers.find(offer => offer.title === selectedPlan);
    if (!plan) {
        ctx.addIssue({ code: 'custom', path: ['selectedPlan'], message: 'Select a valid plan.' });
    } else if (interest !== PLAN_INTEREST[plan.category] && interest !== 'Both') {
        ctx.addIssue({
            code: 'custom',
            path: ['interest'],
            message: 'Choose an interest that matches your plan, or select Both.',
        });
    }
});

export type Lead = z.infer<typeof leadSchema>;
