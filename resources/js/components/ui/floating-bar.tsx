import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Barra que flutua embaixo da tela no celular, em pílula com efeito de vidro
 * (D97): a navegação das páginas públicas e as ações da leitura. Sem suporte
 * a desfoque, o fundo fica sólido. A classe `bottom-bar` deixa os toasts, o
 * foco e o fim da página acima dela (css/app/ui.css). `retracted` desce a
 * barra para fora da tela (a leitura, ao rolar para baixo, D137); com o
 * foco do teclado dentro dela, a barra volta.
 */
export default function FloatingBar({
    as: Tag = 'div',
    label,
    retracted = false,
    className,
    children,
}: {
    as?: 'div' | 'nav' | 'aside';
    label: string;
    retracted?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <Tag
            aria-label={label}
            data-retracted={retracted || undefined}
            className={cn(
                'bottom-bar fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-40 flex rounded-[1.75rem] border border-border/70 bg-surface/70 px-1 py-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.35)] backdrop-blur-xl backdrop-saturate-150 transition-transform duration-(--duration-normal) ease-standard supports-[not(backdrop-filter:blur(0))]:bg-surface md:hidden',
                retracted &&
                    'translate-y-[calc(100%+1.5rem+env(safe-area-inset-bottom,0px))] focus-within:translate-y-0',
                className,
            )}
        >
            {children}
        </Tag>
    );
}
