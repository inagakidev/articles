import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import ArticleToc from '@/components/articles/article-toc';

const items = [
    { id: 'fila', text: 'A fila', level: 2 as const },
    { id: 'worker', text: 'Quem tira o job', level: 2 as const },
];

/** Põe os títulos na página, cada um a uma distância do topo da tela. */
function headingsAt(tops: Record<string, number>) {
    for (const [id, top] of Object.entries(tops)) {
        const heading = document.createElement('h2');
        heading.id = id;
        heading.getBoundingClientRect = () => ({ top }) as DOMRect;
        document.body.append(heading);
    }
}

function current() {
    return screen
        .getAllByRole('link')
        .find((link) => link.getAttribute('aria-current') === 'location');
}

describe('sumário do artigo', () => {
    const height = window.innerHeight;

    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
        document.body.innerHTML = '';
    });

    afterEach(() => {
        Object.assign(window, { innerHeight: height });
    });

    it('antes do primeiro título, nenhum fica marcado', () => {
        Object.assign(window, { innerHeight: 900 });
        headingsAt({ fila: 500, worker: 1400 });

        render(<ArticleToc items={items} />);

        expect(current()).toBeUndefined();
    });

    it('marca o título que passou de um terço da tela, sem esperar o cabeçalho (D125)', () => {
        Object.assign(window, { innerHeight: 900 });
        // 280 px: abaixo do cabeçalho (120), acima de um terço da tela (300)
        headingsAt({ fila: -400, worker: 280 });

        render(<ArticleToc items={items} />);

        expect(current()).toHaveTextContent('Quem tira o job');
    });

    it('em tela baixa, a linha não sobe acima do cabeçalho', () => {
        Object.assign(window, { innerHeight: 240 });
        headingsAt({ fila: 100, worker: 130 });

        render(<ArticleToc items={items} />);

        expect(current()).toHaveTextContent('A fila');
    });

    it('acompanha a rolagem', async () => {
        Object.assign(window, { innerHeight: 900 });
        headingsAt({ fila: 200, worker: 900 });
        render(<ArticleToc items={items} />);
        expect(current()).toHaveTextContent('A fila');

        document.getElementById('worker')!.getBoundingClientRect = () =>
            ({ top: 250 }) as DOMRect;
        await act(async () => {
            window.dispatchEvent(new Event('scroll'));
            await new Promise((resolve) => requestAnimationFrame(resolve));
        });

        expect(current()).toHaveTextContent('Quem tira o job');
    });
});
