import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Espaço entre os itens, o mesmo de `.marquee-track` (css/app/effects.css). */
const GAP = 20;

/**
 * Faixa que rola sem fim (efeito em css/app/effects.css). A faixa tem duas
 * metades iguais e anda uma metade por ciclo, emendando o fim no começo.
 * Quando o conteúdo é mais estreito que a faixa, ele se repete dentro de cada
 * metade até cobrir a largura toda, para nunca sobrar espaço vazio. Só o
 * primeiro conteúdo é lido; as cópias ficam ocultas para leitores de tela e
 * fora do foco. Pausa ao passar o mouse, com foco dentro ou com "Pausar
 * animações".
 */
export default function Marquee({
    children,
    reverse = false,
    fast = false,
    className,
}: {
    children: ReactNode;
    reverse?: boolean;
    fast?: boolean;
    className?: string;
}) {
    const frame = useRef<HTMLDivElement>(null);
    const half = useRef<HTMLDivElement>(null);
    const [repeat, setRepeat] = useState(1);

    useLayoutEffect(() => {
        const box = frame.current;
        const group = half.current;

        if (!box || !group || typeof ResizeObserver === 'undefined') {
            return;
        }

        const measure = () => {
            // Largura de um conteúdo, com o espaço que o separa do próximo
            const unit = (group.scrollWidth + GAP) / repeat;

            if (unit <= GAP) {
                return;
            }

            const needed = Math.max(
                1,
                Math.ceil((box.clientWidth + GAP) / unit),
            );
            setRepeat((current) => (current === needed ? current : needed));
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(box);

        return () => observer.disconnect();
    }, [repeat, children]);

    const copies = (count: number) =>
        Array.from({ length: count }, (_, index) => (
            <div
                key={index}
                className="marquee-repeat"
                aria-hidden="true"
                inert
            >
                {children}
            </div>
        ));

    return (
        <div ref={frame} className={cn('marquee', className)}>
            <div
                className={cn(
                    'marquee-track',
                    reverse && 'marquee-reverse',
                    fast && 'marquee-fast',
                )}
                // Mais cópias, caminho maior: o tempo cresce junto para a
                // velocidade não mudar.
                style={{ '--marquee-repeat': repeat } as CSSProperties}
            >
                <div ref={half}>
                    {children}
                    {copies(repeat - 1)}
                </div>
                <div className="marquee-copy" aria-hidden="true" inert>
                    {children}
                    {copies(repeat - 1)}
                </div>
            </div>
        </div>
    );
}
