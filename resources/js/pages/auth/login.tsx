import { Form, Head, Link, usePage } from '@inertiajs/react';
import { CircleAlert, Clock } from 'lucide-react';
import { useCountdown } from '@/hooks/use-countdown';
import type { AuthLayoutProps } from '@/layouts/auth-layout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import FormField from '@/components/ui/form-field';
import EmailInput from '@/components/ui/email-input';
import PasswordInput from '@/components/ui/password-input';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    /** Segundos até o login voltar, depois de tentativas seguidas. */
    retryAfter?: number | null;
};

export default function Login({ status, canResetPassword, retryAfter }: Props) {
    const { t } = useTranslation();
    const { props } = usePage();
    // Cada resposta do servidor traz props novas: o contador recomeça mesmo
    // quando o número de segundos se repete.
    const secondsLeft = useCountdown(retryAfter, props);
    const locked = secondsLeft > 0;

    return (
        <>
            <Head title={t('account.login.title')} />

            {locked && retryAfter && (
                <LockedAlert
                    announced={retryAfter}
                    seconds={secondsLeft}
                    canResetPassword={canResetPassword}
                />
            )}

            {status && (
                <p
                    role="status"
                    className="text-meta font-semibold text-success-fg"
                >
                    {status}
                </p>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <>
                        {errors.credentials && !locked && (
                            <CredentialsAlert
                                canResetPassword={canResetPassword}
                            />
                        )}

                        <FormField
                            id="email"
                            label={t('account.email')}
                            error={errors.email}
                            invalidBy={
                                errors.credentials ? CREDENTIALS_ID : undefined
                            }
                        >
                            {(field) => (
                                <EmailInput
                                    {...field}
                                    name="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                />
                            )}
                        </FormField>

                        <FormField
                            id="password"
                            label={t('account.password')}
                            error={errors.password}
                            invalidBy={
                                errors.credentials ? CREDENTIALS_ID : undefined
                            }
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

                        {canResetPassword && (
                            <Link
                                href={request()}
                                className="mark-link -mt-1 self-end text-meta"
                            >
                                {t('account.login.forgot')}
                            </Link>
                        )}

                        <Button
                            type="submit"
                            size="xl"
                            className="w-full"
                            disabled={processing || locked}
                            data-test="login-button"
                        >
                            {processing && <Spinner />}
                            {locked ? (
                                <>
                                    <span className="sr-only">
                                        {t('account.login.submit')}
                                    </span>
                                    <span aria-hidden="true">
                                        {t('account.login.locked.submit', {
                                            time: clock(secondsLeft),
                                        })}
                                    </span>
                                </>
                            ) : (
                                t('account.login.submit')
                            )}
                        </Button>
                    </>
                )}
            </Form>

            <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[0.9375rem] text-text-secondary">
                {t('account.login.no_account')}
                <Link
                    href={register()}
                    className="inline-flex h-10 items-center rounded-full border border-border bg-surface px-4 font-bold text-text-primary hover:bg-surface-hover"
                >
                    {t('account.login.create_account')}
                </Link>
            </p>
        </>
    );
}

/** Id do aviso de credenciais, ao qual os dois campos se ligam. */
const CREDENTIALS_ID = 'login-credentials';

/** "45" vira "0:45"; "75" vira "1:15". */
function clock(seconds: number): string {
    const minutes = Math.floor(seconds / 60);

    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * E-mail ou senha errados (D130). Um aviso só, ligado aos dois campos: não
 * dizer qual falhou evita revelar se o endereço tem conta.
 */
function CredentialsAlert({ canResetPassword }: { canResetPassword: boolean }) {
    const { t } = useTranslation();

    return (
        <Alert variant="danger" id={CREDENTIALS_ID}>
            <CircleAlert aria-hidden="true" />
            <AlertTitle>{t('account.login.failed.title')}</AlertTitle>
            <AlertDescription className="block">
                {t('account.login.failed.body')}
                {canResetPassword && (
                    <div>
                        <Link
                            href={request()}
                            className="mt-2 inline-flex h-8 items-center rounded-full bg-surface px-3 font-bold text-text-primary shadow-sm hover:bg-surface-hover"
                        >
                            {t('account.login.failed.reset')}
                        </Link>
                    </div>
                )}
            </AlertDescription>
        </Alert>
    );
}

/**
 * Aviso do login pausado. O leitor de tela ouve uma vez o prazo inicial; o
 * número que diminui na tela não é anunciado a cada segundo.
 */
function LockedAlert({
    announced,
    seconds,
    canResetPassword,
}: {
    announced: number;
    seconds: number;
    canResetPassword: boolean;
}) {
    const { t, tc } = useTranslation();
    const message = (value: number) =>
        tc('account.login.locked.body', value, { seconds: value });

    return (
        <Alert variant="danger">
            <Clock aria-hidden="true" />
            <AlertTitle>{t('account.login.locked.title')}</AlertTitle>
            <AlertDescription className="block">
                <span className="sr-only">{message(announced)}</span>
                <span aria-hidden="true">{message(seconds)}</span>
                {canResetPassword && (
                    <div>
                        <Link
                            href={request()}
                            className="mt-2 inline-flex h-8 items-center rounded-full bg-surface px-3 font-bold text-text-primary shadow-sm hover:bg-surface-hover"
                        >
                            {t('account.login.locked.reset')}
                        </Link>
                    </div>
                )}
            </AlertDescription>
        </Alert>
    );
}

Login.layout = {
    variant: 'panel',
    art: 'apresentando',
    collage: {
        eyebrow: 'account.login.collage.eyebrow',
        strips: [
            'account.login.collage.strip1',
            'account.login.collage.strip2',
            'account.login.collage.strip3',
        ],
        support: 'account.login.support',
    },
    title: 'account.login.title',
    description: 'account.login.description',
} satisfies AuthLayoutProps;
