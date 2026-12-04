import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';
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
});
