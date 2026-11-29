import { Head, Link } from '@inertiajs/react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { useDates } from '@/lib/dates';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { privacy } from '@/routes/policies';

type Stage = 'confirm' | 'review' | 'answered';

type Props = {
    protocol: string;
    email: string;
    stage: Stage;
    receivedAt: string;
    confirmedAt: string | null;
    /** Até quando a resposta sai; nulo antes da confirmação. */
    dueAt: string | null;
};

const STEPS = ['received', 'confirm', 'review', 'answer'] as const;

/** Em que posição da lista está cada etapa da página. */
const CURRENT: Record<Stage, number> = { confirm: 1, review: 2, answered: 4 };

/**
 * O pedido de dados depois do envio e do link do e-mail (prancha "Pedido
 * recebido", RF-386, RF-387): o número do pedido e as etapas, com a atual
 * marcada. Depois da confirmação, a mesma página mostra a análise.
 */
export default function DataRequestStatus({
    protocol,
    email,
    stage,
    receivedAt,
    dueAt,
}: Props) {
    const { t, locale } = useTranslation();
    const { shortDate, time } = useDates();
    const [copied, copy] = useClipboard();
    const current = CURRENT[stage];

    const detail: Record<(typeof STEPS)[number], string> = {
        received: `${shortDate(receivedAt, locale)}, ${time(receivedAt, locale)}`,
        confirm: t('privacy.status.steps.confirm_text'),
        review: dueAt
            ? t('privacy.status.steps.review_due', {
                  date: shortDate(dueAt, locale),
              })
            : t('privacy.status.steps.review_text'),
        answer: t('privacy.status.steps.answer_text'),
    };

    return (
        <>
            <Head title={t(`privacy.status.title.${stage}`)} />

            <div className="mx-auto flex w-full max-w-160 flex-col gap-6 px-4 pt-8 pb-16 sm:px-8 sm:pt-12 sm:pb-24">
                <section
                    aria-labelledby="pedido-status-titulo"
                    className="flex flex-col gap-6 rounded-section border border-border bg-surface p-6 sm:p-8"
                >
                    <div className="flex flex-col gap-2">
                        <h1
                            id="pedido-status-titulo"
                            className="font-display text-[clamp(1.75rem,3.5vw,2.25rem)] leading-[1.2] font-extrabold tracking-[-0.02em]"
                        >
                            {t(`privacy.status.title.${stage}`)}
                        </h1>
                        <p className="text-body text-text-secondary">
                            {t(`privacy.status.text.${stage}`, {
                                email,
                                date: dueAt ? shortDate(dueAt, locale) : '',
                            })}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-muted px-4 py-3.5">
                        <span className="flex flex-col">
                            <span className="text-caption font-bold tracking-[0.06em] text-text-secondary uppercase">
                                {t('privacy.status.protocol')}
                            </span>
                            <strong className="font-mono text-[1.125rem]">
                                {protocol}
                            </strong>
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="md"
                            onClick={() => void copy(protocol)}
                        >
                            {copied === protocol ? (
                                <Check aria-hidden="true" />
                            ) : (
                                <Copy aria-hidden="true" />
                            )}
                            {copied === protocol
                                ? t('privacy.status.copied')
                                : t('privacy.status.copy')}
                        </Button>
                        <span role="status" className="sr-only">
                            {copied === protocol
                                ? t('privacy.status.copied')
                                : ''}
                        </span>
                    </div>

                    <ol
                        aria-label={t('privacy.status.steps_label')}
                        className="flex flex-col"
                    >
                        {STEPS.map((step, index) => {
                            const done = index < current;
                            const now = index === current;

                            return (
                                <li
                                    key={step}
                                    aria-current={now ? 'step' : undefined}
                                    className="relative flex gap-3.5 pb-5 last:pb-0"
                                >
                                    {index < STEPS.length - 1 && (
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'absolute top-7 bottom-0 left-3.5 w-0.5 -translate-x-1/2',
                                                done
                                                    ? 'bg-primary'
                                                    : 'bg-border',
                                            )}
                                        />
                                    )}
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'relative inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-caption font-extrabold',
                                            done &&
                                                'border-primary bg-primary text-text-on-primary',
                                            now &&
                                                'border-primary bg-surface text-primary-text',
                                            !done &&
                                                !now &&
                                                'border-border bg-surface text-text-secondary',
                                        )}
                                    >
                                        {done ? (
                                            <Check className="size-4" />
                                        ) : (
                                            index + 1
                                        )}
                                    </span>
                                    <span className="flex flex-col gap-0.5">
                                        <strong className="text-label">
                                            {t(
                                                `privacy.status.steps.${step}` as TranslationKey,
                                            )}
                                            {(done || now) && (
                                                <span className="ml-2 rounded-md bg-surface-muted px-1.5 py-0.5 text-caption font-bold text-text-secondary">
                                                    {done
                                                        ? t(
                                                              'privacy.status.done',
                                                          )
                                                        : t(
                                                              'privacy.status.current',
                                                          )}
                                                </span>
                                            )}
                                        </strong>
                                        <span className="text-meta text-text-secondary">
                                            {detail[step]}
                                        </span>
                                    </span>
                                </li>
                            );
                        })}
                    </ol>

                    {stage === 'confirm' && (
                        <p className="text-meta text-text-secondary">
                            {t('privacy.status.spam')}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-3">
                        <Button asChild variant="secondary" size="lg">
                            <Link href={privacy()}>
                                {t('privacy.status.back')}
                            </Link>
                        </Button>
                        <Button asChild variant="ghost" size="lg">
                            <Link href={home()}>
                                {t('privacy.status.home')}
                            </Link>
                        </Button>
                    </div>
                </section>
            </div>
        </>
    );
}
