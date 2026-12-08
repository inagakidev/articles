import { Check } from 'lucide-react';
import SectionHeading, {
    LandingContainer,
} from '@/components/landing/section-heading';
import StatusBadge from '@/components/articles/status-badge';
import type { ArticleStatus } from '@/components/articles/status-badge';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { followPointer } from '@/lib/spotlight';

type Step = {
    status: ArticleStatus;
    title: TranslationKey;
    text: TranslationKey;
    points: TranslationKey[];
};

const steps: Step[] = [
    {
        status: 'draft',
        title: 'landing.how.step1.title',
        text: 'landing.how.step1.text',
        points: ['landing.how.step1.point1', 'landing.how.step1.point2'],
    },
    {
        status: 'review',
        title: 'landing.how.step2.title',
        text: 'landing.how.step2.text',
        points: ['landing.how.step2.point1', 'landing.how.step2.point2'],
    },
    {
        status: 'published',
        title: 'landing.how.step3.title',
        text: 'landing.how.step3.text',
        points: ['landing.how.step3.point1', 'landing.how.step3.point2'],
    },
];

/**
 * Os três estados de um artigo, lado a lado no computador e em coluna no
 * celular. Cada card entra com um "pop" quando aparece na tela.
 */
export default function HowItWorks() {
    const { t } = useTranslation();

    return (
        <section
            id="como"
            aria-labelledby="como-title"
            className="scroll-mt-17 py-[clamp(48px,6vw,80px)]"
        >
            <LandingContainer className="flex flex-col gap-[clamp(40px,6vw,64px)]">
                <SectionHeading
                    id="como-title"
                    eyebrow={t('landing.how.eyebrow')}
                    title={t('landing.how.title')}
                    lead={t('landing.how.lead')}
                />
                <ol className="grid gap-4 lg:grid-cols-3 lg:gap-5">
                    {steps.map((step, index) => (
                        <li key={step.status} className="flex">
                            <div
                                onPointerMove={followPointer}
                                className="stack-pop spotlight relative w-full rounded-card border border-border bg-surface p-[clamp(20px,3vw,32px)] shadow-lg"
                            >
                                <div className="flex min-w-0 flex-col gap-3">
                                    <div className="flex items-center gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="inline-flex size-10 items-center justify-center rounded-full bg-primary font-display text-[1.125rem] font-extrabold text-text-on-primary shadow-primary"
                                        >
                                            {index + 1}
                                        </span>
                                        <StatusBadge status={step.status} />
                                    </div>
                                    <h3 className="text-[clamp(1.375rem,2.4vw,1.75rem)] leading-[1.2] font-extrabold tracking-[-0.02em]">
                                        <span className="sr-only">
                                            {t('landing.how.step_number', {
                                                number: index + 1,
                                            })}
                                        </span>
                                        {t(step.title)}
                                    </h3>
                                    <p className="text-[1.0625rem]/[1.6875rem] text-text-secondary">
                                        {t(step.text)}
                                    </p>
                                    <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
                                        {step.points.map((point) => (
                                            <li
                                                key={point}
                                                className="flex items-center gap-2 text-label font-semibold"
                                            >
                                                <Check
                                                    aria-hidden="true"
                                                    className="size-4 text-primary-text"
                                                />
                                                {t(point)}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </li>
                    ))}
                </ol>
            </LandingContainer>
        </section>
    );
}
