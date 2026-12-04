import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const sizes = {
    /** Na barra de formatação do editor. */
    sm: 'h-9 pr-9 pl-3.5 text-meta font-semibold',
    /** Filtros e ordenação, ao lado de botões `md`. */
    md: 'h-11 pr-10 pl-4 text-[0.9375rem]',
    /** Em formulários, com a altura do `Input`. */
    lg: 'h-12 pr-11 pl-5 text-body',
} as const;

const chevron = {
    sm: 'right-3 size-4',
    md: 'right-3.5 size-4',
    lg: 'right-4.5 size-4.5',
} as const;

/**
 * O select do design system (D113): o nativo do navegador, por
 * acessibilidade e pelo teclado do celular, em pílula (D76), com a seta do
 * próprio app num lugar fixo e o contorno `border-strong` (WCAG 1.4.11).
 * `className` vai para a caixa de fora (largura, margens); o resto, para o
 * `<select>`.
 */
export default function NativeSelect({
    size = 'md',
    className,
    children,
    ...props
}: Omit<ComponentProps<'select'>, 'size'> & {
    size?: keyof typeof sizes;
}) {
    return (
        <span
            data-slot="native-select"
            className={cn('relative inline-flex shrink-0', className)}
        >
            <select
                {...props}
                className={cn(
                    'w-full min-w-0 cursor-pointer appearance-none truncate rounded-full border border-border-strong bg-surface text-text-primary transition-[border-color] hover:border-text-secondary disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text aria-invalid:border-2 aria-invalid:border-danger-fg',
                    sizes[size],
                )}
            >
                {children}
            </select>
            <ChevronDown
                aria-hidden="true"
                className={cn(
                    'pointer-events-none absolute top-1/2 -translate-y-1/2 text-text-secondary',
                    chevron[size],
                )}
            />
        </span>
    );
}
