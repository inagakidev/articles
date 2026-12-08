import { Link, router, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import {
    Bell,
    Bookmark,
    FileText,
    House,
    LayoutDashboard,
    LogIn,
    LogOut,
    PenLine,
    Search,
    Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
import FloatingBar from '@/components/ui/floating-bar';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';
import UserAvatar from '@/components/ui/user-avatar';
import { useWriteHref } from '@/hooks/use-write-href';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { login, logout, search } from '@/routes';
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
    'group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl text-xs leading-4 font-semibold text-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-ring';

const currentClass = 'font-extrabold text-text-on-selected';

function Pill({
    current,
    children,
}: {
    current?: boolean;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex h-7.5 w-13 items-center justify-center rounded-full transition-colors group-hover:bg-surface-hover',
                current &&
                    'bg-surface-selected group-hover:bg-surface-selected',
            )}
        >
            {children}
        </span>
    );
}

function NavLink({ label, href, Icon, current }: Item) {
    return (
        <Link
            href={href}
            aria-current={current ? 'page' : undefined}
            className={cn(itemClass, current && currentClass)}
        >
            <Pill current={current}>
                <Icon aria-hidden="true" className="size-5" />
            </Pill>
            <span className="max-w-full truncate">{label}</span>
        </Link>
    );
}

/**
 * Navegação principal no celular (DESIGN, abaixo de 768 px; D132). Flutua
 * embaixo, com efeito de vidro (`FloatingBar`, D97). Escrever é a ação
 * principal: fica no centro, num botão elevado com um anel da cor do fundo,
 * que o separa da barra. Com conta: Início, Buscar, Escrever, Avisos e
 * "Você", que abre a conta numa folha (Meus artigos, Favoritos,
 * Configurações, o painel, o tema e Sair). Sem conta: Início, Buscar,
 * Escrever e Entrar.
 */
export default function BottomNav() {
    const { t } = useTranslation();
    const { auth } = usePage().props;
    const component = usePage().component;
    const writeHref = useWriteHref();
    const [open, setOpen] = useState(false);
    const user = auth.user;

    const before: Item[] = [
        {
            label: t('site.nav.home'),
            href: articles(),
            Icon: House,
            current: component === 'articles/index',
        },
        { label: t('site.nav.search'), href: search(), Icon: Search },
    ];

    const account: Item[] = user
        ? [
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
              ...(user.is_admin
                  ? [
                        {
                            label: t('site.account.admin'),
                            href: adminDashboard(),
                            Icon: LayoutDashboard,
                            current: component.startsWith('admin/'),
                        },
                    ]
                  : []),
          ]
        : [];
    const accountCurrent = account.some((item) => item.current);

    return (
        <>
            <FloatingBar
                as="nav"
                label={t('site.nav.label')}
                className="bottom-bar-raised"
            >
                {before.map((item) => (
                    <NavLink key={item.label} {...item} />
                ))}

                <Link
                    href={writeHref}
                    aria-current={
                        component.startsWith('articles/') &&
                        component !== 'articles/index' &&
                        component !== 'articles/show'
                            ? 'page'
                            : undefined
                    }
                    className={cn(itemClass, 'font-bold text-text-primary')}
                >
                    <span className="-mt-7 inline-flex size-14 items-center justify-center rounded-full bg-primary text-text-on-primary shadow-primary ring-[5px] ring-bg transition-transform group-hover:bg-primary-hover group-active:scale-95 motion-reduce:transition-none">
                        <PenLine aria-hidden="true" className="size-6" />
                    </span>
                    <span className="max-w-full truncate">
                        {t('site.nav.write')}
                    </span>
                </Link>

                {user ? (
                    <>
                        <NavLink
                            label={t('site.nav.notifications')}
                            href={notifications()}
                            Icon={Bell}
                            current={component.startsWith('notifications/')}
                        />
                        <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-expanded={open}
                            onClick={() => setOpen(true)}
                            className={cn(
                                itemClass,
                                accountCurrent && currentClass,
                            )}
                        >
                            <Pill current={accountCurrent}>
                                <UserAvatar
                                    name={user.name}
                                    avatar={user.avatar}
                                    color={user.avatar_color}
                                    className="size-6 text-[0.625rem]"
                                />
                            </Pill>
                            <span className="max-w-full truncate">
                                {t('site.nav.you')}
                            </span>
                        </button>
                    </>
                ) : (
                    <NavLink
                        label={t('site.nav.login')}
                        href={login()}
                        Icon={LogIn}
                    />
                )}
            </FloatingBar>

            {user && (
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetContent
                        side="bottom"
                        className="rounded-t-[1.75rem] px-4 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] md:hidden"
                    >
                        <div className="flex items-center gap-3 px-1">
                            <UserAvatar
                                name={user.name}
                                avatar={user.avatar}
                                color={user.avatar_color}
                                className="size-11 text-meta"
                            />
                            <div className="min-w-0">
                                <SheetTitle className="truncate font-display text-card-title font-extrabold">
                                    {user.name}
                                </SheetTitle>
                                <SheetDescription className="truncate text-meta text-text-secondary">
                                    @{user.username}
                                </SheetDescription>
                            </div>
                        </div>
                        <ul className="mt-4 flex flex-col gap-1">
                            {account.map(({ label, href, Icon, current }) => (
                                <li key={label}>
                                    <Link
                                        href={href}
                                        aria-current={
                                            current ? 'page' : undefined
                                        }
                                        onClick={() => setOpen(false)}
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
                        <div className="mt-2 flex items-center gap-2">
                            <ThemeToggle
                                withLabel
                                className="h-11 w-auto gap-2 rounded-xl px-3 font-semibold"
                            />
                            <Link
                                href={logout()}
                                as="button"
                                onClick={() => router.flushAll()}
                                className="ml-auto inline-flex h-11 items-center gap-2 rounded-xl px-3 font-bold text-primary-text hover:bg-surface-hover"
                            >
                                <LogOut aria-hidden="true" className="size-5" />
                                {t('site.account.logout')}
                            </Link>
                        </div>
                    </SheetContent>
                </Sheet>
            )}
        </>
    );
}
