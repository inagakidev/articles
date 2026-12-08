import { fireEvent, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { testForm, testPage } from '@/test/inertia';
import Appearance from '@/pages/settings/appearance';
import Profile from '@/pages/settings/profile';
import Security from '@/pages/settings/security';
import type { PastelTone } from '@/types';

vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({ appearance: 'dark', updateAppearance: vi.fn() }),
}));

const COLORS = [
    'lavender',
    'lilac',
    'mint',
    'yellow',
    'pink',
    'blue',
    'peach',
] as const satisfies PastelTone[];

describe('configurações', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
        testForm.errors = {};
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('perfil público: foto, nome, username com aviso e bio com contador', () => {
        render(
            <Profile
                profile={{
                    name: 'Lia Martins',
                    username: 'lia-martins',
                    bio: 'Front-end.',
                    avatar: null,
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        expect(
            screen.getByRole('button', { name: 'Adicionar foto' }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('Nome')).toHaveValue('Lia Martins');
        expect(screen.getByLabelText('Username')).toHaveAccessibleDescription(
            /o endereço antigo do perfil deixa de funcionar/,
        );
        expect(
            screen.getByRole('link', { name: 'Ver meu perfil' }),
        ).toHaveAttribute('href', '/@lia-martins');

        fireEvent.change(screen.getByLabelText('Bio'), {
            target: { value: 'Front-end e a11y.' },
        });

        expect(screen.getByLabelText('Bio')).toHaveAccessibleDescription(
            'Aparece no seu perfil público. 17 de 300 caracteres.',
        );
    });

    it('cor do perfil: automática por padrão, e os sete pastéis pelo nome', () => {
        render(
            <Profile
                profile={{
                    name: 'Lia',
                    username: 'lia',
                    bio: null,
                    avatar: null,
                    color: null,
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );
        const group = screen.getByRole('group', { name: 'Sua cor' });

        expect(group).toHaveAccessibleDescription(/Seu nome continua sempre/);
        expect(within(group).getAllByRole('radio')).toHaveLength(8);
        expect(
            within(group).getByRole('radio', {
                name: 'Automática, a partir do seu nome',
            }),
        ).toBeChecked();

        fireEvent.click(within(group).getByRole('radio', { name: 'Menta' }));

        expect(
            within(group).getByRole('radio', { name: 'Menta' }),
        ).toBeChecked();
        expect(
            within(group).getByRole('radio', { name: 'Menta' }),
        ).toHaveAttribute('name', 'avatar_color');
    });

    it('cor do perfil: marca a cor já escolhida e mostra o erro do servidor', () => {
        testForm.errors = { avatar_color: 'Escolha uma das cores da lista.' };
        render(
            <Profile
                profile={{
                    name: 'Lia',
                    username: 'lia',
                    bio: null,
                    avatar: null,
                    color: 'peach',
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );
        const group = screen.getByRole('group', { name: 'Sua cor' });

        expect(
            within(group).getByRole('radio', { name: 'Pêssego' }),
        ).toBeChecked();
        expect(group).toHaveAccessibleDescription(
            /Escolha uma das cores da lista/,
        );
    });

    it('capa: sem capa, a padrão na cor e "Adicionar capa"; com capa, trocar e remover', () => {
        const { container, rerender } = render(
            <Profile
                profile={{
                    name: 'Lia',
                    username: 'lia',
                    bio: null,
                    avatar: null,
                    color: 'pink',
                    cover: null,
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        expect(container.querySelector('[data-cover]')).toHaveAttribute(
            'data-tone',
            'pink',
        );
        expect(
            screen.getByRole('button', { name: 'Adicionar capa' }),
        ).toHaveAccessibleDescription(/proporção 3:1/);
        expect(
            screen.queryByRole('button', { name: 'Remover capa' }),
        ).not.toBeInTheDocument();

        rerender(
            <Profile
                profile={{
                    name: 'Lia',
                    username: 'lia',
                    bio: null,
                    avatar: null,
                    color: 'pink',
                    cover: '/media/covers/x.webp',
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        expect(container.querySelector('[data-cover]')).toHaveAttribute(
            'src',
            '/media/covers/x.webp',
        );
        expect(
            screen.getByRole('button', { name: 'Trocar capa' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Remover capa' }),
        ).toBeInTheDocument();
    });

    it('a prévia acompanha nome, bio e cor antes de salvar', () => {
        const { container } = render(
            <Profile
                profile={{
                    name: 'Lia',
                    username: 'lia',
                    bio: null,
                    avatar: null,
                    color: null,
                    cover: null,
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );
        const preview = screen.getByRole('complementary', {
            name: 'Prévia · como os outros veem',
        });

        expect(preview).toHaveTextContent('Sua bio aparece aqui.');

        fireEvent.change(screen.getByLabelText('Nome'), {
            target: { value: 'Lia Martins' },
        });
        fireEvent.change(screen.getByLabelText('Bio'), {
            target: { value: 'Front-end e a11y.' },
        });
        fireEvent.click(screen.getByRole('radio', { name: 'Menta' }));

        expect(preview).toHaveTextContent('Lia Martins');
        expect(preview).toHaveTextContent('Front-end e a11y.');
        expect(preview).toHaveTextContent('Nos comentários');
        expect(
            preview.querySelectorAll('[data-tone="mint"]').length,
        ).toBeGreaterThan(0);
        // A capa do formulário também muda de cor
        expect(container.querySelector('[data-cover]')).toHaveAttribute(
            'data-tone',
            'mint',
        );
        // E a foto do formulário, na mesma cor da prévia (D128)
        expect(
            screen
                .getByRole('button', { name: 'Adicionar foto' })
                .closest('section')
                ?.querySelector('[data-tone]'),
        ).toHaveAttribute('data-tone', 'mint');
    });

    it('com mudança não salva, o "Salvar" fica preso embaixo e sair pergunta antes (D128)', () => {
        const confirm = vi.fn(() => false);
        vi.stubGlobal('confirm', confirm);
        render(
            <Profile
                profile={{
                    name: 'Lia',
                    username: 'lia',
                    bio: null,
                    avatar: null,
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );
        const save = screen.getByRole('button', { name: 'Salvar alterações' });
        const leave = (url: string, method = 'get') => {
            const event = new CustomEvent('inertia:before', {
                cancelable: true,
                detail: {
                    visit: { method, url: new URL(url), prefetch: false },
                },
            });
            document.dispatchEvent(event);

            return event.defaultPrevented;
        };

        // Sem mudança, nada preso e nada a perguntar
        expect(save.parentElement).not.toHaveClass('sticky');
        expect(leave('http://localhost/artigos')).toBe(false);
        expect(confirm).not.toHaveBeenCalled();

        fireEvent.change(screen.getByLabelText('Nome'), {
            target: { value: 'Lia Martins' },
        });

        expect(save.parentElement).toHaveClass('sticky');
        expect(screen.getByText('Alterações não salvas')).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Ver meu perfil' }),
        ).toBeNull();
        // Ir para outra página pergunta; salvar (PATCH) não
        expect(leave('http://localhost/artigos')).toBe(true);
        expect(confirm).toHaveBeenCalledWith(
            'Você tem alterações não salvas no perfil. Sair mesmo assim?',
        );
        confirm.mockClear();
        expect(leave('http://localhost/settings/profile', 'patch')).toBe(false);
        expect(confirm).not.toHaveBeenCalled();

        const unload = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(unload);
        expect(unload.defaultPrevented).toBe(true);
    });

    it('com foto, oferece trocar e remover', () => {
        render(
            <Profile
                profile={{
                    name: 'Lia',
                    username: 'lia',
                    bio: null,
                    avatar: '/media/avatars/x.webp',
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        expect(
            screen.getByRole('button', { name: 'Trocar foto' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Remover' }),
        ).toBeInTheDocument();
    });

    it('segurança: mostra a troca pendente e abre o formulário de senha', () => {
        render(
            <Security
                email="lia@exemplo.dev"
                pendingEmail={{
                    address: 'nova@exemplo.dev',
                    expiresAt: '2026-11-22T14:32:00Z',
                }}
                passwordChangedAt="2026-03-02T10:00:00Z"
                passwordRules=""
                canManageTwoFactor={false}
                deletion={deletion}
            />,
        );

        expect(screen.getByRole('status')).toHaveTextContent(
            'Troca de e-mail pendente',
        );
        expect(screen.getByRole('status')).toHaveTextContent(
            'nova@exemplo.dev',
        );
        expect(
            screen.getByRole('link', { name: 'Cancelar troca' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/Alterada pela última vez em 2 de mar\. de 2026/),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('heading', {
                name: 'Verificação em duas etapas',
            }),
        ).toBeNull();

        // A troca de e-mail pede a senha atual (D121), só com um e-mail
        // novo no campo (D128)
        const send = screen.getByRole('button', {
            name: 'Enviar link de confirmação',
        });
        expect(screen.queryByLabelText('Senha atual')).toBeNull();
        expect(send).toBeDisabled();

        fireEvent.change(screen.getByLabelText('Endereço de e-mail'), {
            target: { value: 'lia.nova@exemplo.dev' },
        });

        expect(send).toBeEnabled();
        expect(screen.getByLabelText('Senha atual')).toHaveAttribute(
            'name',
            'current_password',
        );
        expect(
            screen.getByRole('link', { name: 'Cancelar troca' }),
        ).toHaveClass('relative', 'touch-target');

        fireEvent.click(screen.getByRole('button', { name: 'Alterar senha' }));

        expect(screen.getAllByLabelText('Senha atual')).toHaveLength(2);
        expect(screen.getByLabelText('Nova senha')).toBeInTheDocument();
    });

    it('aparência: tema e idioma como grupos de opções', () => {
        render(<Appearance />);

        expect(screen.getByRole('radio', { name: 'Escuro' })).toBeChecked();
        expect(
            screen.getByRole('radiogroup', { name: 'Idioma da interface' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('radio', { name: 'Português' })).toBeChecked();
        // No celular, as opções ocupam a largura em colunas iguais (D128)
        expect(screen.getByRole('radiogroup', { name: 'Tema' })).toHaveClass(
            'max-sm:grid',
            'max-sm:auto-cols-fr',
        );
    });

    it('segurança: o pedido de exclusão diz a data, o que acontece e pede senha e confirmação', () => {
        render(
            <Security
                email="lia@exemplo.dev"
                pendingEmail={null}
                passwordChangedAt={null}
                passwordRules=""
                canManageTwoFactor={false}
                deletion={{ ...deletion, published: 3, inReview: 1 }}
            />,
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Solicitar exclusão da conta' }),
        );
        const dialog = screen.getByRole('dialog', {
            name: 'Excluir sua conta?',
        });

        expect(dialog).toHaveTextContent('excluída em 08 de dez');
        expect(dialog).toHaveTextContent(
            'Seus 3 artigos seguem no ar com seu nome',
        );
        expect(dialog).toHaveTextContent(
            '1 versão em revisão volta a rascunho.',
        );
        expect(
            within(dialog).getByRole('link', {
                name: 'Mande para a lixeira em Meus artigos',
            }),
        ).toHaveAttribute('href', '/my-articles');
        expect(
            within(dialog).getByLabelText('Confirme sua senha'),
        ).toBeRequired();
        expect(
            within(dialog).getByRole('checkbox', {
                name: 'Entendi que, depois de 08 de dez, a conta não pode ser restaurada.',
            }),
        ).toBeRequired();
    });

    it('segurança: a administradora não vê o botão de excluir', () => {
        render(
            <Security
                email="admin@exemplo.dev"
                pendingEmail={null}
                passwordChangedAt={null}
                passwordRules=""
                canManageTwoFactor={false}
                deletion={{ ...deletion, allowed: false }}
            />,
        );

        expect(
            screen.queryByRole('button', {
                name: 'Solicitar exclusão da conta',
            }),
        ).toBeNull();
        expect(
            screen.getByText(/A conta da administradora não pode ser excluída/),
        ).toBeInTheDocument();
    });
});

const deletion = {
    allowed: true,
    dueAt: '2026-12-08T15:00:00Z',
    published: 0,
    inReview: 0,
};
