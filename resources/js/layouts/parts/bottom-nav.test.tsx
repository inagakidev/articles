import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({ appearance: 'light', updateAppearance: vi.fn() }),
}));
import { testPage } from '@/test/inertia';
import BottomNav, { hasBottomNav } from '@/layouts/parts/bottom-nav';

function renderOn(component: string, user: object | null = null) {
    Object.assign(testPage, { component, url: '/' });
    Object.assign(testPage.props, { locale: 'pt_BR', auth: { user } });

    render(<BottomNav />);

    return screen.getByRole('navigation', { name: 'Principal' });
}

const USER = {
    id: 1,
    name: 'Lia Martins',
    username: 'lia',
    avatar: null,
    avatar_color: null,
    email_verified_at: '2026-11-01',
    is_admin: false,
};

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

    it('Escrever fica no centro, num botão elevado (D132)', () => {
        const nav = renderOn('articles/index');
        const write = within(nav).getByRole('link', { name: 'Escrever' });

        expect(write.querySelector('.ring-bg')).not.toBeNull();
    });

    it('com conta: Início, Buscar, Escrever, Avisos e "Você" (D132)', () => {
        const nav = renderOn('articles/index', USER);

        expect(labels(nav)).toEqual(['Início', 'Buscar', 'Escrever', 'Avisos']);
        const you = within(nav).getByRole('button', { name: 'Você' });
        expect(you).toHaveAttribute('aria-haspopup', 'dialog');
        expect(you).toHaveAttribute('aria-expanded', 'false');

        fireEvent.click(you);
        const sheet = screen.getByRole('dialog', { name: 'Lia Martins' });
        expect(sheet).toHaveAccessibleDescription('@lia');
        expect(
            within(within(sheet).getByRole('list'))
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(['Meus artigos', 'Favoritos', 'Configurações']);
        expect(
            within(sheet).getByText('Sair').closest('[href]'),
        ).toHaveAttribute('href', '/logout');
        expect(
            within(sheet).getByRole('button', { name: /tema/i }),
        ).toBeInTheDocument();
    });

    it('a administradora também acha o painel em "Você"', () => {
        const nav = renderOn('articles/index', { ...USER, is_admin: true });

        fireEvent.click(within(nav).getByRole('button', { name: 'Você' }));
        expect(
            within(screen.getByRole('dialog')).getByRole('link', {
                name: 'Painel da administração',
            }),
        ).toBeInTheDocument();
    });

    it('numa página da conta, "Você" fica marcado', () => {
        const nav = renderOn('my-articles/index', USER);

        expect(within(nav).getByRole('button', { name: 'Você' })).toHaveClass(
            'text-text-on-selected',
        );
        fireEvent.click(within(nav).getByRole('button', { name: 'Você' }));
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
