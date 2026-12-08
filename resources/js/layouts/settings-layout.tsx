import { Link, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { Palette, ShieldCheck, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { edit as appearance } from '@/routes/appearance';
import { edit as profile } from '@/routes/profile';
import { edit as security } from '@/routes/security';

type Item = {
    label: TranslationKey;
    /** Rótulo curto do celular, contido no nome acessível (WCAG 2.5.3). */
    short: TranslationKey;
    href: NonNullable<InertiaLinkProps['href']>;
    Icon: LucideIcon;
    /** Só para conta confirmada (e-mail e senha). */
    verified?: boolean;
};

/**
 * Seções das Configurações (prancha "Configurações"). Notificações entra com
 * a fatia 19 e "Excluir conta" com a 22 (D77).
 */
const items: Item[] = [
    {
        label: 'settings.nav.profile',
        short: 'settings.nav.profile_short',
        href: profile(),
        Icon: UserRound,
    },
    {
        label: 'settings.nav.appearance',
        short: 'settings.nav.appearance_short',
        href: appearance(),
        Icon: Palette,
    },
    {
        label: 'settings.nav.security',
        short: 'settings.nav.security_short',
        href: security(),
        Icon: ShieldCheck,
        verified: true,
    },
];

/**
 * Título, seções à esquerda e o conteúdo. No celular, as seções ficam em
 * colunas iguais, com o ícone sobre o rótulo curto, todas à vista (D128).
 */
export default function SettingsLayout({ children }: { children: ReactNode }) {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const { isCurrentUrl } = useCurrentUrl();
    const verified = Boolean(auth.user?.email_verified_at);

    return (
        <div className="mx-auto flex w-full max-w-300 flex-col gap-7 px-4 pt-8 pb-24 sm:px-8 sm:pt-10">
            <h1 className="font-display text-[2.25rem]/11 font-extrabold tracking-[-0.02em]">
                {t('settings.title')}
            </h1>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                <nav
                    aria-label={t('settings.nav.label')}
                    className="lg:w-65 lg:shrink-0"
                >
                    <ul className="grid auto-cols-fr grid-flow-col gap-1 lg:flex lg:flex-col">
                        {items
                            .filter((item) => !item.verified || verified)
                            .map(({ label, short, href, Icon }) => {
                                const current = isCurrentUrl(href);

                                return (
                                    <li key={label} className="min-w-0">
                                        <Link
                                            href={href}
                                            aria-label={t(label)}
                                            aria-current={
                                                current ? 'page' : undefined
                                            }
                                            className={cn(
                                                'flex min-h-11 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-label whitespace-nowrap lg:h-11 lg:flex-row lg:justify-start lg:gap-2.5 lg:rounded-full lg:px-4 lg:py-0',
                                                current
                                                    ? 'bg-surface-selected font-bold text-text-on-selected'
                                                    : 'font-semibold text-text-primary hover:bg-surface-hover',
                                            )}
                                        >
                                            <Icon
                                                aria-hidden="true"
                                                className="size-[18px]"
                                            />
                                            <span className="lg:hidden">
                                                {t(short)}
                                            </span>
                                            <span className="max-lg:hidden">
                                                {t(label)}
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                    </ul>
                </nav>
                <div className="flex min-w-0 flex-1 flex-col gap-6">
                    {children}
                </div>
            </div>
        </div>
    );
}
