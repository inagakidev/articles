import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import AuthLayout from '@/layouts/auth-layout';

vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({ appearance: 'light', updateAppearance: vi.fn() }),
}));

function renderPanel(locale: 'pt_BR' | 'en' = 'pt_BR') {
    Object.assign(testPage.props, { locale, name: 'he4rt ink' });

    return render(
        <AuthLayout
            variant="panel"
            art="apresentando"
            title="account.login.title"
            description="account.login.description"
            collage={{
                eyebrow: 'account.login.collage.eyebrow',
                strips: [
                    'account.login.collage.strip1',
                    'account.login.collage.strip2',
                    'account.login.collage.strip3',
                ],
                support: 'account.login.support',
            }}
        >
            <p>formulário</p>
        </AuthLayout>,
    );
}

describe('layout de entrar e cadastro (D130)', () => {
    it('leva de volta ao início pelo logo e pelo atalho visível', () => {
        renderPanel();

        expect(
            screen.getByRole('link', { name: /Voltar ao início/ }),
        ).toHaveAttribute('href', '/');
        expect(
            screen.getAllByRole('link', { name: 'he4rt ink' })[0],
        ).toHaveAttribute('href', '/');
    });

    it('deixa trocar o tema e pausar as animações', () => {
        renderPanel();

        const prefs = screen.getByRole('group', {
            name: 'Preferências da tela',
        });
        expect(within(prefs).getAllByRole('button')).toHaveLength(2);
        expect(
            within(prefs).getByRole('button', { name: 'Pausar animações' }),
        ).toBeInTheDocument();
    });

    it('a colagem é decoração: o leitor de tela ouve só o título e o cartão', () => {
        const { container } = renderPanel();

        expect(
            screen.getByRole('heading', { level: 1, name: 'Entrar' }),
        ).toBeInTheDocument();
        expect(screen.getByText('formulário')).toBeInTheDocument();

        const strips = container.querySelectorAll('.sticker-strip');
        expect([...strips].map((strip) => strip.textContent)).toEqual([
            'escreve,',
            'comenta',
            'e curte.',
        ]);
        expect(strips[0].closest('[aria-hidden=true]')).not.toBeNull();
    });

    it('o cartão curto também ganha o papel e a fita, sem colagem', () => {
        Object.assign(testPage.props, { locale: 'en', name: 'he4rt ink' });
        const { container } = render(
            <AuthLayout>
                <h1>Forgot password</h1>
            </AuthLayout>,
        );

        expect(container.querySelector('.grid-paper')).not.toBeNull();
        expect(container.querySelector('.tape')).not.toBeNull();
        expect(container.querySelector('.sticker-strip')).toBeNull();
        expect(
            screen.getByRole('link', { name: /Back to home/ }),
        ).toBeInTheDocument();
    });
});
