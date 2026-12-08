import type { TranslationKey } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export type SignupStep = 1 | 2 | 3;

export const SIGNUP_STEPS_ID = 'signup-steps';

const names: Record<SignupStep, TranslationKey> = {
    1: 'account.steps.account',
    2: 'account.steps.email',
    3: 'account.steps.profile',
};

/**
 * Indicador discreto do cadastro (D131): três pontos e "Passo N de 3 · Nome".
 * O ponto atual se alonga; a troca anima porque o layout persiste entre os
 * passos. A frase visível é a que o título do cartão aponta por
 * `aria-describedby`; a lista diz ao leitor de tela o que já foi feito.
 */
export default function SignupSteps({ current }: { current: SignupStep }) {
    const { t } = useTranslation();
    const steps = [1, 2, 3] as const;

    return (
        <nav
            aria-label={t('account.steps.label')}
            className="flex flex-col gap-2"
        >
            <ol className="flex items-center gap-1.5">
                {steps.map((step) => {
                    const state =
                        step < current
                            ? 'done'
                            : step === current
                              ? 'now'
                              : 'next';

                    return (
                        <li
                            key={step}
                            aria-current={state === 'now' ? 'step' : undefined}
                            className={cn(
                                'h-2 rounded-full transition-all duration-600 ease-(--ease-emphasized) motion-reduce:transition-none',
                                state === 'now' && 'w-7 bg-primary',
                                state === 'done' && 'w-2 bg-primary',
                                state === 'next' &&
                                    'w-2 bg-pastel-lavender dark:bg-border-strong',
                            )}
                        >
                            <span className="sr-only">
                                {t(
                                    state === 'done'
                                        ? 'account.steps.done'
                                        : state === 'now'
                                          ? 'account.steps.now'
                                          : 'account.steps.next',
                                    { name: t(names[step]) },
                                )}
                            </span>
                        </li>
                    );
                })}
            </ol>
            <p id={SIGNUP_STEPS_ID} className="text-meta text-text-secondary">
                <strong className="font-bold text-text-primary">
                    {t('account.steps.counter', { current, total: 3 })}
                </strong>
                {' · '}
                {t(names[current])}
            </p>
        </nav>
    );
}
