import { useEffect, useState } from 'react';

/**
 * Faixa da tela que decide a seção em leitura: a que cruza a linha um
 * pouco acima do meio. Acima da primeira seção (a abertura), nenhuma.
 */
const READING_BAND = '-40% 0px -55% 0px';

/**
 * Qual das seções da página está em leitura, pela rolagem. Recebe os ids na
 * ordem do documento; com mais de uma na faixa, vale a primeira. Sem
 * IntersectionObserver no navegador, nenhuma fica marcada.
 */
export function useActiveSection(ids: readonly string[]): string | null {
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined') {
            return;
        }

        const inBand = new Map<string, boolean>();
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) =>
                    inBand.set(entry.target.id, entry.isIntersecting),
                );
                setActive(ids.find((id) => inBand.get(id)) ?? null);
            },
            { rootMargin: READING_BAND },
        );

        ids.forEach((id) => {
            const section = document.getElementById(id);

            if (section) {
                observer.observe(section);
            }
        });

        return () => observer.disconnect();
    }, [ids]);

    return active;
}
