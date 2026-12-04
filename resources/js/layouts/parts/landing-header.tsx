import { Link, usePage } from '@inertiajs/react';
import { Menu, PenLine, X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { LanguageToggle } from '@/components/preferences/language-switch';
import AccountMenu from '@/layouts/parts/account-menu';
import LandingMenu, { SectionStar } from '@/layouts/parts/landing-menu';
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

/** A partir daqui, a barra mostra tudo; abaixo, as seções e as preferências
 * vão para o menu. */
const DESKTOP = '(min-width: 1180px)';

/** Pílula lavanda translúcida no hover e um leve afundar ao clicar. */
const pressable =
    'transition-[background-color,scale] duration-(--duration-normal) ease-standard hover:bg-primary/12 motion-safe:active:scale-94';

/** Ferramentas (tema, idioma, pausa): redondas, na cor de link, com o ícone
 * que inclina no hover. */
const toolClass = cn(
    'size-10 shrink-0 rounded-full px-0 text-primary-text',
    pressable,
    '[&_svg]:transition-transform [&_svg]:duration-(--duration-slow) [&_svg]:ease-spring motion-safe:hover:[&_svg]:scale-108 motion-safe:hover:[&_svg]:-rotate-15',
);

/** Link de texto da barra ("Ler artigos", "Entrar"): pílula, sem sublinhado. */
const textLinkClass = cn(
    'inline-flex h-10 items-center rounded-full px-4 text-label font-bold whitespace-nowrap',
    pressable,
);

/**
 * "Escrever": sobe 3 px sobre uma base sólida e a caneta inclina (protótipo
 * da navbar). A cor da base vem de `.nav-write` (ui.css).
 */
const writeClass =
    'nav-write group inline-flex h-10.5 shrink-0 items-center gap-2 rounded-full bg-primary pr-5 pl-4 font-display text-label font-extrabold whitespace-nowrap text-text-on-primary transition-[background-color,box-shadow,translate,scale] duration-(--duration-normal) ease-spring hover:bg-primary-hover hover:shadow-[0_4px_0_0_var(--nav-write-base)] active:shadow-[0_1px_0_0_var(--nav-write-base)] motion-safe:hover:-translate-y-0.75 motion-safe:active:translate-y-0 motion-safe:active:scale-96 max-sm:h-10 max-sm:pr-3.5 max-sm:pl-3';

/**
 * Cabeçalho fixo da página de apresentação: uma barra flutuante e
 * translúcida com os atalhos para as seções (a seção em leitura ganha a
 * estrelinha), tema, idioma, "Pausar animações" (RF-383) e a chamada para
 * escrever. Abaixo de 1180 px, seções e preferências vão para o menu.
 */
export default function LandingHeader() {
    const { auth } = usePage().props;
    const { t } = useTranslation();
    const active = useActiveSection(sectionIds);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuId = useId();
    const menuButton = useRef<HTMLButtonElement>(null);

    // O menu é só do celular: ao alargar a janela, ele fecha
    useEffect(() => {
        const desktop = window.matchMedia(DESKTOP);
        const close = () => desktop.matches && setMenuOpen(false);

        desktop.addEventListener('change', close);

        return () => desktop.removeEventListener('change', close);
    }, []);

    const closeMenu = useCallback((returnFocus: boolean) => {
        setMenuOpen(false);

        if (returnFocus) {
            menuButton.current?.focus();
        }
    }, []);

    const links: LandingSection[] = sections.map(({ id, label }) => ({
        id,
        label: t(label),
        current: id === active,
    }));

    return (
        <header
            data-sticky-top
            className="sticky top-0 z-20 px-[clamp(10px,2vw,24px)] pt-3"
        >
            <div className="relative mx-auto max-w-300">
                <div className="flex h-15 items-center gap-1 rounded-inner border border-primary/12 bg-surface/80 pr-2 pl-3.5 shadow-sm backdrop-blur-md backdrop-saturate-150 sm:h-17 sm:gap-2 sm:pr-3 sm:pl-5">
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
                                            link.current
                                                ? 'location'
                                                : undefined
                                        }
                                        className={cn(
                                            'relative inline-flex h-10 items-center rounded-full px-4 text-label font-semibold whitespace-nowrap text-text-primary',
                                            pressable,
                                        )}
                                    >
                                        {link.label}
                                        {link.current && <SectionStar />}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <div className="hidden items-center gap-1 min-[1180px]:flex">
                        <ThemeToggle className={toolClass} />
                        <LanguageToggle
                            withIcon
                            className={cn(
                                toolClass,
                                'w-auto gap-1.5 px-3 font-display text-caption font-extrabold tracking-wide',
                            )}
                        />
                        <MotionToggle variant="icon" className={toolClass} />
                        <span
                            aria-hidden="true"
                            className="mx-2 h-6 w-px bg-border"
                        />
                        <Link
                            href={articles()}
                            className={cn(textLinkClass, 'text-text-primary')}
                        >
                            {t('landing.cta.read_short')}
                        </Link>
                        {!auth.user && (
                            <Link
                                href={login()}
                                className={cn(
                                    textLinkClass,
                                    'text-primary-text',
                                )}
                            >
                                {t('site.nav.login')}
                            </Link>
                        )}
                    </div>
                    <div className="ml-auto flex items-center gap-1 min-[1180px]:ml-0 sm:gap-1.5">
                        {auth.user ? (
                            <Link
                                href={create()}
                                className={cn(writeClass, 'sm:ml-1')}
                            >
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
                                <NotificationBell
                                    className={cn(
                                        'text-primary-text',
                                        pressable,
                                        '[&>svg]:origin-[50%_10%] motion-safe:hover:[&>svg]:animate-bell-ring',
                                    )}
                                />
                                <AccountMenu className="ml-0.5 transition-shadow duration-(--duration-normal) hover:shadow-[0_0_0_3px_var(--color-surface),0_0_0_5px_var(--color-primary)] motion-safe:active:scale-94" />
                            </>
                        )}
                        <button
                            ref={menuButton}
                            type="button"
                            aria-label={t('site.nav.menu')}
                            aria-expanded={menuOpen}
                            aria-controls={menuId}
                            onClick={() => setMenuOpen((open) => !open)}
                            className={cn(
                                'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-primary-text min-[1180px]:hidden',
                                pressable,
                                menuOpen && 'bg-primary/12',
                            )}
                        >
                            {menuOpen ? (
                                <X
                                    key="close"
                                    aria-hidden="true"
                                    className="size-5.5 animate-icon-swap"
                                />
                            ) : (
                                <Menu
                                    key="open"
                                    aria-hidden="true"
                                    className="size-5.5 animate-icon-swap"
                                />
                            )}
                        </button>
                    </div>
                </div>
                {menuOpen && (
                    <LandingMenu
                        id={menuId}
                        sections={links}
                        signedIn={Boolean(auth.user)}
                        onClose={closeMenu}
                    />
                )}
            </div>
        </header>
    );
}

/** Caneta do "Escrever", que inclina quando o botão sobe. */
function WriteIcon() {
    return (
        <PenLine
            aria-hidden="true"
            className="size-4.5 transition-transform duration-(--duration-slow) ease-spring motion-safe:group-hover:-translate-x-px motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:-rotate-20"
        />
    );
}
