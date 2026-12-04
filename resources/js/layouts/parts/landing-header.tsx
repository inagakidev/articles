import { Link, usePage } from '@inertiajs/react';
import { LanguageToggle } from '@/components/preferences/language-switch';
import AccountMenu from '@/layouts/parts/account-menu';
import {
    avatarClass,
    bellClass,
    CurrentStar,
    HeaderBar,
    languageClass,
    navLinkClass,
    textLinkClass,
    toolClass,
    WriteIcon,
    writeClass,
} from '@/layouts/parts/header-bar';
import { HeaderMenuButton, useHeaderMenu } from '@/layouts/parts/header-menu';
import LandingMenu from '@/layouts/parts/landing-menu';
import type { LandingSection } from '@/layouts/parts/landing-menu';
import NotificationBell from '@/components/notifications/notification-bell';
import SiteLogo from '@/layouts/parts/site-logo';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
import MotionToggle from '@/components/ui/motion-toggle';
import { useActiveSection } from '@/hooks/use-active-section';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { login, register } from '@/routes';
import { create, index as articles } from '@/routes/articles';

/** Âncoras das seções da página de apresentação, na ordem da página. */
const sections: { id: string; label: TranslationKey }[] = [
    { id: 'como', label: 'landing.nav.how' },
    { id: 'recursos', label: 'landing.nav.features' },
    { id: 'para-quem', label: 'landing.nav.audience' },
    { id: 'faq', label: 'landing.nav.faq' },
];
const sectionIds = sections.map(({ id }) => id);

/** A partir daqui, a barra mostra tudo; abaixo, as seções e as
 * preferências vão para o menu. */
const DESKTOP = '(min-width: 1180px)';

/**
 * Cabeçalho fixo da página de apresentação (D109): a barra flutuante com os
 * atalhos para as seções (a seção em leitura ganha a estrelinha), tema,
 * idioma, "Pausar animações" (RF-383) e a chamada para escrever. Abaixo de
 * 1180 px, seções e preferências vão para o menu.
 */
export default function LandingHeader() {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const active = useActiveSection(sectionIds);
    const menu = useHeaderMenu(DESKTOP);

    const links: LandingSection[] = sections.map(({ id, label }) => ({
        id,
        label: t(label),
        current: id === active,
    }));

    return (
        <HeaderBar
            className="max-w-300"
            below={
                menu.open && (
                    <LandingMenu
                        menu={menu}
                        sections={links}
                        signedIn={Boolean(auth.user)}
                    />
                )
            }
        >
            <SiteLogo compactOnMobile />
            <nav
                aria-label={t('landing.nav.label')}
                className="mx-auto hidden min-[1180px]:block"
            >
                <ul className="flex gap-1">
                    {links.map((link) => (
                        <li key={link.id}>
                            <a
                                href={`#${link.id}`}
                                aria-current={
                                    link.current ? 'location' : undefined
                                }
                                className={navLinkClass}
                            >
                                {link.label}
                                {link.current && <CurrentStar />}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
            <div className="hidden items-center gap-1 min-[1180px]:flex">
                <ThemeToggle className={toolClass} />
                <LanguageToggle withIcon className={languageClass} />
                <MotionToggle variant="icon" className={toolClass} />
                <span aria-hidden="true" className="mx-2 h-6 w-px bg-border" />
                <Link
                    href={articles()}
                    className={cn(textLinkClass, 'text-text-primary')}
                >
                    {t('landing.cta.read_short')}
                </Link>
                {!auth.user && (
                    <Link
                        href={login()}
                        className={cn(textLinkClass, 'text-primary-text')}
                    >
                        {t('site.nav.login')}
                    </Link>
                )}
            </div>
            <div className="ml-auto flex items-center gap-1 min-[1180px]:ml-0 sm:gap-1.5">
                {auth.user ? (
                    <Link href={create()} className={cn(writeClass, 'sm:ml-1')}>
                        <WriteIcon />
                        {t('site.nav.write')}
                    </Link>
                ) : (
                    <Link
                        href={register()}
                        className={cn(writeClass, 'sm:ml-1')}
                    >
                        <WriteIcon />
                        <span className="sm:hidden">
                            {t('landing.cta.write_short')}
                        </span>
                        <span className="hidden sm:inline">
                            {t('landing.cta.write')}
                        </span>
                    </Link>
                )}
                {auth.user && (
                    <>
                        <NotificationBell className={bellClass} />
                        <AccountMenu className={avatarClass} />
                    </>
                )}
                <HeaderMenuButton menu={menu} className="min-[1180px]:hidden" />
            </div>
        </HeaderBar>
    );
}
