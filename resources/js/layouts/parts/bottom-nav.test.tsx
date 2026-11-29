import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import BottomNav, { hasBottomNav } from '@/layouts/parts/bottom-nav';

function renderOn(component: string, user: object | null = null) {
    Object.assign(testPage, { component, url: '/' });
    Object.assign(testPage.props, { locale: 'pt_BR', auth: { user } });

    render(<BottomNav />);

    return screen.getByRole('navigation', { name: 'Principal' });
}

const labels = (nav: HTMLElement) =>
    within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent);

describe('barra de navegação do celular', () => {
    it('visitante vê Início, Buscar, Escrever e Entrar', () => {
        const nav = renderOn('articles/index');

        expect(labels(nav)).toEqual(['Início', 'Buscar', 'Escrever', 'Entrar']);
        expect(
            within(nav).getByRole('link', { name: 'Início' }),
        ).toHaveAttribute('aria-current', 'page');
        // Escrever sem conta leva ao cadastro, como no cabeçalho
        expect(
            within(nav).getByRole('link', { name: 'Escrever' }),
        ).toHaveAttribute('href', '/register');
        expect(nav).toHaveClass('md:hidden');
    });

    it('com conta, os destinos que não cabem vão para "Mais"', () => {
        const nav = renderOn('articles/index', {
            id: 1,
            email_verified_at: '2026-11-01',
            is_admin: false,
        });

        expect(labels(nav)).toEqual(['Início', 'Buscar', 'Escrever', 'Avisos']);
        const more = within(nav).getByRole('button', { name: 'Mais' });
        expect(more).toHaveAttribute('aria-haspopup', 'dialog');

        fireEvent.click(more);
        const sheet = screen.getByRole('dialog', { name: 'Mais opções' });
        expect(
            within(sheet)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(['Meus artigos', 'Favoritos', 'Configurações']);
    });

    it('a administradora também acha o painel no "Mais"', () => {
        const nav = renderOn('articles/index', {
            id: 1,
            email_verified_at: '2026-11-01',
            is_admin: true,
        });

        fireEvent.click(within(nav).getByRole('button', { name: 'Mais' }));
        expect(
            within(screen.getByRole('dialog')).getByRole('link', {
                name: 'Painel da administração',
            }),
        ).toBeInTheDocument();
    });

    it('numa página que está no "Mais", ele fica marcado', () => {
        const nav = renderOn('my-articles/index', {
            id: 1,
            email_verified_at: '2026-11-01',
            is_admin: false,
        });

        expect(within(nav).getByRole('button', { name: 'Mais' })).toHaveClass(
            'text-text-on-selected',
        );
        fireEvent.click(within(nav).getByRole('button', { name: 'Mais' }));
        expect(
            screen.getByRole('link', { name: 'Meus artigos' }),
        ).toHaveAttribute('aria-current', 'page');
    });

    it('fica fora da busca, das políticas e das páginas de erro', () => {
        expect(hasBottomNav('articles/index')).toBe(true);
        expect(hasBottomNav('settings/profile')).toBe(true);
        expect(hasBottomNav('search/index')).toBe(false);
        expect(hasBottomNav('policies/show')).toBe(false);
        expect(hasBottomNav('errors/not-found')).toBe(false);
    });
});
