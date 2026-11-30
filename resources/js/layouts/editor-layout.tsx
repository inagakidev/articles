import type { ReactNode } from 'react';
import SkipLink from '@/components/ui/skip-link';

/**
 * Editor e prévia: tela cheia, com o próprio cabeçalho de cada página
 * (pranchas "Editor" e "Prévia"), sem o cabeçalho do site. Cada página
 * marca o próprio conteúdo principal com `MAIN_ID`.
 */
export default function EditorLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-svh bg-bg text-text-primary">
            <SkipLink />
            {children}
        </div>
    );
}
