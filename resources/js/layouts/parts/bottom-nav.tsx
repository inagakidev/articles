import { Link, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import {
    Bell,
    Bookmark,
    Ellipsis,
    FileText,
    House,
    LayoutDashboard,
    LogIn,
    PenLine,
    Search,
    Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';
import { useWriteHref } from '@/hooks/use-write-href';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { login, search } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as articles, mine } from '@/routes/articles';
import { index as favorites } from '@/routes/favorites';
import { index as notifications } from '@/routes/notifications';
import { edit as settings } from '@/routes/profile';

/**
 * Páginas públicas sem a barra: a busca tem os filtros embaixo, e as
 * políticas e os erros são de passagem (prancha, telas de celular).
 */
const WITHOUT = ['search/', 'policies/', 'errors/'];

/** Lugares na barra; passou disso, o último vira "Mais". */
const SLOTS = 5;

export function hasBottomNav(component: string): boolean {
    return !WITHOUT.some((prefix) => component.startsWith(prefix));
}

type Item = {
    label: string;
    href: NonNullable<InertiaLinkProps['href']>;
    Icon: LucideIcon;
    current?: boolean;
};

const itemClass =
    'group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl text-[0.6875rem] leading-4 font-semibold text-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-ring';

function ItemFace({
    Icon,
    label,
    current,
}: {
    Icon: LucideIcon;
    label: string;
    current?: boolean;
}) {
    return (
        <>
            <span
                className={cn(
                    'inline-flex h-7.5 w-13 items-center justify-center rounded-full transition-colors group-hover:bg-surface-hover',
                    current &&
                        'bg-surface-selected group-hover:bg-surface-selected',
                )}
            >
                <Icon aria-hidden="true" className="size-5" />
            </span>
            <span className="max-w-full truncate">{label}</span>
        </>
    );
}

/**
 * Navegação principal no celular (DESIGN, abaixo de 768 px), na ordem de
 * uso: Início, Buscar, Escrever e, com conta, Avisos, Meus artigos,
 * Favoritos, Configurações e o painel; sem conta, Entrar. Cabem cinco
 * lugares: com mais destinos, o quinto vira "Mais", que abre o resto numa
 * folha. Flutua embaixo, com efeito de vidro, acima da área do sistema no
 * iPhone (D97).
 */
export default function BottomNav() {
    const { t } = useTranslation();
    const { auth } = usePage().props;
    const component = usePage().component;
    const writeHref = useWriteHref();
    const [more, setMore] = useState(false);

    const items: Item[] = [
        {
            label: t('site.nav.home'),
            href: articles(),
            Icon: House,
            current: component === 'articles/index',
        },
        { label: t('site.nav.search'), href: search(), Icon: Search },
        { label: t('site.nav.write'), href: writeHref, Icon: PenLine },
        ...(auth.user
            ? [
                  {
                      label: t('site.nav.notifications'),
                      href: notifications(),
                      Icon: Bell,
                      current: component.startsWith('notifications/'),
                  },
                  {
                      label: t('site.nav.my_articles'),
                      href: mine(),
                      Icon: FileText,
                      current: component.startsWith('my-articles/'),
                  },
                  {
                      label: t('site.nav.favorites'),
                      href: favorites(),
                      Icon: Bookmark,
                      current: component.startsWith('favorites/'),
                  },
                  {
                      label: t('site.account.settings'),
                      href: settings(),
                      Icon: Settings,
                      current: component.startsWith('settings/'),
                  },
                  ...(auth.user.is_admin
                      ? [
                            {
                                label: t('site.account.admin'),
                                href: adminDashboard(),
                                Icon: LayoutDashboard,
                            },
                        ]
                      : []),
              ]
            : [{ label: t('site.nav.login'), href: login(), Icon: LogIn }]),
    ];

    const overflow = items.length > SLOTS;
    const shown = overflow ? items.slice(0, SLOTS - 1) : items;
    const rest = overflow ? items.slice(SLOTS - 1) : [];
    const restCurrent = rest.some((item) => item.current);

    return (
        <>
            <nav
                aria-label={t('site.nav.label')}
                className="bottom-nav fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-40 flex rounded-[1.75rem] border border-border/70 bg-surface/70 px-1 py-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.35)] backdrop-blur-xl backdrop-saturate-150 supports-[not(backdrop-filter:blur(0))]:bg-surface md:hidden"
            >
                {shown.map(({ label, href, Icon, current }) => (
                    <Link
                        key={label}
                        href={href}
                        aria-current={current ? 'page' : undefined}
                        className={cn(
                            itemClass,
                            current && 'font-extrabold text-text-on-selected',
                        )}
                    >
                        <ItemFace Icon={Icon} label={label} current={current} />
                    </Link>
                ))}
                {overflow && (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => setMore(true)}
                        className={cn(
                            itemClass,
                            restCurrent &&
                                'font-extrabold text-text-on-selected',
                        )}
                    >
                        <ItemFace
                            Icon={Ellipsis}
                            label={t('site.nav.more')}
                            current={restCurrent}
                        />
                    </button>
                )}
            </nav>

            {overflow && (
                <Sheet open={more} onOpenChange={setMore}>
                    <SheetContent
                        side="bottom"
                        className="rounded-t-[1.75rem] px-4 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] md:hidden"
                    >
                        <SheetTitle className="font-display text-h3 font-extrabold">
                            {t('site.nav.more_title')}
                        </SheetTitle>
                        <SheetDescription className="sr-only">
                            {t('site.nav.more_text')}
                        </SheetDescription>
                        <ul className="mt-3 flex flex-col gap-1">
                            {rest.map(({ label, href, Icon, current }) => (
                                <li key={label}>
                                    <Link
                                        href={href}
                                        aria-current={
                                            current ? 'page' : undefined
                                        }
                                        onClick={() => setMore(false)}
                                        className="flex h-12 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-surface-hover aria-[current=page]:bg-surface-selected aria-[current=page]:font-bold aria-[current=page]:text-text-on-selected"
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-5"
                                        />
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </SheetContent>
                </Sheet>
            )}
        </>
    );
}
