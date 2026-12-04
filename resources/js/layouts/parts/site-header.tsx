import { Link, usePage } from '@inertiajs/react';
import { Newspaper, Search } from 'lucide-react';
import AccountMenu from '@/layouts/parts/account-menu';
import NotificationBell from '@/components/notifications/notification-bell';
import SearchForm from '@/components/search/search-form';
import { LanguageToggle } from '@/components/preferences/language-switch';
import SiteLogo from '@/layouts/parts/site-logo';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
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
import {
    HeaderMenuButton,
    HeaderMenuDivider,
    HeaderMenuPanel,
    menuLinkClass,
    menuPillClass,
    menuTileClass,
    stagger,
    useHeaderMenu,
} from '@/layouts/parts/header-menu';
import { useWriteHref } from '@/hooks/use-write-href';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { login, search } from '@/routes';
import { index as articles } from '@/routes/articles';

/** A partir daqui, a navegação fica na barra; abaixo, no menu. */
const DESKTOP = '(min-width: 768px)';

/**
 * Cabeçalho das páginas públicas, na barra flutuante (D110): logo,
 * "Artigos", a busca, tema, idioma, "Escrever" e a conta. "Meus artigos"
 * fica no menu do avatar, para a barra não pesar (D85). No celular, a
 * navegação vai para o menu; a busca, num botão que leva à página dela. Com
 * a barra de baixo (D97), o celular deixa "Escrever" para ela, e quem
 * entrou fica só com o sino e o avatar.
 */
export default function SiteHeader({
    withBottomNav = false,
}: {
    /** A página tem a barra de navegação embaixo no celular. */
    withBottomNav?: boolean;
}) {
    const { props, url } = usePage();
    const { auth } = props;
    const { t } = useTranslation();
    const writeHref = useWriteHref();
    const menu = useHeaderMenu(DESKTOP);
    const onArticles = url === '/artigos' || url.startsWith('/artigos?');
    // Na própria busca, o celular tem o campo na página, e o do cabeçalho
    // mostra o termo atual
    const onSearch = url === '/busca' || url.startsWith('/busca?');
    const term = onSearch
        ? ((props as { query?: { q?: string } }).query?.q ?? '')
        : '';

    const nav = [
        {
            href: articles().url,
            label: t('site.nav.articles'),
            Icon: Newspaper,
            current: onArticles,
        },
    ];

    return (
        <HeaderBar
            className="max-w-page"
            below={
                menu.open && (
                    <HeaderMenuPanel menu={menu}>
                        <nav aria-label={t('site.nav.label')}>
                            <ul className="flex flex-col gap-0.5">
                                {nav.map(
                                    ({ href, label, Icon, current }, index) => (
                                        <li
                                            key={label}
                                            className="animate-rise"
                                            style={stagger(index)}
                                        >
                                            <Link
                                                href={href}
                                                aria-current={
                                                    current ? 'page' : undefined
                                                }
                                                onClick={() =>
                                                    menu.close(false)
                                                }
                                                className={menuLinkClass}
                                            >
                                                <Icon
                                                    aria-hidden="true"
                                                    className="size-5 text-primary-text"
                                                />
                                                <span className="relative pr-4">
                                                    {label}
                                                    {current && (
                                                        <CurrentStar className="-top-1 right-0" />
                                                    )}
                                                </span>
                                            </Link>
                                        </li>
                                    ),
                                )}
                            </ul>
                        </nav>
                        <HeaderMenuDivider />
                        <div
                            className="grid animate-rise grid-cols-2 gap-2"
                            style={stagger(nav.length)}
                        >
                            <ThemeToggle withLabel className={menuTileClass} />
                            <LanguageToggle
                                withIcon
                                className={menuTileClass}
                            />
                        </div>
                        {!auth.user && (
                            <Link
                                href={login()}
                                className={cn(
                                    menuPillClass,
                                    'mt-1.5 animate-rise text-primary-text',
                                )}
                                style={stagger(nav.length + 1)}
                            >
                                {t('site.nav.login')}
                            </Link>
                        )}
                    </HeaderMenuPanel>
                )
            }
        >
            <SiteLogo compactOnMobile className="mr-2" />
            <nav aria-label={t('site.nav.label')} className="hidden md:block">
                <ul className="flex gap-1">
                    {nav.map((item) => (
                        <li key={item.label}>
                            <Link
                                href={item.href}
                                aria-current={item.current ? 'page' : undefined}
                                className={navLinkClass}
                            >
                                {item.label}
                                {item.current && <CurrentStar />}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
            <SearchForm
                key={term}
                id="busca-cabecalho"
                initial={term}
                className="ml-auto hidden w-full max-w-110 lg:block"
            />
            <div className="ml-auto flex items-center gap-1 sm:gap-1.5 lg:ml-2">
                {!onSearch && (
                    <Link
                        href={search()}
                        aria-label={t('search.label')}
                        className={cn(
                            toolClass,
                            'inline-flex items-center justify-center lg:hidden',
                            withBottomNav && auth.user && 'max-md:hidden',
                        )}
                    >
                        <Search aria-hidden="true" className="size-5" />
                    </Link>
                )}
                <ThemeToggle className={cn(toolClass, 'max-sm:hidden')} />
                <LanguageToggle
                    withIcon
                    className={cn(languageClass, 'max-sm:hidden')}
                />
                {!auth.user && (
                    <Link
                        href={login()}
                        className={cn(
                            textLinkClass,
                            'hidden text-primary-text sm:inline-flex',
                        )}
                    >
                        {t('site.nav.login')}
                    </Link>
                )}
                <Link
                    href={writeHref}
                    className={cn(
                        writeClass,
                        'sm:ml-1',
                        withBottomNav && 'max-md:hidden',
                    )}
                >
                    <WriteIcon />
                    {t('site.nav.write')}
                </Link>
                {auth.user && <NotificationBell className={bellClass} />}
                {auth.user && <AccountMenu className={avatarClass} />}
                <HeaderMenuButton
                    menu={menu}
                    className={cn(
                        'md:hidden',
                        withBottomNav && auth.user && 'hidden',
                    )}
                />
            </div>
        </HeaderBar>
    );
}
