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

        fireEvent.change(screen.getByLabelText('Bio'), {
            target: { value: 'Front-end e a11y.' },
        });

        expect(screen.getByLabelText('Bio')).toHaveAccessibleDescription(
            'Aparece no seu perfil público. 17 de 300 caracteres.',
        );
        expect(
            screen.getByRole('link', { name: 'Ver meu perfil' }),
        ).toHaveAttribute('href', '/@lia-martins');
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

        // A troca de e-mail pede a senha atual (D121)
        expect(screen.getAllByLabelText('Senha atual')).toHaveLength(1);
        expect(screen.getByLabelText('Senha atual')).toHaveAttribute(
            'name',
            'current_password',
        );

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
