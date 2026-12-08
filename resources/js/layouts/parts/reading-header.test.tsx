import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import ReadingHeader from '@/layouts/parts/reading-header';

vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({ appearance: 'system', updateAppearance: vi.fn() }),
}));

describe('cabeçalho da leitura', () => {
    it('volta aos artigos, busca, entra e mostra o quanto já foi lido na barra flutuante', () => {
        testPage.url = '/artigos/um-artigo';
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            name: 'he4rt ink',
            auth: { user: null },
        });
        const { container } = render(<ReadingHeader />);
        const header = container.querySelector('header')!;

        expect(header).toHaveAttribute('data-sticky-top');
        expect(screen.getByRole('link', { name: 'Artigos' })).toHaveAttribute(
            'href',
            '/artigos',
        );
        expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute(
            'href',
            '/login',
        );
        expect(
            screen.getByRole('button', { name: /Idioma/ }),
        ).toHaveTextContent('PT');
        expect(header.querySelector('.reading-progress')).not.toBeNull();
    });

    describe('faixa da seção em leitura (D137)', () => {
        const toc = [
            { id: 'fila', text: 'A fila', level: 2 },
            { id: 'worker', text: 'Quem tira o job', level: 2 },
            { id: 'falhas', text: 'Quando tudo falha', level: 2 },
        ];

        /** Põe os títulos na página, cada um a uma distância do topo. */
        function headingsAt(tops: Record<string, number>) {
            for (const [id, top] of Object.entries(tops)) {
                let heading = document.getElementById(id);

                if (!heading) {
                    heading = document.createElement('h2');
                    heading.id = id;
                    document.body.append(heading);
                }

                heading.getBoundingClientRect = () => ({ top }) as DOMRect;
            }
        }

        beforeEach(() => {
            document.body.innerHTML = '';
            Object.assign(window, { innerHeight: 900 });
            testPage.url = '/artigos/um-artigo';
            Object.assign(testPage.props, {
                locale: 'pt_BR',
                name: 'he4rt ink',
                auth: { user: null },
                article: { toc },
            });
        });

        const sectionButton = () =>
            screen.queryByRole('button', { name: /^Neste artigo:/ });

        it('antes do primeiro título, a faixa não aparece', () => {
            headingsAt({ fila: 600, worker: 1400, falhas: 2200 });
            render(<ReadingHeader />);

            expect(sectionButton()).toBeNull();
        });

        it('mostra a seção atual e a posição, e aparece ao passar do primeiro título', async () => {
            headingsAt({ fila: 600, worker: 1400, falhas: 2200 });
            render(<ReadingHeader />);

            headingsAt({ fila: -600, worker: 200, falhas: 1000 });
            await act(async () => {
                window.dispatchEvent(new Event('scroll'));
                await new Promise((resolve) => requestAnimationFrame(resolve));
            });

            const button = sectionButton()!;
            expect(button).toHaveTextContent('Quem tira o job');
            expect(button).toHaveTextContent('2 de 3');
            expect(button).toHaveAttribute('aria-expanded', 'false');
        });

        it('abre a lista das seções com a atual marcada e fecha ao escolher ou com Esc', () => {
            headingsAt({ fila: -600, worker: 200, falhas: 1000 });
            render(<ReadingHeader />);
            const button = sectionButton()!;

            fireEvent.click(button);
            expect(button).toHaveAttribute('aria-expanded', 'true');
            const panel = document.getElementById(
                button.getAttribute('aria-controls')!,
            )!;
            expect(
                panel.querySelector('[aria-current="location"]'),
            ).toHaveTextContent('Quem tira o job');

            fireEvent.click(
                screen.getByRole('link', { name: 'Quando tudo falha' }),
            );
            expect(button).toHaveAttribute('aria-expanded', 'false');

            fireEvent.click(button);
            fireEvent.keyDown(document, { key: 'Escape' });
            expect(button).toHaveAttribute('aria-expanded', 'false');
            expect(button).toHaveFocus();
        });
    });
});
