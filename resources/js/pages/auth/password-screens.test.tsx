import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testForm, testPage } from '@/test/inertia';
import ConfirmPassword from '@/pages/auth/confirm-password';
import EmailConfirmed from '@/pages/auth/email-confirmed';
import ResetPassword from '@/pages/auth/reset-password';

describe('senha e confirmação de e-mail', () => {
    beforeEach(() => {
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: { name: 'Lia Martins', email: 'lia@exemplo.dev' } },
        });
        testForm.errors = {};
    });

    it('confirmar a senha: um campo de senha atual e o link de recuperar', () => {
        render(<ConfirmPassword />);

        expect(
            screen.getByRole('heading', { name: 'Confirme sua senha' }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('Senha')).toHaveAttribute(
            'autocomplete',
            'current-password',
        );
        expect(
            screen.getByRole('button', { name: 'Confirmar' }),
        ).toHaveAttribute('type', 'submit');
        expect(
            screen.getByRole('link', { name: 'Esqueci a senha' }),
        ).toBeInTheDocument();
    });

    it('confirmar a senha: mostra o erro do servidor no campo', () => {
        testForm.errors = { password: 'A senha não confere.' };
        render(<ConfirmPassword />);

        expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription(
            /A senha não confere/,
        );
    });

    it('e-mail confirmado: chama pelo primeiro nome e leva ao início', () => {
        render(<EmailConfirmed />);

        expect(
            screen.getByRole('heading', { name: 'E-mail confirmado' }),
        ).toBeInTheDocument();
        expect(screen.getByText(/Tudo certo, Lia\./)).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Ir para a página inicial' }),
        ).toHaveAttribute('href', '/');
    });

    it('nova senha: e-mail só leitura, senha nova com a dica e a confirmação', () => {
        render(
            <ResetPassword
                token="abc"
                email="lia@exemplo.dev"
                passwordRules="minlength: 8;"
            />,
        );

        expect(
            screen.getByRole('heading', { name: 'Criar nova senha' }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('E-mail')).toHaveValue('lia@exemplo.dev');
        expect(screen.getByLabelText('E-mail')).toHaveAttribute('readonly');
        expect(screen.getByLabelText('Nova senha')).toHaveAttribute(
            'autocomplete',
            'new-password',
        );
        expect(screen.getByLabelText('Nova senha')).toHaveAttribute(
            'passwordrules',
            'minlength: 8;',
        );
        expect(
            screen.getByLabelText('Confirmar nova senha'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Salvar nova senha' }),
        ).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('nova senha: link vencido mostra o aviso com o caminho para pedir outro', () => {
        testForm.errors = { email: 'Este link expirou.' };
        render(
            <ResetPassword
                token="abc"
                email="lia@exemplo.dev"
                passwordRules=""
            />,
        );

        expect(screen.getByText(/Este link expirou\./)).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Enviar link' }),
        ).toBeInTheDocument();
    });
});
