import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ChevronDown, ListTree, Search } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import ArticleToc, {
    useActiveHeading,
} from '@/components/articles/article-toc';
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
 * já foi lido. Abaixo de `lg`, onde o sumário não cabe ao lado do texto, ele
 * abre por baixo, e uma faixa sob a barra mostra a seção em leitura (D137).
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
                below={toc.length > 0 && <SectionBar items={toc} />}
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
                                'inline-flex items-center justify-center lg:hidden',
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
                    className="max-h-[75svh] overflow-y-auto rounded-t-section p-5 lg:hidden"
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

/**
 * Faixa da seção em leitura, presa sob a barra (D137), abaixo de `lg`: o
 * título atual, o quanto já foi lido e a posição ("2 de 4"). Aparece depois
 * do primeiro título do texto; tocando, abre a lista das seções com a atual
 * marcada.
 */
function SectionBar({ items }: { items: TocItem[] }) {
    const { t } = useTranslation();
    const active = useActiveHeading(items);
    const [open, setOpen] = useState(false);
    const panelId = useId();
    const root = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const index = items.findIndex((item) => item.id === active);

    useEffect(() => {
        if (!open) {
            return;
        }

        function outside(event: PointerEvent) {
            if (!root.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function escape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
                button.current?.focus();
            }
        }

        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape);

        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('keydown', escape);
        };
    }, [open]);

    return (
        // Sempre na página: a folga da rolagem conta com ela (ui.css)
        <div
            ref={root}
            data-section-bar
            className="absolute inset-x-0 top-full mt-2 lg:hidden"
        >
            {index >= 0 && (
                <>
                    <button
                        ref={button}
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpen((value) => !value)}
                        className="flex min-h-12 w-full items-center gap-3 rounded-full border border-primary/12 bg-surface/90 px-4 text-left text-label font-bold shadow-sm backdrop-blur-md backdrop-saturate-150 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <span className="sr-only">{t('preview.toc')}: </span>
                        <span className="min-w-0 truncate">
                            {items[index].text}
                        </span>
                        <span
                            aria-hidden="true"
                            className="h-1 min-w-8 flex-1 overflow-hidden rounded-full bg-surface-muted"
                        >
                            <span className="reading-progress block h-full bg-primary" />
                        </span>
                        <span className="shrink-0 text-meta font-semibold whitespace-nowrap text-text-secondary">
                            {t('reading.section_position', {
                                current: index + 1,
                                total: items.length,
                            })}
                        </span>
                        <ChevronDown
                            aria-hidden="true"
                            className={cn(
                                'size-4 shrink-0 text-text-secondary transition-transform duration-(--duration-normal)',
                                open && 'rotate-180',
                            )}
                        />
                    </button>
                    {open && (
                        <div
                            id={panelId}
                            className="mt-2 max-h-[60svh] overflow-y-auto rounded-section border border-border bg-surface p-4 shadow-lg"
                        >
                            <ArticleToc
                                items={items}
                                onNavigate={() => setOpen(false)}
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
