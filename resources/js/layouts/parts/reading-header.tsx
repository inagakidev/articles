import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ListTree, Search } from 'lucide-react';
import { useState } from 'react';
import ArticleToc from '@/components/articles/article-toc';
import AccountMenu from '@/layouts/parts/account-menu';
import NotificationBell from '@/components/notifications/notification-bell';
import { LanguageToggle } from '@/components/preferences/language-switch';
import SiteLogo from '@/layouts/parts/site-logo';
import {
    avatarClass,
    bellClass,
    HeaderBar,
    languageClass,
    textLinkClass,
    toolClass,
} from '@/layouts/parts/header-bar';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { login, search } from '@/routes';
import { index as articles } from '@/routes/articles';
import type { TocItem } from '@/types';

/**
 * Cabeçalho discreto da leitura (DESIGN §8.1, prancha "Leitura"), na barra
 * flutuante (D110): a volta
 * para os artigos, a busca, tema, idioma e a conta, com a barra do quanto
 * já foi lido. No celular, o sumário abre por baixo.
 */
export default function ReadingHeader() {
    const { auth, article } = usePage<{ article?: { toc: TocItem[] } }>().props;
    const { t } = useTranslation();
    const [tocOpen, setTocOpen] = useState(false);
    const toc = article?.toc ?? [];

    return (
        <>
            <HeaderBar
                className="max-w-page"
                after={
                    // O quanto já foi lido, na borda de baixo da barra
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[3px]"
                    >
                        <div className="reading-progress h-full bg-linear-to-r from-primary to-pastel-lilac" />
                    </div>
                }
            >
                <Link
                    href={articles()}
                    aria-label={t('reading.back')}
                    className={cn(
                        toolClass,
                        'inline-flex items-center justify-center sm:hidden',
                    )}
                >
                    <ArrowLeft aria-hidden="true" className="size-5" />
                </Link>
                <SiteLogo compactOnMobile />
                <Link
                    href={articles()}
                    className={cn(
                        textLinkClass,
                        'group/back ml-2 hidden gap-1.5 text-text-primary sm:inline-flex',
                    )}
                >
                    <ArrowLeft
                        aria-hidden="true"
                        className="size-4 text-primary-text transition-transform duration-(--duration-normal) ease-spring motion-safe:group-hover/back:-translate-x-0.5"
                    />
                    {t('site.nav.articles')}
                </Link>
                <div className="ml-auto flex items-center gap-1">
                    {toc.length > 0 && (
                        <button
                            type="button"
                            className={cn(
                                toolClass,
                                'inline-flex items-center justify-center xl:hidden',
                            )}
                            aria-label={t('preview.toc')}
                            onClick={() => setTocOpen(true)}
                        >
                            <ListTree aria-hidden="true" className="size-5" />
                        </button>
                    )}
                    <Link
                        href={search()}
                        aria-label={t('search.label')}
                        className={cn(
                            toolClass,
                            'inline-flex items-center justify-center',
                        )}
                    >
                        <Search aria-hidden="true" className="size-5" />
                    </Link>
                    {/* Visitante não tem o menu da conta (nem Configurações): no celular, tema e idioma ficam aqui */}
                    <ThemeToggle
                        className={cn(toolClass, auth.user && 'max-sm:hidden')}
                    />
                    <LanguageToggle
                        withIcon
                        className={cn(
                            languageClass,
                            auth.user && 'max-sm:hidden',
                        )}
                    />
                    <NotificationBell className={bellClass} />
                    {auth.user ? (
                        <AccountMenu className={avatarClass} />
                    ) : (
                        <Link
                            href={login()}
                            className={cn(textLinkClass, 'text-primary-text')}
                        >
                            {t('site.nav.login')}
                        </Link>
                    )}
                </div>
            </HeaderBar>

            <Sheet open={tocOpen} onOpenChange={setTocOpen}>
                <SheetContent
                    side="bottom"
                    className="max-h-[75svh] overflow-y-auto rounded-t-section p-5 xl:hidden"
                >
                    <SheetTitle className="sr-only">
                        {t('preview.toc')}
                    </SheetTitle>
                    <ArticleToc
                        items={toc}
                        onNavigate={() => setTocOpen(false)}
                    />
                </SheetContent>
            </Sheet>
        </>
    );
}
