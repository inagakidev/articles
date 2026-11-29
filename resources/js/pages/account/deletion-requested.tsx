import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { AuthCardHeader } from '@/layouts/auth-layout';
import { useDates } from '@/lib/dates';
import { useTranslation } from '@/lib/i18n';
import { home } from '@/routes';

type Props = {
    /** Quando a conta sai de vez. */
    dueAt: string;
    /** Para onde foi a confirmação (RF-202). */
    email: string;
};

/**
 * "Pedido de exclusão recebido" (prancha "Exclusão solicitada"): a data em
 * que a conta sai, para onde foi a confirmação e como cancelar até a véspera
 * (RF-042, RF-046). Sem mascote, como nas outras telas de conta (DESIGN §5.3).
 */
export default function DeletionRequested({ dueAt, email }: Props) {
    const { t, locale } = useTranslation();
    const { shortDate } = useDates();
    const lastDay = new Date(new Date(dueAt).getTime() - 24 * 60 * 60 * 1000);

    return (
        <>
            <Head title={t('account.deletion.requested.title')} />
            <AuthCardHeader
                title={t('account.deletion.requested.title')}
                description={t('account.deletion.requested.text', {
                    date: shortDate(dueAt, locale),
                    email,
                })}
            />

            <div className="flex flex-col gap-1.5 rounded-2xl bg-surface-muted px-4 py-3.5 text-meta">
                <strong>{t('account.deletion.requested.changed_mind')}</strong>
                <span className="text-text-secondary">
                    {t('account.deletion.requested.how_to_cancel', {
                        date: shortDate(lastDay.toISOString(), locale),
                    })}
                </span>
            </div>

            <Button asChild variant="secondary" size="xl" className="w-full">
                <Link href={home()}>
                    {t('account.deletion.requested.home')}
                </Link>
            </Button>
        </>
    );
}
