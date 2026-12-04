import type { MouseEvent } from 'react';

/** Sem "reduzir movimento" nem animações pausadas, a rolagem desliza. */
function behavior(): ScrollBehavior {
    const calm =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('motion-paused');

    return calm ? 'auto' : 'smooth';
}

/** Leva a leitura até o elemento, deslizando quando o movimento é permitido. */
export function scrollToElement(
    element: Element | null,
    block: ScrollLogicalPosition = 'start',
): void {
    // `scrollIntoView` falta em alguns ambientes (jsdom nos testes)
    element?.scrollIntoView?.({ block, behavior: behavior() });
}

/**
 * Clique num link para uma seção da página (`#comentarios`, o sumário):
 * desliza até ela, põe o endereço no histórico sem nova entrada e leva o
 * foco para lá, se ela aceitar foco. Cliques com modificador seguem o
 * normal do navegador.
 */
export function scrollToAnchor(event: MouseEvent<HTMLAnchorElement>): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
    }

    const hash = event.currentTarget.hash;
    const target = hash
        ? document.getElementById(decodeURIComponent(hash.slice(1)))
        : null;

    if (!target) {
        return;
    }

    event.preventDefault();
    scrollToElement(target);
    window.history.replaceState(window.history.state, '', hash);

    if (target.hasAttribute('tabindex')) {
        target.focus({ preventScroll: true });
    }
}
