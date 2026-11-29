import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import DeletionPending from '@/pages/account/deletion-pending';
import DeletionRequested from '@/pages/account/deletion-requested';

describe('exclusão de conta', () => {
    beforeEach(() => {
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: null },
        });
    });

    it('o pedido recebido diz a data, o e-mail e como cancelar até a véspera', () => {
        render(
            <DeletionRequested
                dueAt="2026-12-08T15:00:00Z"
                email="lia@exemplo.dev"
            />,
        );

        expect(
            screen.getByRole('heading', {
                name: 'Pedido de exclusão recebido',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Sua conta será excluída em 08 de dez. Enviamos a confirmação para lia@exemplo.dev.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/até 07 de dez e confirme/),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Ir para a página inicial' }),
        ).toHaveAttribute('href', '/');
    });

    it('quem entra na carência escolhe entre cancelar e manter, com o mesmo tamanho', () => {
        render(<DeletionPending dueAt="2026-12-08T15:00:00Z" daysLeft={14} />);

        expect(
            screen.getByText(
                /Faltam 14 dias: a exclusão acontece em 08 de dez/,
            ),
        ).toBeInTheDocument();
        const cancel = screen.getByRole('button', {
            name: 'Cancelar a exclusão e entrar',
        });
        const keep = screen.getByRole('button', {
            name: 'Manter a exclusão e sair',
        });
        expect(cancel).toHaveClass('w-full', 'h-13');
        expect(keep).toHaveClass('w-full', 'h-13');
        expect(cancel.closest('form')).toHaveAttribute(
            'action',
            '/conta/exclusao/cancelar',
        );
    });

    it('com um dia, usa o singular', () => {
        render(<DeletionPending dueAt="2026-12-08T15:00:00Z" daysLeft={1} />);

        expect(
            screen.getByText(/Falta 1 dia|Faltam 1 dia/),
        ).toBeInTheDocument();
    });
});
