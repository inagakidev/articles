import {
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import SiteHeader from '@/layouts/parts/site-header';

vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({ appearance: 'system', updateAppearance: vi.fn() }),
}));

function renderIn(
    locale: 'pt_BR' | 'en',
    user: object | null = null,
    url = '/',
) {
    testPage.url = url;
    Object.assign(testPage.props, {
        locale,
        name: 'he4rt ink',
        auth: { user },
    });

    return render(<SiteHeader />);
}

describe('cabeçalho do site', () => {
    it('mostra as ações de conta no idioma da página', () => {
        renderIn('pt_BR');
        expect(
            screen.getByRole('link', { name: 'Entrar' }),
        ).toBeInTheDocument();
        // Visitante que quer escrever vai para o cadastro (prancha "Home")
        expect(screen.getByRole('link', { name: 'Escrever' })).toHaveAttribute(
            'href',
            '/register',
        );
    });

    it('leva aos artigos, marcando a página atual, e tem a busca', () => {
        renderIn('pt_BR', null, '/artigos');
        const nav = screen.getAllByRole('navigation', { name: 'Principal' })[0];

        expect(
            within(nav).getByRole('link', { name: 'Artigos' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(nav).queryByRole('link', { name: 'Categorias' }),
        ).toBeNull();
        expect(
            screen.getByRole('search', { name: 'Buscar no site' }),
        ).toBeInTheDocument();
    });

    it('troca os textos quando o idioma é inglês', () => {
        renderIn('en');
        expect(
            screen.getByRole('link', { name: 'Log in' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Write' })).toBeInTheDocument();
        expect(
            screen.getByRole('button', {
                name: /Language: English\. Switch to Português/,
            }),
        ).toHaveTextContent('EN');
    });

    it('para quem entrou, mostra o menu da conta, com Meus artigos dentro', () => {
        renderIn('pt_BR', {
            id: 1,
            name: 'Lia Martins',
            email: 'lia@exemplo.dev',
        });
        // "Meus artigos" fica no menu do avatar, não na barra (D85)
        expect(screen.queryByRole('link', { name: 'Meus artigos' })).toBeNull();
        expect(
            screen.getByRole('button', { name: 'Menu da conta: Lia Martins' }),
        ).toHaveTextContent('LM');
        expect(screen.queryByRole('link', { name: 'Entrar' })).toBeNull();
    });

    it('com a barra de baixo, o celular deixa Escrever para ela', () => {
        testPage.url = '/artigos';
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            name: 'he4rt ink',
            auth: {
                user: { id: 1, name: 'Lia Martins', email: 'lia@exemplo.com' },
            },
            notifications: { unread: 0, latest: [] },
        });

        render(<SiteHeader withBottomNav />);

        expect(screen.getByRole('link', { name: 'Escrever' })).toHaveClass(
            'max-md:hidden',
        );
        // Quem entrou fica só com o sino e o avatar no celular
        expect(screen.getByRole('button', { name: 'Menu' })).toHaveClass(
            'hidden',
        );
    });

    it('marca a página atual com a estrelinha, na barra flutuante e presa ao topo', () => {
        const { container } = renderIn('pt_BR', null, '/artigos');
        const nav = screen.getAllByRole('navigation', { name: 'Principal' })[0];

        expect(
            within(nav)
                .getByRole('link', { name: 'Artigos' })
                .querySelector('svg'),
        ).not.toBeNull();
        expect(container.querySelector('header')).toHaveAttribute(
            'data-sticky-top',
        );
    });

    it('no celular, o menu desce com Artigos, tema, idioma e Entrar, e fecha com Esc', async () => {
        renderIn('pt_BR', null, '/artigos');
        const button = screen.getByRole('button', { name: 'Menu' });

        fireEvent.click(button);

        expect(button).toHaveAttribute('aria-expanded', 'true');
        const menu = document.getElementById(
            button.getAttribute('aria-controls')!,
        )!;
        expect(
            within(menu).getByRole('link', { name: 'Artigos' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(menu).getByRole('link', { name: 'Entrar' }),
        ).toHaveAttribute('href', '/login');
        expect(
            within(menu).getByRole('button', { name: /Tema/ }),
        ).toHaveTextContent('Tema');
        expect(
            within(menu).getByRole('button', { name: /Idioma/ }),
        ).toHaveTextContent('PT');

        fireEvent.keyDown(document, { key: 'Escape' });

        expect(document.getElementById(menu.id)).toBeNull();
        await waitFor(() => expect(button).toHaveFocus());
    });
});
