import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Barra que flutua embaixo da tela no celular, em pílula com efeito de vidro
 * (D97): a navegação das páginas públicas e as ações da leitura. Sem suporte
 * a desfoque, o fundo fica sólido. A classe `bottom-bar` deixa os toasts, o
 * foco e o fim da página acima dela (css/app/ui.css).
 */
export default function FloatingBar({
    as: Tag = 'div',
    label,
    className,
    children,
}: {
    as?: 'div' | 'nav' | 'aside';
    label: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <Tag
            aria-label={label}
            className={cn(
                'bottom-bar fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-40 flex rounded-[1.75rem] border border-border/70 bg-surface/70 px-1 py-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.35)] backdrop-blur-xl backdrop-saturate-150 supports-[not(backdrop-filter:blur(0))]:bg-surface md:hidden',
                className,
            )}
        >
            {children}
        </Tag>
    );
}
