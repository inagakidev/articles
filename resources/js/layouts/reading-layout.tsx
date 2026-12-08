import type { ReactNode } from 'react';
import SkipLink, { MAIN_ID } from '@/components/ui/skip-link';
import ReadingHeader from '@/layouts/parts/reading-header';
import SiteFooter from '@/layouts/parts/site-footer';

/** Leitura de um artigo: cabeçalho discreto, o texto e o rodapé do site. */
export default function ReadingLayout({ children }: { children: ReactNode }) {
    return (
        // No celular, o fim da página deixa espaço para a barra de ações (D98)
        <div className="flex min-h-svh flex-col bg-bg text-text-primary max-md:pb-[calc(6rem+env(safe-area-inset-bottom,0px))]">
            <SkipLink />
            <ReadingHeader />
            <main
                id={MAIN_ID}
                tabIndex={-1}
                className="flex flex-1 flex-col outline-none"
            >
                {children}
            </main>
            {/* A leitura não repete o caminho da publicação (D137) */}
            <SiteFooter withTrack={false} />
        </div>
    );
}
