import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { testForm, testPage } from '@/test/inertia';
import DataRequest from '@/pages/policies/data-request';
import DataRequestStatus from '@/pages/policies/data-request-status';

describe('pedido de dados', () => {
    beforeEach(() => {
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: null },
        });
    });

    afterEach(() => {
        testForm.errors = {};
    });

    it('oferece os seis pedidos e os atalhos do que se resolve na hora', () => {
        render(<DataRequest />);

        const form = document.querySelector('form')!;
        expect(within(form).getAllByRole('radio')).toHaveLength(6);
        expect(
            within(form).getByRole('radio', {
                name: /Saber quais dados vocês têm sobre mim/,
            }),
        ).toBeInTheDocument();
        expect(
            within(form).getByRole('checkbox', {
                name: 'Sou a pessoa dona desses dados, ou a represento legalmente.',
            }),
        ).toBeInTheDocument();

        const shortcuts = screen.getByRole('complementary', {
            name: 'Resolve na hora, sem pedido',
        });
        expect(
            within(shortcuts).getByRole('link', {
                name: 'Excluir minha conta',
            }),
        ).toHaveAttribute('href', '/settings/security#delete-account-title');
    });

    it('com erros, resume quantos campos revisar e leva a cada um', () => {
        testForm.errors = {
            type: 'Escolha o que você quer pedir',
            email: 'Digite o e-mail completo, como nome@exemplo.com',
            holder: 'Confirme para podermos atender o pedido',
        };
        render(<DataRequest />);

        expect(
            screen.getByText('Revise 3 campos antes de enviar'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Confirmação de titular' }),
        ).toHaveAttribute('href', '#pedido-titular');
        expect(screen.getByRole('checkbox')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
    });

    it('depois do envio, mostra o protocolo e a etapa atual', () => {
        render(
            <DataRequestStatus
                protocol="LGPD-2026-0142"
                email="lia@exemplo.dev"
                stage="confirm"
                receivedAt="2026-11-29T17:32:00Z"
                confirmedAt={null}
                dueAt={null}
            />,
        );

        expect(
            screen.getByRole('heading', { name: 'Pedido recebido' }),
        ).toBeInTheDocument();
        expect(screen.getByText('LGPD-2026-0142')).toBeInTheDocument();
        const steps = screen.getByRole('list', { name: 'Etapas do pedido' });
        expect(within(steps).getAllByRole('listitem')[1]).toHaveAttribute(
            'aria-current',
            'step',
        );
        expect(steps).toHaveTextContent('Confirme que é vocêetapa atual');
    });

    it('confirmado, mostra a análise com a data da resposta', () => {
        render(
            <DataRequestStatus
                protocol="LGPD-2026-0142"
                email="lia@exemplo.dev"
                stage="review"
                receivedAt="2026-11-29T17:32:00Z"
                confirmedAt="2026-11-29T18:00:00Z"
                dueAt="2026-12-14T18:00:00Z"
            />,
        );

        expect(
            screen.getByRole('heading', { name: 'Pedido em análise' }),
        ).toBeInTheDocument();
        expect(screen.getByText(/até 14 de dez/)).toBeInTheDocument();
    });
});
