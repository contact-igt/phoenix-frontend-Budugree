'use client';

import React, { useState, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { BUDIGERE_BRANCH } from '@/app/data/constants';
import { leadSchema, type Lead, type PlanSelection } from '@/app/data/leads';
import useUTMSource, { getLeadAttribution } from '@/app/hooks/useUTMSource';
import styles from './styles.module.css';

interface LeadFormProps {
    title?: string;
    showTitle?: boolean;
    selectedPlan?: PlanSelection;
}

function LeadFormInner({
    title = "Get your chance to start your free trial",
    showTitle = true,
    selectedPlan,
}: LeadFormProps) {
    useUTMSource();
    const searchParams = useSearchParams();
    const planParam = selectedPlan?.title ?? searchParams.get('plan');
    const plan = BUDIGERE_BRANCH.offers.find(offer =>
        offer.title === planParam || offer.title.toLowerCase().replaceAll(' ', '-') === planParam
    );
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<Lead>({
        resolver: zodResolver(leadSchema),
    });

    const onSubmit = async (data: Lead) => {
        setSubmitError(null);
        try {
            const response = await fetch('/api/leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...data, ...getLeadAttribution() }),
            });
            const result = await response.json();
            if (!response.ok || result.success !== true) {
                setSubmitError(result.message || 'We could not confirm your enquiry was saved. Please call us.');
                return;
            }

            window.location.assign('/thank-you');
        } catch {
            setSubmitError('We could not confirm your enquiry was saved. Please call us.');
        }
    };

    return (
        <div className={styles.formCard}>
            {showTitle && <h3 className={styles.formHeading}>{title}</h3>}
            {plan && (
                <div className={styles.planBadge}>
                    PLAN: <span className={styles.planName}>{plan.title}</span>
                </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className={styles.inputGroup}>
                    <input
                        {...register("name")}
                        type="text"
                        placeholder="NAME"
                        aria-label="Name"
                        autoComplete="name"
                        className={styles.input}
                        disabled={isSubmitting}
                    />
                    {errors.name && (
                        <p className={styles.errorText}>{errors.name.message}</p>
                    )}
                </div>

                <div className={styles.inputGroup}>
                    <input
                        {...register("email")}
                        type="email"
                        placeholder="EMAIL"
                        aria-label="Email"
                        autoComplete="email"
                        className={styles.input}
                        disabled={isSubmitting}
                    />
                    {errors.email && (
                        <p className={styles.errorText}>{errors.email.message}</p>
                    )}
                </div>

                <div className={styles.inputGroup}>
                    <input
                        {...register("phone")}
                        type="tel"
                        placeholder="PHONE NUMBER"
                        aria-label="Phone Number"
                        autoComplete="tel-national"
                        className={styles.input}
                        disabled={isSubmitting}
                    />
                    {errors.phone && (
                        <p className={styles.errorText}>{errors.phone.message}</p>
                    )}
                </div>

                <button
                    className={styles.submitButton}
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'SUBMITTING...' : 'CLAIM FREE TRIAL'}
                </button>

                {submitError && (
                    <p className={styles.submitError} role="alert">
                        {submitError}
                    </p>
                )}
            </form>
        </div>
    );
}

export default function LeadForm(props: LeadFormProps) {
    return (
        <Suspense fallback={null}>
            <LeadFormInner {...props} />
        </Suspense>
    );
}
