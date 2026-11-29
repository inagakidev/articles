import { Form, Head } from '@inertiajs/react';
import { LogOut, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { AuthCardHeader } from '@/layouts/auth-layout';
import { useDates } from '@/lib/dates';
import { useTranslation } from '@/lib/i18n';
import { cancel, keep } from '@/routes/account/deletion';

type Props = {
    dueAt: string;
    daysLeft: number;
};

/**
 * Quem entra na carência da exclusão (prancha "Cancelar exclusão", RF-042 a
 * RF-046): só segue depois de escolher. As duas saídas têm o mesmo tamanho
 * (DESIGN, "Cancelar exclusão"); entrar não reinicia o prazo (RF-044).
 */
export default function DeletionPending({ dueAt, daysLeft }: Props) {
    const { t, tc, locale } = useTranslation();
    const { shortDate } = useDates();

    return (
        <>
            <Head title={t('account.deletion.pending.title')} />
            <AuthCardHeader
                title={t('account.deletion.pending.title')}
                description={tc('account.deletion.pending.text', daysLeft, {
                    date: shortDate(dueAt, locale),
                })}
            />

            <div className="flex flex-col gap-3">
                <Form {...cancel.form()} className="w-full">
                    {({ processing }) => (
                        <Button
                            type="submit"
                            size="xl"
                            className="w-full"
                            disabled={processing}
                        >
                            {processing ? (
                                <Spinner />
                            ) : (
                                <RotateCcw aria-hidden="true" />
                            )}
                            {t('account.deletion.pending.cancel')}
                        </Button>
                    )}
                </Form>
                <Form {...keep.form()} className="w-full">
                    {({ processing }) => (
                        <Button
                            type="submit"
                            variant="outline"
                            size="xl"
                            className="w-full"
                            disabled={processing}
                        >
                            <LogOut aria-hidden="true" />
                            {t('account.deletion.pending.keep')}
                        </Button>
                    )}
                </Form>
            </div>

            <p className="text-center text-meta text-text-secondary">
                {t('account.deletion.pending.note')}
            </p>
        </>
    );
}
