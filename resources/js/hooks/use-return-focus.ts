import { useRef } from 'react';

type AutoFocusHandler = (event: Event) => void;

/**
 * Devolve o foco a quem abriu um diálogo ou folha (WCAG 2.4.3). O Radix só
 * faz isso quando quem abre é o `Trigger` dele; aqui quase tudo abre por um
 * botão comum com `open` controlado, e o foco caía no começo da página.
 *
 * Guarda o elemento com foco ao abrir e, ao fechar, volta para ele se ainda
 * estiver na página. Quem passa os próprios handlers continua no controle:
 * um `preventDefault()` neles desliga esta volta.
 */
export function useReturnFocus({
    onOpenAutoFocus,
    onCloseAutoFocus,
}: {
    onOpenAutoFocus?: AutoFocusHandler;
    onCloseAutoFocus?: AutoFocusHandler;
}) {
    const opener = useRef<HTMLElement | null>(null);

    return {
        onOpenAutoFocus: (event: Event) => {
            opener.current =
                document.activeElement instanceof HTMLElement
                    ? document.activeElement
                    : null;
            onOpenAutoFocus?.(event);
        },
        onCloseAutoFocus: (event: Event) => {
            onCloseAutoFocus?.(event);

            const target = opener.current;
            opener.current = null;

            if (event.defaultPrevented || !target?.isConnected) {
                return;
            }

            event.preventDefault();
            target.focus();
        },
    };
}
