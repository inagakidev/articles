import { fireEvent, render, screen, within } from '@testing-library/react';
import { router } from '@inertiajs/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import Users from '@/pages/admin/users';

const row = (id: number, extra = {}) => ({
    id,
    name: `Pessoa ${id}`,
    username: `pessoa${id}`,
    avatar: null,
    since: '2026-11-02T10:00:00Z',
    status: 'active' as const,
    penalties: 0,
    ...extra,
});

describe('usuários no painel (RF-254 a RF-256)', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
    });

    it('lista as contas com a situação, as penalidades e o link para cada uma', () => {
        render(
            <Users
                filters={{ q: null }}
                users={{
                    data: [
                        row(1, { status: 'suspended', penalties: 2 }),
                        row(2, { status: 'banned', penalties: 3 }),
                        row(3, { status: 'admin', since: null }),
                    ],
                    currentPage: 1,
                    lastPage: 1,
                    total: 3,
                }}
            />,
        );
        const table = screen.getByRole('table', { name: 'Contas' });
        const rows = within(table).getAllByRole('row');

        expect(
            within(rows[0])
                .getAllByRole('columnheader')
                .map((c) => c.textContent),
        ).toEqual(['Conta', 'Na comunidade desde', 'Situação', 'Penalidades']);
        expect(rows[1]).toHaveTextContent('Suspensa');
        expect(rows[1]).toHaveTextContent('2');
        expect(rows[2]).toHaveTextContent('Banida');
        // Sem data de entrada, um travessão
        expect(rows[3]).toHaveTextContent('Administradora');
        expect(rows[3]).toHaveTextContent('—');
        expect(
            within(rows[1]).getByRole('link', { name: /Pessoa 1/ }),
        ).toHaveTextContent('@pessoa1');
    });

    it('busca pelo texto digitado, sem espaços nas pontas', () => {
        const get = vi.spyOn(router, 'get').mockImplementation(() => {});
        render(
            <Users
                filters={{ q: null }}
                users={{
                    data: [row(1)],
                    currentPage: 1,
                    lastPage: 1,
                    total: 1,
                }}
            />,
        );
        const search = screen.getByRole('searchbox', {
            name: 'Buscar por nome, username ou e-mail',
        });

        fireEvent.change(search, { target: { value: '  lia ' } });
        fireEvent.submit(search);

        expect(get).toHaveBeenCalledWith(
            '/admin/users?q=lia',
            {},
            { preserveState: true, replace: true },
        );
        get.mockRestore();
    });

    it('sem resultado, diz que ninguém foi encontrado', () => {
        render(
            <Users
                filters={{ q: 'zzz' }}
                users={{ data: [], currentPage: 1, lastPage: 1, total: 0 }}
            />,
        );

        expect(screen.getByText('Ninguém encontrado')).toBeInTheDocument();
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
        expect(
            screen.getByRole('searchbox', {
                name: 'Buscar por nome, username ou e-mail',
            }),
        ).toHaveValue('zzz');
    });
});
