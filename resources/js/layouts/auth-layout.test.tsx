import { render, screen, within } from '@testing-library/react';
import type { SignupStep } from '@/layouts/parts/signup-steps';
import { describe, expect, it, vi } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import AuthLayout, { AuthAside } from '@/layouts/auth-layout';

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

    it('mostra um só mascote, e ele troca de pose junto com a página (D133)', () => {
        const { container, rerender } = renderPanel();
        const mascots = () =>
            [...container.querySelectorAll('img[data-mascot]')].map(
                (image) => (image as HTMLElement).dataset.mascot,
            );

        expect(mascots()).toEqual(['apresentando']);

        // Entrar → criar conta: o layout continua montado e só as props mudam.
        rerender(
            <AuthLayout
                variant="panel"
                art="escrevendo"
                title="account.register.title"
                collage={{
                    eyebrow: 'account.register.headline',
                    strips: [
                        'account.register.collage.strip1',
                        'account.register.collage.strip2',
                        'account.register.collage.strip3',
                    ],
                }}
            >
                <p>formulário</p>
            </AuthLayout>,
        );

        expect(mascots()).toEqual(['escrevendo']);
    });

    it('sem colagem, a página preenche a coluna ao lado do cartão (D134)', () => {
        Object.assign(testPage.props, { locale: 'pt_BR', name: 'he4rt ink' });
        const { container } = render(
            <AuthLayout variant="panel" art="comemorando" step={3}>
                <h1>Deixe o perfil com a sua cara</h1>
                <AuthAside>
                    <p>prévia ao lado</p>
                </AuthAside>
            </AuthLayout>,
        );

        const aside = screen.getByText('prévia ao lado').closest('section');
        expect(aside).toHaveAttribute('aria-hidden', 'true');
        expect(aside).toContainElement(
            container.querySelector('img[data-mascot="comemorando"]'),
        );
        expect(
            container.querySelector('.tape')?.parentElement,
        ).not.toContainElement(screen.getByText('prévia ao lado'));
        expect(container.querySelectorAll('.sticker-strip')).toHaveLength(0);
    });

    it('com colagem, o que a página põe em AuthAside não aparece', () => {
        renderPanel();

        render(
            <AuthAside>
                <p>fora do layout</p>
            </AuthAside>,
        );

        expect(screen.queryByText('fora do layout')).not.toBeInTheDocument();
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

    describe('cadastro em três passos (D131)', () => {
        function panel(
            step: SignupStep,
            title: 'account.register.title' | 'account.verify.title',
        ) {
            return (
                <AuthLayout
                    variant="panel"
                    step={step}
                    title={title}
                    collage={{
                        eyebrow: 'account.register.headline',
                        strips: [
                            'account.register.collage.strip1',
                            'account.register.collage.strip2',
                            'account.register.collage.strip3',
                        ],
                    }}
                >
                    <p>conteúdo</p>
                </AuthLayout>
            );
        }

        it('mostra o passo atual e diz ao leitor de tela o que já foi feito', () => {
            Object.assign(testPage.props, {
                locale: 'pt_BR',
                name: 'he4rt ink',
            });
            render(panel(2, 'account.verify.title'));

            const nav = screen.getByRole('navigation', {
                name: 'Etapas do cadastro',
            });
            const items = within(nav).getAllByRole('listitem');
            expect(items.map((item) => item.textContent)).toEqual([
                'Sua conta (concluído)',
                'Confirmar e-mail (etapa atual)',
                'Seu perfil (opcional)',
            ]);
            expect(items[1]).toHaveAttribute('aria-current', 'step');
            expect(nav).toHaveTextContent('Passo 2 de 3 · Confirmar e-mail');
            expect(
                screen.getByRole('heading', { level: 1 }),
            ).toHaveAccessibleDescription('Passo 2 de 3 · Confirmar e-mail');
        });

        it('na troca de passo, o foco vai para o título novo', () => {
            Object.assign(testPage.props, {
                locale: 'pt_BR',
                name: 'he4rt ink',
            });
            const { rerender } = render(panel(1, 'account.register.title'));

            expect(document.activeElement).toBe(document.body);

            rerender(panel(2, 'account.verify.title'));

            const heading = screen.getByRole('heading', {
                level: 1,
                name: 'Confira seu e-mail',
            });
            expect(heading).toHaveFocus();
            expect(
                screen.getByRole('navigation', { name: 'Etapas do cadastro' }),
            ).toHaveTextContent('Passo 2 de 3');
        });
    });
});
