import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import SkipLink, { MAIN_ID } from '@/components/ui/skip-link';
import { cn } from '@/lib/utils';
import BottomNav, { hasBottomNav } from '@/layouts/parts/bottom-nav';
import SiteFooter from '@/layouts/parts/site-footer';
import SiteHeader from '@/layouts/parts/site-header';

/** Páginas em que o rodapé fica sem a linha da publicação. */
const WITHOUT_TRACK = ['articles/index', 'search/index'];

/**
 * Páginas públicas: cabeçalho, conteúdo e rodapé. No celular, a maioria tem
 * a barra de navegação flutuando embaixo, e o fim da página ganha espaço
 * para ela.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const { component } = usePage();
    const withNav = hasBottomNav(component);

    return (
        <div
            className={cn(
                'flex min-h-svh flex-col bg-bg text-text-primary',
                withNav &&
                    'max-md:pb-[calc(7.75rem+env(safe-area-inset-bottom,0px))]',
            )}
        >
            <SkipLink />
            <SiteHeader withBottomNav={withNav} />
            <main
                id={MAIN_ID}
                tabIndex={-1}
                className="flex flex-1 flex-col outline-none"
            >
                {children}
            </main>
            {/* A listagem já mostra o caminho em "Publicar aqui" (D136); a
                busca não precisa dele (D138) */}
            <SiteFooter withTrack={!WITHOUT_TRACK.includes(component)} />
            {withNav && <BottomNav />}
        </div>
    );
}
