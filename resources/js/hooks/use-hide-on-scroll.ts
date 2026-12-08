import { useEffect, useState } from 'react';

/** Quanto rolar numa direção antes de trocar: tremidas do dedo não contam. */
const THRESHOLD = 8;

/** Perto do topo, a barra sempre aparece. */
const TOP = 80;

/**
 * Esconde ao rolar para baixo e mostra ao rolar para cima (D137): a barra
 * de ações do celular sai da frente enquanto a pessoa lê e volta quando ela
 * sobe a página.
 */
export function useHideOnScroll(): boolean {
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        let last = window.scrollY;
        let frame = 0;

        function update() {
            frame = 0;
            const y = window.scrollY;

            if (y <= TOP) {
                setHidden(false);
            } else if (y > last + THRESHOLD) {
                setHidden(true);
            } else if (y < last - THRESHOLD) {
                setHidden(false);
            } else {
                return;
            }

            last = y;
        }

        function schedule() {
            if (frame === 0) {
                frame = requestAnimationFrame(update);
            }
        }

        window.addEventListener('scroll', schedule, { passive: true });

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
        };
    }, []);

    return hidden;
}
