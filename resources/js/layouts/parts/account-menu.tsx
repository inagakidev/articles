import { Link, router, usePage } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import {
    Bookmark,
    FileText,
    LayoutDashboard,
    LogOut,
    Settings,
    Star,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import UserAvatar from '@/components/ui/user-avatar';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { mine } from '@/routes/articles';
import { index as favorites } from '@/routes/favorites';
import { edit as settings } from '@/routes/profile';

type Item = {
    label: string;
    href: NonNullable<InertiaLinkProps['href']>;
    Icon: LucideIcon;
    /** Classes do item (por exemplo, só no celular). */
    className?: string;
};

/** Item do menu: ícone em lavanda que balança ao passar o mouse (D115). */
const itemClass = cn(
    'h-11 gap-3 rounded-xl px-3 text-[0.9375rem] font-semibold text-text-primary',
    'focus:bg-surface-muted focus:text-text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    '[&_svg:not([class*=size-])]:size-4.5',
    '[&_svg]:transition-transform [&_svg]:duration-(--duration-slow) [&_svg]:ease-spring motion-safe:focus:[&_svg:first-child]:translate-x-0.5 motion-safe:focus:[&_svg:first-child]:-rotate-8',
);

/** A divisória tracejada da folha. */
const dashed = 'border-dashed border-pastel-lavender';

function pathOf(href: Item['href']): string {
    return typeof href === 'string' ? href : href.url;
}

/**
 * Menu da conta de quem entrou, como uma folha de papel com a ponta dobrada
 * (D115): nome e e-mail, "Meus artigos", atalhos e "Sair". Fica nos
 * cabeçalhos do site, da leitura, da apresentação e do painel; para a
 * administradora, tem o atalho para o painel (D75). A página atual fica
 * marcada, com `aria-current`.
 */
export default function AccountMenu({
    items = [],
    className,
}: {
    /** Atalhos próprios do cabeçalho, antes dos de sempre. */
    items?: Item[];
    className?: string;
}) {
    const page = usePage();
    const { auth } = page.props;
    const { t } = useTranslation();

    if (!auth.user) {
        return null;
    }

    const user = auth.user;
    const links: Item[] = [
        ...items,
        { label: t('site.nav.my_articles'), href: mine(), Icon: FileText },
        { label: t('site.nav.favorites'), href: favorites(), Icon: Bookmark },
        ...(user.is_admin
            ? [
                  {
                      label: t('site.account.admin'),
                      href: adminDashboard(),
                      Icon: LayoutDashboard,
                  },
              ]
            : []),
        { label: t('site.account.settings'), href: settings(), Icon: Settings },
    ];

    const current = page.url.split(/[?#]/)[0];
    const isCurrent = (href: Item['href']) => {
        const path = pathOf(href).split(/[?#]/)[0];

        return current === path || current.startsWith(`${path}/`);
    };

    return (
        // Não modal, como o sino: o resto da página não fica escondido com foco dentro
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger
                aria-label={t('site.account.menu', { name: user.name })}
                className={cn(
                    'touch-target relative shrink-0 rounded-full ring-offset-2 ring-offset-surface data-[state=open]:ring-2 data-[state=open]:ring-text-primary',
                    className,
                )}
            >
                <UserAvatar
                    name={user.name}
                    avatar={user.avatar}
                    color={user.avatar_color}
                    className="size-9 text-caption"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                sideOffset={12}
                className="w-75 overflow-visible rounded-none border-0 bg-transparent p-0 text-text-primary shadow-none drop-shadow-[0_18px_24px_rgb(12_10_20/0.3)] motion-safe:-rotate-[0.6deg]"
            >
                <div className="relative rounded-[1.375rem] rounded-tr-none bg-bg p-2.5 [clip-path:polygon(0_0,calc(100%-2.25rem)_0,100%_2.25rem,100%_100%,0_100%)] dark:bg-surface-elevated">
                    {/* A ponta dobrada da folha */}
                    <span
                        aria-hidden="true"
                        className="absolute top-0 right-0 size-9 rounded-bl-[0.625rem] bg-pastel-lavender"
                    />
                    <DropdownMenuLabel
                        className={cn(
                            'flex items-center gap-3 border-b-[1.5px] px-3 pt-3 pb-3.5 font-normal',
                            dashed,
                        )}
                    >
                        <UserAvatar
                            name={user.name}
                            avatar={user.avatar}
                            color={user.avatar_color}
                            className="size-11 text-meta ring-2 ring-text-on-selected"
                        />
                        <span className="flex min-w-0 flex-col">
                            <span className="font-display text-base leading-tight font-extrabold">
                                <span className="bg-[linear-gradient(transparent_55%,var(--color-editor-highlight-amarelo)_55%)] px-0.5">
                                    {user.name}
                                </span>
                            </span>
                            <span className="mt-0.5 truncate text-caption text-text-secondary">
                                {user.email}
                            </span>
                        </span>
                    </DropdownMenuLabel>
                    <div className="mt-2 flex flex-col gap-0.5">
                        {links.map(
                            ({ label, href, Icon, className: extra }) => {
                                const active = isCurrent(href);

                                return (
                                    <DropdownMenuItem
                                        key={label}
                                        asChild
                                        className={cn(
                                            itemClass,
                                            active &&
                                                'bg-surface-selected font-bold text-text-on-selected focus:bg-surface-selected focus:text-text-on-selected',
                                            extra,
                                        )}
                                    >
                                        <Link
                                            href={href}
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                        >
                                            <Icon
                                                aria-hidden="true"
                                                className="text-primary-text"
                                            />
                                            <span className="flex-1">
                                                {label}
                                            </span>
                                            {active && (
                                                <Star
                                                    aria-hidden="true"
                                                    className="size-3.5 fill-current text-primary-text"
                                                />
                                            )}
                                        </Link>
                                    </DropdownMenuItem>
                                );
                            },
                        )}
                    </div>
                    <span
                        aria-hidden="true"
                        className={cn(
                            'mx-3 my-2 block border-t-[1.5px]',
                            dashed,
                        )}
                    />
                    <DropdownMenuItem
                        asChild
                        className={cn(
                            itemClass,
                            'font-bold text-primary-text focus:text-primary-text',
                        )}
                    >
                        <Link
                            href={logout()}
                            as="button"
                            className="w-full"
                            onClick={() => router.flushAll()}
                        >
                            <LogOut
                                aria-hidden="true"
                                className="text-primary-text"
                            />
                            {t('site.account.logout')}
                        </Link>
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
