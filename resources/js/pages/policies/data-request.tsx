import { Form, Head, Link } from '@inertiajs/react';
import { AlertCircle, FileText, Send, Trash2, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import PolicyBreadcrumb from '@/components/policies/policy-breadcrumb';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import FormField from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import InputError from '@/components/ui/input-error';
import Textarea from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { privacy } from '@/routes/policies';
import { edit as settings } from '@/routes/profile';
import { store } from '@/routes/privacy/request';
import { edit as security } from '@/routes/security';

const TYPES = [
    'access',
    'copy',
    'correction',
    'deletion',
    'sharing',
    'other',
] as const;

/** Os tipos com uma linha de apoio na prancha. */
const HINTS: Partial<Record<(typeof TYPES)[number], TranslationKey>> = {
    access: 'privacy.request.types.access_hint',
    copy: 'privacy.request.types.copy_hint',
    correction: 'privacy.request.types.correction_hint',
    deletion: 'privacy.request.types.deletion_hint',
};

const DETAILS_MAX = 2000;

/** Os campos na ordem da tela, para o resumo de erros levar a cada um. */
const FIELDS = [
    ['type', 'pedido-tipo-access', 'privacy.request.type_short'],
    ['name', 'pedido-nome', 'privacy.request.name'],
    ['email', 'pedido-email', 'privacy.request.email'],
    ['details', 'pedido-detalhes', 'privacy.request.details'],
    ['holder', 'pedido-titular', 'privacy.request.holder_short'],
] as const;

/**
 * Pedido sobre os próprios dados (pranchas "Pedido de dados" e "Pedido ·
 * erros", RF-384, RF-385, RF-389): funciona sem login. Ao lado, o que se
 * resolve na hora, sem pedido.
 */
export default function DataRequest() {
    const { t, tc } = useTranslation();
    const [type, setType] = useState<string | null>(null);
    const [details, setDetails] = useState('');

    return (
        <>
            <Head title={t('privacy.request.title')} />

            <div className="mx-auto flex w-full max-w-280 flex-col gap-8 px-4 pt-5 pb-16 sm:px-8 sm:pt-8 sm:pb-24">
                <header className="flex flex-col gap-2.5">
                    <PolicyBreadcrumb
                        current={t('privacy.request.breadcrumb')}
                    />
                    <h1
                        id="pedido-titulo"
                        className="font-display text-[clamp(2rem,4vw,2.5rem)] leading-[1.15] font-extrabold tracking-[-0.02em]"
                    >
                        {t('privacy.request.title')}
                    </h1>
                    <p className="max-w-170 text-[1.125rem]/7 text-text-secondary">
                        {t('privacy.request.lead')}
                    </p>
                </header>

                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
                    <div className="rounded-section border border-border bg-surface p-5 sm:p-8">
                        <Form
                            {...store.form()}
                            aria-labelledby="pedido-titulo"
                            noValidate
                            className="flex flex-col gap-6"
                        >
                            {({ processing, errors }) => {
                                const invalid = FIELDS.filter(
                                    ([name]) => errors[name],
                                );

                                return (
                                    <>
                                        {invalid.length > 0 && (
                                            <Alert variant="danger">
                                                <AlertCircle aria-hidden="true" />
                                                <AlertTitle>
                                                    {tc(
                                                        'privacy.request.errors.summary',
                                                        invalid.length,
                                                    )}
                                                </AlertTitle>
                                                <AlertDescription>
                                                    <ul className="flex flex-col gap-0.5">
                                                        {invalid.map(
                                                            ([
                                                                name,
                                                                id,
                                                                label,
                                                            ]) => (
                                                                <li key={name}>
                                                                    <a
                                                                        href={`#${id}`}
                                                                        className="font-bold underline"
                                                                    >
                                                                        {t(
                                                                            label,
                                                                        )}
                                                                    </a>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </AlertDescription>
                                            </Alert>
                                        )}

                                        <fieldset
                                            className="flex flex-col gap-2"
                                            aria-describedby={
                                                errors.type
                                                    ? 'pedido-tipo-erro'
                                                    : undefined
                                            }
                                        >
                                            <legend className="mb-2 text-body font-extrabold">
                                                {t('privacy.request.type')}
                                            </legend>
                                            <InputError
                                                id="pedido-tipo-erro"
                                                message={errors.type}
                                            />
                                            <div className="grid gap-2 sm:grid-cols-2">
                                                {TYPES.map((option) => {
                                                    const hint = HINTS[option];

                                                    return (
                                                        <label
                                                            key={option}
                                                            htmlFor={`pedido-tipo-${option}`}
                                                            className={cn(
                                                                'flex cursor-pointer items-start gap-2.5 rounded-xl px-3.5 py-3 text-[0.9375rem] font-bold',
                                                                type === option
                                                                    ? 'bg-surface-selected text-text-on-selected'
                                                                    : 'bg-surface-muted hover:bg-surface-hover',
                                                            )}
                                                        >
                                                            <input
                                                                id={`pedido-tipo-${option}`}
                                                                type="radio"
                                                                name="type"
                                                                value={option}
                                                                checked={
                                                                    type ===
                                                                    option
                                                                }
                                                                onChange={() =>
                                                                    setType(
                                                                        option,
                                                                    )
                                                                }
                                                                className="mt-0.5 size-4.5 shrink-0 accent-primary"
                                                            />
                                                            <span>
                                                                {t(
                                                                    `privacy.request.types.${option}`,
                                                                )}
                                                                {hint && (
                                                                    <span className="block text-caption font-medium text-text-secondary">
                                                                        {t(
                                                                            hint,
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </fieldset>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <FormField
                                                id="pedido-nome"
                                                label={t(
                                                    'privacy.request.name',
                                                )}
                                                error={errors.name}
                                            >
                                                {(field) => (
                                                    <Input
                                                        {...field}
                                                        name="name"
                                                        autoComplete="name"
                                                        maxLength={120}
                                                        required
                                                    />
                                                )}
                                            </FormField>
                                            <FormField
                                                id="pedido-email"
                                                label={t(
                                                    'privacy.request.email',
                                                )}
                                                hint={t(
                                                    'privacy.request.email_hint',
                                                )}
                                                error={errors.email}
                                            >
                                                {(field) => (
                                                    <Input
                                                        {...field}
                                                        name="email"
                                                        type="email"
                                                        autoComplete="email"
                                                        required
                                                    />
                                                )}
                                            </FormField>
                                        </div>

                                        <FormField
                                            id="pedido-detalhes"
                                            label={
                                                <>
                                                    {t(
                                                        'privacy.request.details',
                                                    )}{' '}
                                                    <span className="font-semibold text-text-secondary">
                                                        {t(
                                                            'privacy.request.optional',
                                                        )}
                                                    </span>
                                                </>
                                            }
                                            hint={
                                                <span className="flex justify-between gap-3">
                                                    <span>
                                                        {t(
                                                            'privacy.request.details_hint',
                                                        )}
                                                    </span>
                                                    <span className="tabular-nums">
                                                        {details.length} /{' '}
                                                        {DETAILS_MAX}
                                                    </span>
                                                </span>
                                            }
                                            error={errors.details}
                                        >
                                            {(field) => (
                                                <Textarea
                                                    {...field}
                                                    name="details"
                                                    rows={4}
                                                    maxLength={DETAILS_MAX}
                                                    value={details}
                                                    onChange={(event) =>
                                                        setDetails(
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                            )}
                                        </FormField>

                                        <div className="flex flex-col gap-1">
                                            <label
                                                htmlFor="pedido-titular"
                                                className="flex cursor-pointer items-start gap-2.5 text-[0.9375rem]/[1.375rem]"
                                            >
                                                <input
                                                    id="pedido-titular"
                                                    type="checkbox"
                                                    name="holder"
                                                    value="1"
                                                    aria-invalid={
                                                        errors.holder
                                                            ? true
                                                            : undefined
                                                    }
                                                    aria-describedby={
                                                        errors.holder
                                                            ? 'pedido-titular-erro'
                                                            : undefined
                                                    }
                                                    className="mt-px size-5 shrink-0 accent-primary"
                                                />
                                                <span>
                                                    {t(
                                                        'privacy.request.holder',
                                                    )}
                                                </span>
                                            </label>
                                            <InputError
                                                id="pedido-titular-erro"
                                                message={errors.holder}
                                            />
                                        </div>

                                        <p className="text-meta text-text-secondary">
                                            {t('privacy.request.note')}
                                        </p>

                                        <div className="flex flex-wrap gap-3">
                                            <Button
                                                type="submit"
                                                size="xl"
                                                disabled={processing}
                                            >
                                                {processing ? (
                                                    <Spinner />
                                                ) : (
                                                    <Send aria-hidden="true" />
                                                )}
                                                {t('privacy.request.submit')}
                                            </Button>
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="xl"
                                            >
                                                <Link href={privacy()}>
                                                    {t(
                                                        'privacy.request.cancel',
                                                    )}
                                                </Link>
                                            </Button>
                                        </div>
                                    </>
                                );
                            }}
                        </Form>
                    </div>

                    <Shortcuts />
                </div>
            </div>
        </>
    );
}

/** "Resolve na hora, sem pedido" (RF-389). */
function Shortcuts() {
    const { t } = useTranslation();
    const items: {
        Icon: LucideIcon;
        title: TranslationKey;
        text: TranslationKey;
        link: TranslationKey;
        href: string;
    }[] = [
        {
            Icon: UserRound,
            title: 'privacy.request.shortcuts.settings',
            text: 'privacy.request.shortcuts.settings_text',
            link: 'privacy.request.shortcuts.settings_link',
            href: settings().url,
        },
        {
            Icon: Trash2,
            title: 'privacy.request.shortcuts.delete',
            text: 'privacy.request.shortcuts.delete_text',
            link: 'privacy.request.shortcuts.delete_link',
            href: `${security().url}#delete-account-title`,
        },
        {
            Icon: FileText,
            title: 'privacy.request.shortcuts.retention',
            text: 'privacy.request.shortcuts.retention_text',
            link: 'privacy.request.shortcuts.retention_link',
            href: privacy().url,
        },
    ];

    return (
        <div className="flex flex-col gap-4">
            <aside
                aria-labelledby="atalhos-titulo"
                className="flex flex-col gap-4 rounded-3xl bg-surface-muted p-5.5"
            >
                <h2
                    id="atalhos-titulo"
                    className="font-display text-[1.125rem] font-extrabold"
                >
                    {t('privacy.request.shortcuts.title')}
                </h2>
                <ul className="flex flex-col gap-4">
                    {items.map(({ Icon, title, text, link, href }) => (
                        <li key={title} className="flex gap-3">
                            <span
                                aria-hidden="true"
                                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface"
                            >
                                <Icon className="size-4.5" />
                            </span>
                            <span className="flex flex-col gap-0.5 text-meta">
                                <strong className="text-[0.9375rem]">
                                    {t(title)}
                                </strong>
                                <span className="text-text-secondary">
                                    {t(text)}
                                </span>
                                <Link
                                    href={href}
                                    className="font-bold text-primary-text hover:underline"
                                >
                                    {t(link)}
                                </Link>
                            </span>
                        </li>
                    ))}
                </ul>
            </aside>
            <p className="px-1 text-meta text-text-secondary">
                {t('privacy.request.no_login')}
            </p>
        </div>
    );
}
