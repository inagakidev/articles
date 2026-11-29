import { Form, Link } from '@inertiajs/react';
import { Info, Trash2 } from 'lucide-react';
import { useState } from 'react';
import SettingsSection from '@/components/account/settings-section';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import FormField from '@/components/ui/form-field';
import InputError from '@/components/ui/input-error';
import PasswordInput from '@/components/ui/password-input';
import { Spinner } from '@/components/ui/spinner';
import { useDates } from '@/lib/dates';
import { useTranslation } from '@/lib/i18n';
import { store as requestDeletion } from '@/routes/account/deletion';
import { mine } from '@/routes/articles';

export type DeletionSummary = {
    /** A administradora não pede a exclusão: é a única conta do painel. */
    allowed: boolean;
    /** Quando a conta sairia, se o pedido fosse feito agora. */
    dueAt: string;
    published: number;
    inReview: number;
};

/**
 * "Excluir conta" em Privacidade e segurança (prancha "Excluir conta",
 * RF-036): o cartão e o diálogo com o que acontece nos 20 dias e depois,
 * a senha e a confirmação de que não há volta depois da data.
 */
export default function DeleteAccount({
    summary,
}: {
    summary: DeletionSummary;
}) {
    const { t, tc, locale } = useTranslation();
    const { shortDate } = useDates();
    const [open, setOpen] = useState(false);
    const date = shortDate(summary.dueAt, locale);

    return (
        <SettingsSection
            id="delete-account"
            title={t('settings.deletion.title')}
            description={t('settings.deletion.description')}
            className="border-danger-fg [&_h2]:text-danger-fg"
        >
            {summary.allowed ? (
                <Button
                    type="button"
                    variant="destructive"
                    size="lg"
                    className="self-start"
                    onClick={() => setOpen(true)}
                >
                    <Trash2 aria-hidden="true" />
                    {t('settings.deletion.action')}
                </Button>
            ) : (
                <p className="text-meta text-text-secondary">
                    {t('settings.deletion.admin')}
                </p>
            )}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="rounded-card sm:max-w-150">
                    <DialogTitle className="font-display text-h3 font-extrabold">
                        {t('settings.deletion.dialog.title')}
                    </DialogTitle>
                    <DialogDescription className="text-[0.9375rem]/[1.4375rem] text-text-primary">
                        {t('settings.deletion.dialog.intro', { date })}
                    </DialogDescription>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl bg-surface-muted p-3.5 text-meta">
                            <strong className="mb-1.5 block">
                                {t('settings.deletion.dialog.during_title')}
                            </strong>
                            {[
                                t('settings.deletion.dialog.during'),
                                summary.published > 0 &&
                                    tc(
                                        'settings.deletion.dialog.articles',
                                        summary.published,
                                    ),
                                summary.inReview > 0 &&
                                    tc(
                                        'settings.deletion.dialog.in_review',
                                        summary.inReview,
                                    ),
                            ]
                                .filter(Boolean)
                                .join(' ')}
                        </div>
                        <div className="rounded-2xl bg-surface-muted p-3.5 text-meta">
                            <strong className="mb-1.5 block">
                                {t('settings.deletion.dialog.after_title')}
                            </strong>
                            {t('settings.deletion.dialog.after')}
                        </div>
                    </div>

                    <Alert variant="info">
                        <Info aria-hidden="true" />
                        <AlertDescription>
                            <span>
                                {t('settings.deletion.dialog.trash_before')}{' '}
                                <Link
                                    href={mine()}
                                    className="font-extrabold underline"
                                >
                                    {t('settings.deletion.dialog.trash_link')}
                                </Link>{' '}
                                {t('settings.deletion.dialog.trash_after')}
                            </span>
                        </AlertDescription>
                    </Alert>

                    <Form
                        {...requestDeletion.form()}
                        resetOnError={['password']}
                        className="flex flex-col gap-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <FormField
                                    id="deletion-password"
                                    label={t(
                                        'settings.deletion.dialog.password',
                                    )}
                                    error={errors.password}
                                >
                                    {(field) => (
                                        <PasswordInput
                                            {...field}
                                            name="password"
                                            required
                                            autoComplete="current-password"
                                        />
                                    )}
                                </FormField>

                                <div className="flex flex-col gap-1">
                                    <label
                                        htmlFor="deletion-understood"
                                        className="flex cursor-pointer items-start gap-2.5 text-[0.9375rem]/[1.375rem]"
                                    >
                                        <input
                                            id="deletion-understood"
                                            type="checkbox"
                                            name="understood"
                                            value="1"
                                            required
                                            aria-invalid={
                                                errors.understood
                                                    ? true
                                                    : undefined
                                            }
                                            aria-describedby={
                                                errors.understood
                                                    ? 'deletion-understood-error'
                                                    : undefined
                                            }
                                            className="mt-px size-5 shrink-0 accent-primary"
                                        />
                                        <span>
                                            {t(
                                                'settings.deletion.dialog.understood',
                                                { date },
                                            )}
                                        </span>
                                    </label>
                                    <InputError
                                        id="deletion-understood-error"
                                        message={errors.understood}
                                    />
                                </div>

                                <div className="flex flex-wrap justify-end gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="lg"
                                        onClick={() => setOpen(false)}
                                    >
                                        {t('settings.deletion.dialog.keep')}
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        size="lg"
                                        disabled={processing}
                                    >
                                        {processing ? (
                                            <Spinner />
                                        ) : (
                                            <Trash2 aria-hidden="true" />
                                        )}
                                        {t('settings.deletion.dialog.submit')}
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </DialogContent>
            </Dialog>
        </SettingsSection>
    );
}
