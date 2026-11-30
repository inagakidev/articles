import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Botões de ação de uma tela ou de um estado vazio (D108). No celular, cada
 * um ocupa a largura toda, com 48 px de altura, um embaixo do outro (o
 * principal primeiro); do `sm` em diante, ficam lado a lado no tamanho do
 * texto.
 */
export default function ActionRow({
    children,
    align = 'start',
    className,
}: {
    children: ReactNode;
    /** Alinhamento do `sm` em diante. */
    align?: 'start' | 'center';
    className?: string;
}) {
    return (
        <div
            data-action-row
            className={cn(
                'flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap',
                'max-sm:[&>*]:h-12 max-sm:[&>*]:w-full',
                align === 'center' && 'sm:justify-center',
                className,
            )}
        >
            {children}
        </div>
    );
}
