import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import ErrorPage from '@/pages/errors/error';

describe('erros fora da 404 (D103)', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
    });

    it('500: explica sem detalhes técnicos e oferece o início e tentar de novo', () => {
        render(<ErrorPage status={500} />);

        expect(screen.getByText('Erro 500')).toBeInTheDocument();
        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Algo deu errado do nosso lado',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Ir para o início' }),
        ).toHaveAttribute('href', '/');
        expect(
            screen.getByRole('button', { name: 'Tentar de novo' }),
        ).toBeInTheDocument();
    });

    it('429: pede para esperar e também deixa tentar de novo', () => {
        render(<ErrorPage status={429} />);

        expect(
            screen.getByRole('heading', {
                name: 'Calma, foram muitos pedidos',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Tentar de novo' }),
        ).toBeInTheDocument();
    });

    it('403: sem "Tentar de novo", que daria no mesmo erro', () => {
        render(<ErrorPage status={403} />);

        expect(
            screen.getByRole('heading', {
                name: 'Esta página não é para você',
            }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Tentar de novo' }),
        ).not.toBeInTheDocument();
    });

    it('fala em inglês quando o idioma é inglês', () => {
        Object.assign(testPage.props, { locale: 'en' });
        render(<ErrorPage status={500} />);

        expect(screen.getByText('Error 500')).toBeInTheDocument();
    });
});
