import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testForm, testPage } from '@/test/inertia';
import DataRequests from '@/pages/admin/data-requests';

const item = (id: number, extra = {}) => ({
    id,
    protocol: `LGPD-2026-000${id}`,
    type: 'access',
    name: 'Lia Martins',
    email: 'lia@exemplo.dev',
    details: 'Quero saber o que vocês guardam.',
    confirmedAt: '2026-11-20T10:00:00Z',
    dueAt: '2026-12-05T10:00:00Z',
    late: false,
    answer: null,
    answeredAt: null,
    answeredBy: null,
    ...extra,
});

describe('pedidos de dados no painel (RF-388, D102)', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
        testForm.errors = {};
    });

    it('em análise: o pedido, o prazo, o atraso e o campo de resposta', () => {
        render(
            <DataRequests
                filters={{ status: 'in_review' }}
                openCount={2}
                requests={{
                    data: [item(1), item(2, { late: true, details: null })],
                    currentPage: 1,
                    lastPage: 1,
                    total: 2,
                }}
            />,
        );

        expect(
            screen.getByRole('link', { name: 'Em análise · 2' }),
        ).toHaveAttribute('aria-current', 'page');
        const first = screen.getAllByRole('region', {
            name: 'Saber quais dados vocês têm sobre mim',
        })[0];
        expect(first).toHaveTextContent('LGPD-2026-0001');
        expect(first).toHaveTextContent('Lia Martins · lia@exemplo.dev');
        expect(first).toHaveTextContent('Quero saber o que vocês guardam.');
        expect(first).toHaveTextContent(/Responder até/);
        expect(first).not.toHaveTextContent('Atrasado');
        expect(within(first).getByLabelText('Resposta')).toBeRequired();
        expect(
            within(first).getByLabelText('Resposta'),
        ).toHaveAccessibleDescription(
            'Vai por e-mail para lia@exemplo.dev, com o número do pedido.',
        );

        const second = screen.getAllByRole('region', {
            name: 'Saber quais dados vocês têm sobre mim',
        })[1];
        expect(second).toHaveTextContent('Atrasado');
        expect(second).toHaveTextContent('Sem detalhes.');
    });

    it('respondidos: mostra quem respondeu e a resposta, sem formulário', () => {
        render(
            <DataRequests
                filters={{ status: 'answered' }}
                openCount={0}
                requests={{
                    data: [
                        item(3, {
                            answer: 'Segue a lista dos seus dados.',
                            answeredAt: '2026-11-25T10:00:00Z',
                            answeredBy: 'Amanda',
                        }),
                    ],
                    currentPage: 1,
                    lastPage: 1,
                    total: 1,
                }}
            />,
        );

        expect(
            screen.getByRole('link', { name: 'Respondidos' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            screen.getByText(/Respondido por Amanda em/),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Segue a lista dos seus dados.'),
        ).toBeInTheDocument();
        expect(screen.queryByLabelText('Resposta')).not.toBeInTheDocument();
        expect(screen.queryByText(/Responder até/)).not.toBeInTheDocument();
    });

    it('vazio: explica quando os pedidos aparecem', () => {
        render(
            <DataRequests
                filters={{ status: 'in_review' }}
                openCount={0}
                requests={{ data: [], currentPage: 1, lastPage: 1, total: 0 }}
            />,
        );

        expect(screen.getByText('Nenhum pedido aqui')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Os pedidos aparecem depois que a pessoa confirma o e-mail.',
            ),
        ).toBeInTheDocument();
    });
});
