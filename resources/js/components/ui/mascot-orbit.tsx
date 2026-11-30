import { Bookmark, CircleCheck, Code, PenLine } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * O mascote no centro de duas órbitas tracejadas, com ícones e pontos que
 * giram um quarto de volta e param (pranchas de entrar, criar conta e início).
 * Tudo aqui é decoração: o mascote vem como filho e já é decorativo.
 */
const icons = [
    { Icon: PenLine, angle: 0, className: 'text-primary-text' },
    { Icon: Code, angle: 90, className: 'text-primary-text' },
    { Icon: Bookmark, angle: 180, className: 'text-primary-text' },
    { Icon: CircleCheck, angle: 270, className: 'text-success-fg' },
];

const dots = [
    { angle: 45, className: 'bg-pastel-pink' },
    { angle: 165, className: 'bg-pastel-yellow' },
    { angle: 285, className: 'bg-pastel-mint' },
];

/** Raio das órbitas e lado do quadro em cada tamanho. */
const sizes = {
    // Abertura da página de apresentação
    lg: {
        outer: 'min(200px, 40vw)',
        inner: 'min(150px, 30vw)',
        box: 'w-[min(460px,92vw)]',
        icon: 'size-[26px]',
    },
    md: {
        outer: 'min(175px, 40vw)',
        inner: 'min(128px, 30vw)',
        box: 'w-[min(400px,92vw)]',
        icon: 'size-[26px]',
    },
    // Palco do celular (D68): o mascote menor, sem disputar com o formulário.
    sm: {
        outer: '104px',
        inner: '76px',
        box: 'w-60',
        icon: 'size-5',
    },
};

function position(radius: string, angle: number) {
    return {
        '--orbit-radius': radius,
        '--orbit-angle': `${angle}deg`,
    } as CSSProperties;
}

export default function MascotOrbit({
    children,
    size = 'md',
    float = true,
    className,
}: {
    children: ReactNode;
    size?: keyof typeof sizes;
    /** Falso quando o próprio mascote flutua (com a sombra parada no chão). */
    float?: boolean;
    className?: string;
}) {
    const { outer, inner, box, icon } = sizes[size];

    return (
        <div
            className={cn(
                'relative flex aspect-square items-center justify-center',
                box,
                // No celular, o palco é o mesmo em toda tela, como o mascote (D108)
                '[--orbit-inner:var(--orbit-inner-base)] [--orbit-outer:var(--orbit-outer-base)]',
                'max-sm:w-60 max-sm:[--orbit-inner:76px] max-sm:[--orbit-outer:104px]',
                className,
            )}
            style={
                {
                    '--orbit-outer-base': outer,
                    '--orbit-inner-base': inner,
                } as CSSProperties
            }
        >
            <span
                aria-hidden="true"
                className="absolute rounded-full border-[1.5px] border-dashed border-pastel-lavender"
                style={{ inset: 'calc(50% - var(--orbit-outer))' }}
            />
            <span
                aria-hidden="true"
                className="absolute rounded-full border-[1.5px] border-dashed border-surface-selected"
                style={{ inset: 'calc(50% - var(--orbit-inner))' }}
            />
            {icons.map(({ Icon, angle, className: color }) => (
                <span
                    key={angle}
                    aria-hidden="true"
                    className="orbit-item inline-flex size-12 items-center justify-center opacity-80"
                    style={position('var(--orbit-outer)', angle)}
                >
                    <Icon className={cn(icon, 'max-sm:size-5', color)} />
                </span>
            ))}
            {dots.map(({ angle, className: color }) => (
                <span
                    key={angle}
                    aria-hidden="true"
                    className="orbit-item orbit-item-reverse inline-flex size-12 items-center justify-center"
                    style={position('var(--orbit-inner)', angle)}
                >
                    <span className={cn('size-4 rounded-full', color)} />
                </span>
            ))}
            <div className={cn('relative', float && 'animate-float')}>
                {children}
            </div>
        </div>
    );
}
