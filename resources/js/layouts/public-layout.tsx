import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import BottomNav, { hasBottomNav } from '@/layouts/parts/bottom-nav';
import SiteFooter from '@/layouts/parts/site-footer';
import SiteHeader from '@/layouts/parts/site-header';

/**
 * Páginas públicas: cabeçalho, conteúdo e rodapé. No celular, a maioria tem
 * a barra de navegação flutuando embaixo, e o fim da página ganha espaço
 * para ela.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const withNav = hasBottomNav(usePage().component);

    return (
        <div
            className={cn(
                'flex min-h-svh flex-col bg-bg text-text-primary',
                withNav &&
                    'max-md:pb-[calc(6rem+env(safe-area-inset-bottom,0px))]',
            )}
        >
            <SiteHeader withBottomNav={withNav} />
            <main className="flex flex-1 flex-col">{children}</main>
            <SiteFooter />
            {withNav && <BottomNav />}
        </div>
    );
}
