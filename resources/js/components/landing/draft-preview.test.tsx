import { act, render, screen } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import DraftPreview from '@/components/landing/draft-preview';

function motion(reduce: boolean) {
    window.matchMedia = vi.fn().mockReturnValue({ matches: reduce }) as never;
}

/** O título como aparece agora, sem o cursor. */
const title = (container: HTMLElement) =>
    container.querySelector('p')?.textContent ?? '';

describe('artigo de exemplo da chamada final', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        document.documentElement.classList.remove('motion-paused');
    });

    it('começa parado no artigo publicado, inteiro', () => {
        motion(false);
        const { container } = render(<DraftPreview />);

        expect(title(container)).toBe('Filas no Laravel sem dor de cabeça');
        expect(screen.getAllByText('Publicado')).toHaveLength(2);
        expect(container.firstElementChild).toHaveAttribute(
            'aria-hidden',
            'true',
        );
    });

    it('escreve o próximo título e passa por rascunho, revisão e publicado', () => {
        motion(false);
        const { container } = render(<DraftPreview />);

        act(() => {
            vi.advanceTimersByTime(2500 + 55 * 4);
        });
        expect(title(container)).toBe('Meu ');
        expect(screen.getByText('Rascunho')).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(55 * 40 + 220 * 4 + 500);
        });
        expect(title(container)).toBe('Meu primeiro PR em open source');
        expect(screen.getByText('Aguardando revisão')).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(1400);
        });
        expect(screen.getAllByText('Publicado')).toHaveLength(2);
    });

    it('com "reduzir movimento", não se mexe', () => {
        motion(true);
        const { container } = render(<DraftPreview />);

        act(() => {
            vi.advanceTimersByTime(10_000);
        });
        expect(title(container)).toBe('Filas no Laravel sem dor de cabeça');
        expect(screen.queryByText('Rascunho')).toBeNull();
    });

    it('com as animações pausadas, não se mexe', () => {
        motion(false);
        document.documentElement.classList.add('motion-paused');
        const { container } = render(<DraftPreview />);

        act(() => {
            vi.advanceTimersByTime(10_000);
        });
        expect(title(container)).toBe('Filas no Laravel sem dor de cabeça');
    });
});
