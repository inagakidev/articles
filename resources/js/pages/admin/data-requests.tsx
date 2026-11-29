import { Form, Head } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';
import FormField from '@/components/ui/form-field';
import Pagination from '@/components/ui/pagination';
import SegmentedNav from '@/components/ui/segmented-nav';
import { Spinner } from '@/components/ui/spinner';
import Textarea from '@/components/ui/textarea';
import { useDates } from '@/lib/dates';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { dataRequests } from '@/routes/admin';
import { answer as answerRoute } from '@/routes/admin/data-requests';

type Status = 'in_review' | 'answered';

type RequestItem = {
    id: number;
    protocol: string;
    type: string;
    name: string;
    email: string;
    details: string | null;
    confirmedAt: string | null;
    dueAt: string | null;
    late: boolean;
    answer: string | null;
    answeredAt: string | null;
    answeredBy: string | null;
};

type Props = {
    filters: { status: Status };
    openCount: number;
    requests: {
        data: RequestItem[];
        currentPage: number;
        lastPage: number;
        total: number;
    };
};

const STATUSES: Status[] = ['in_review', 'answered'];

function listUrl(status: Status, page = 1): string {
    const query: Record<string, string | number> = {};

    if (status !== 'in_review') query.status = status;
    if (page > 1) query.page = page;

    return dataRequests({ query }).url;
}

/**
 * Pedidos de dados no painel (RF-388, D102; sem prancha, no padrão de
 * "Contestações"): o que a pessoa pediu, o prazo de 15 dias e a resposta,
 * que vai por e-mail e fica na auditoria.
 */
export default function DataRequests({ filters, openCount, requests }: Props) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('privacy.requests.title')} />

            <div>
                <h1 className="font-display text-[1.875rem]/[2.375rem] font-extrabold tracking-[-0.02em]">
                    {t('privacy.requests.title')}
                </h1>
                <p className="mt-1.5 text-label text-text-secondary">
                    {t('privacy.requests.lead')}
                </p>
            </div>

            <SegmentedNav
                label={t('privacy.requests.status_label')}
                current={filters.status}
                items={STATUSES.map((status) => ({
                    key: status,
                    href: listUrl(status),
                    label:
                        status === 'in_review'
                            ? t('privacy.requests.tabs.in_review', {
                                  count: openCount,
                              })
                            : t('privacy.requests.tabs.answered'),
                }))}
            />

            {requests.total === 0 ? (
                <EmptyState
                    Icon={ShieldCheck}
                    title={t('privacy.requests.empty')}
                    text={t('privacy.requests.empty_text')}
                    className="rounded-card border border-border bg-surface"
                />
            ) : (
                <>
                    <ul className="flex flex-col gap-4">
                        {requests.data.map((item) => (
                            <RequestCard key={item.id} item={item} />
                        ))}
                    </ul>
                    <Pagination
                        current={requests.currentPage}
                        last={requests.lastPage}
                        href={(page) => listUrl(filters.status, page)}
                    />
                </>
            )}
        </>
    );
}

function RequestCard({ item }: { item: RequestItem }) {
    const { t, locale } = useTranslation();
    const { shortDate } = useDates();
    const titleId = `pedido-${item.id}`;

    return (
        <li>
            <section
                aria-labelledby={titleId}
                className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6"
            >
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-caption font-bold text-text-secondary">
                            {item.protocol}
                        </span>
                        <h2 id={titleId} className="text-label font-bold">
                            {t(
                                `privacy.request.types.${item.type}` as TranslationKey,
                            )}
                        </h2>
                        <span className="text-meta text-text-secondary">
                            {item.name} · {item.email}
                        </span>
                    </div>
                    {item.dueAt && !item.answeredAt && (
                        <span
                            className={cn(
                                'rounded-md px-2 py-0.5 text-caption font-bold',
                                item.late
                                    ? 'bg-danger-bg text-danger-on-bg'
                                    : 'bg-surface-muted',
                            )}
                        >
                            {item.late
                                ? `${t('privacy.requests.late')} · `
                                : ''}
                            {t('privacy.requests.due', {
                                date: shortDate(item.dueAt, locale),
                            })}
                        </span>
                    )}
                </div>

                <div className="flex flex-col gap-1 rounded-2xl bg-surface-muted p-4 text-meta">
                    {item.confirmedAt && (
                        <span className="text-caption font-bold tracking-[0.06em] text-text-secondary uppercase">
                            {t('privacy.requests.confirmed', {
                                date: shortDate(item.confirmedAt, locale),
                            })}
                        </span>
                    )}
                    {item.details ? (
                        <q className="text-body whitespace-pre-line">
                            {item.details}
                        </q>
                    ) : (
                        <span className="text-text-secondary">
                            {t('privacy.requests.no_details')}
                        </span>
                    )}
                </div>

                {item.answeredAt ? (
                    <div className="flex flex-col gap-1 text-meta">
                        <strong>
                            {t('privacy.requests.answered_by', {
                                name: item.answeredBy ?? '—',
                                date: shortDate(item.answeredAt, locale),
                            })}
                        </strong>
                        <p className="whitespace-pre-line text-text-secondary">
                            {item.answer}
                        </p>
                    </div>
                ) : (
                    <Form
                        {...answerRoute.form(item.id)}
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <FormField
                                    id={`${titleId}-resposta`}
                                    label={t('privacy.requests.answer')}
                                    hint={t('privacy.requests.answer_hint', {
                                        email: item.email,
                                    })}
                                    error={errors.answer}
                                >
                                    {(field) => (
                                        <Textarea
                                            {...field}
                                            name="answer"
                                            rows={5}
                                            maxLength={5000}
                                            required
                                        />
                                    )}
                                </FormField>
                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        size="md"
                                        disabled={processing}
                                    >
                                        {processing && <Spinner />}
                                        {t('privacy.requests.submit')}
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                )}
            </section>
        </li>
    );
}
