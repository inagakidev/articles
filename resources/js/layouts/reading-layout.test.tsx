import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';

vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({ appearance: 'light', updateAppearance: vi.fn() }),
}));
import { testPage } from '@/test/inertia';
import ReadingLayout from '@/layouts/reading-layout';

describe('layout da leitura', () => {
    it('o rodapé não repete a linha da publicação (D137)', () => {
        Object.assign(testPage, { component: 'articles/show', url: '/' });
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: null },
            name: 'he4rt ink',
            unreadNotifications: 0,
        });

        render(
            <ReadingLayout>
                <p>texto</p>
            </ReadingLayout>,
        );

        expect(screen.getByText('texto')).toBeInTheDocument();
        expect(
            screen.queryByRole('list', { name: 'Como um artigo vai ao ar' }),
        ).toBeNull();
    });
});
