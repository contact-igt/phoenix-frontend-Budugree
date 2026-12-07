import { z } from 'zod';

export type PlanSelection = { title: string };

export const UTM_FIELDS = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'utm_id',
] as const;
export const UTM_MAX_LENGTH = 500;

export const leadSchema = z.strictObject({
    name: z.string().trim()
        .min(2, 'Name must be at least 2 characters.')
        .max(100, 'Name must be 100 characters or fewer.')
        .regex(/^[^\u0000-\u001f\u007f]+$/u, 'Enter a valid name.'),
    email: z.string().trim().email("Enter a valid email address.").max(254),
    phone: z.string().trim().max(32).transform((value, ctx) => {
        const mobile = value.replace(/[ ()-]/g, '').match(/^(?:\+?91)?([0-9]{10})$/);
        if (!mobile) {
            ctx.addIssue({ code: 'custom', message: 'Enter a valid 10-digit mobile number.' });
            return z.NEVER;
        }
        return `+91${mobile[1]}`;
    }),
});

const utmValue = z.string().trim().max(UTM_MAX_LENGTH).default('');
const utmShape = Object.fromEntries(UTM_FIELDS.map(field => [field, utmValue])) as
    Record<(typeof UTM_FIELDS)[number], typeof utmValue>;
export const leadSubmissionSchema = leadSchema.extend(utmShape);

export type Lead = z.infer<typeof leadSchema>;
