import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Option<T extends string> = {
    value: T;
    label: string;
    Icon?: LucideIcon;
    /** Idioma do rótulo, quando ele está em outro idioma (nome do idioma). */
    lang?: string;
};

/**
 * Escolha entre poucas opções lado a lado (tema, idioma). É um grupo de
 * rádios nativos: setas trocam a opção e o leitor de tela anuncia o grupo.
 */
export default function SegmentedControl<T extends string>({
    name,
    label,
    value,
    options,
    onChange,
    iconOnly = false,
    stackOnMobile = false,
    className,
}: {
    name: string;
    /** Nome do grupo para leitores de tela. */
    label: string;
    value: T;
    options: Option<T>[];
    onChange: (value: T) => void;
    /** Só os ícones, menor; o rótulo fica para leitores de tela e no `title`. */
    iconOnly?: boolean;
    /**
     * No celular, ocupa a largura toda em colunas iguais, com o ícone sobre o
     * rótulo: opções de rótulo longo não quebram para outra linha (D128).
     */
    stackOnMobile?: boolean;
    className?: string;
}) {
    return (
        <div
            role="radiogroup"
            aria-label={label}
            className={cn(
                'inline-flex flex-wrap rounded-full bg-surface-muted',
                iconOnly ? 'gap-0.5 p-0.5' : 'gap-1 p-1',
                stackOnMobile &&
                    'max-sm:grid max-sm:w-full max-sm:auto-cols-fr max-sm:grid-flow-col max-sm:rounded-2xl',
                className,
            )}
        >
            {options.map((option) => (
                <label
                    key={option.value}
                    lang={option.lang}
                    title={iconOnly ? option.label : undefined}
                    className={cn(
                        'relative inline-flex cursor-pointer items-center gap-2 rounded-full text-meta',
                        'font-semibold text-text-secondary transition-colors duration-(--duration-fast) has-checked:bg-surface has-checked:font-extrabold has-checked:text-text-primary has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
                        iconOnly ? 'size-8 justify-center' : 'h-10 px-4',
                        stackOnMobile &&
                            'max-sm:h-auto max-sm:min-h-11 max-sm:flex-col max-sm:justify-center max-sm:gap-1 max-sm:rounded-xl max-sm:px-2 max-sm:py-2 max-sm:text-center',
                    )}
                >
                    <input
                        type="radio"
                        name={name}
                        value={option.value}
                        checked={value === option.value}
                        onChange={() => onChange(option.value)}
                        className="sr-only"
                    />
                    {option.Icon && (
                        <option.Icon aria-hidden="true" className="size-4" />
                    )}
                    {iconOnly ? (
                        <span className="sr-only">{option.label}</span>
                    ) : (
                        option.label
                    )}
                </label>
            ))}
        </div>
    );
}
