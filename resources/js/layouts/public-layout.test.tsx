import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({ appearance: 'light', updateAppearance: vi.fn() }),
}));
import { testPage } from '@/test/inertia';
import PublicLayout from '@/layouts/public-layout';

function renderOn(component: string) {
    Object.assign(testPage, { component, url: '/' });
    Object.assign(testPage.props, {
        locale: 'pt_BR',
        auth: { user: null },
        name: 'he4rt ink',
        unreadNotifications: 0,
    });

    render(
        <PublicLayout>
            <p>conteúdo</p>
        </PublicLayout>,
    );
}

const track = () =>
    screen.queryByRole('list', { name: 'Como um artigo vai ao ar' });

describe('layout das páginas públicas', () => {
    it('a listagem de artigos não repete a linha da publicação no rodapé (D136)', () => {
        renderOn('articles/index');

        expect(screen.getByText('conteúdo')).toBeInTheDocument();
        expect(track()).toBeNull();
    });

    it('a busca também fica sem a linha (D138)', () => {
        renderOn('search/index');

        expect(track()).toBeNull();
    });

    it('nas outras páginas públicas, o rodapé mantém a linha', () => {
        renderOn('profile/show');

        expect(track()).toBeInTheDocument();
    });
});
