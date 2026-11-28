import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { scrollToAnchor } from '@/lib/scroll';

function setup(reduce: boolean) {
    window.matchMedia = vi.fn().mockReturnValue({ matches: reduce }) as never;
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    render(
        <>
            <a href="#alvo" onClick={scrollToAnchor}>
                Ir
            </a>
            <section id="alvo" tabIndex={-1}>
                Seção
            </section>
        </>,
    );

    return scroll;
}

describe('rolagem até uma seção', () => {
    afterEach(() => window.history.replaceState(null, '', '/'));

    it('desliza até a seção, guarda o endereço e leva o foco', () => {
        const scroll = setup(false);

        fireEvent.click(screen.getByRole('link', { name: 'Ir' }));

        expect(scroll).toHaveBeenCalledWith({
            block: 'start',
            behavior: 'smooth',
        });
        expect(window.location.hash).toBe('#alvo');
        expect(screen.getByText('Seção')).toHaveFocus();
    });

    it('com "reduzir movimento", vai direto', () => {
        const scroll = setup(true);

        fireEvent.click(screen.getByRole('link', { name: 'Ir' }));

        expect(scroll).toHaveBeenCalledWith({
            block: 'start',
            behavior: 'auto',
        });
    });

    it('clique com modificador fica com o navegador', () => {
        const scroll = setup(false);

        fireEvent.click(screen.getByRole('link', { name: 'Ir' }), {
            ctrlKey: true,
        });

        expect(scroll).not.toHaveBeenCalled();
    });
});
