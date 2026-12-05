import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import PolicyShow from '@/pages/policies/show';
import type { PolicyDocument } from '@/components/policies/types';

const document: PolicyDocument = {
    title: 'Política de conteúdo',
    description: 'O que pode e o que não pode ser publicado.',
    summary: [
        { icon: 'pen-line', title: 'Escreva o seu', text: 'Texto próprio.' },
    ],
    sections: [
        {
            id: 'principios',
            title: 'Princípios',
            blocks: [{ p: 'Respeito em primeiro lugar.' }],
        },
        {
            id: 'proibido',
            title: 'O que não pode',
            blocks: [
                {
                    items: [
                        {
                            id: '4.2',
                            title: 'Ataques pessoais',
                            text: 'Criticar ideias, não pessoas.',
                            bad: 'Você é burro.',
                            good: 'Discordo deste ponto.',
                        },
                    ],
                },
            ],
        },
    ],
    changes: ['Primeira versão.'],
    readingMinutes: 6,
};

const props = {
    type: 'content' as const,
    version: { label: '1.0', publishedAt: '2026-11-01', draft: false },
    document,
    history: [
        {
            label: '1.0',
            publishedAt: '2026-11-01',
            draft: false,
            changes: ['Primeira versão.'],
        },
    ],
    highlight: null,
    privacyEmail: 'privacidade@exemplo.dev',
};

describe('páginas das políticas (D73)', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
    });

    it('mostra o documento, a versão em vigor, o resumo, o índice e o histórico', () => {
        render(<PolicyShow {...props} />);

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Política de conteúdo',
            }),
        ).toBeInTheDocument();
        expect(screen.getAllByText('Versão 1.0').length).toBeGreaterThan(0);
        expect(screen.getByText('6 min de leitura')).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: 'Em resumo' }),
        ).toBeInTheDocument();
        expect(screen.getByText('Escreva o seu')).toBeInTheDocument();
        expect(screen.queryByText('Versão provisória')).not.toBeInTheDocument();

        // Índice "Nesta página": as seções e o histórico, a primeira marcada
        const toc = screen.getByRole('complementary', { name: 'Nesta página' });
        const links = within(toc).getAllByRole('link');
        expect(links.map((link) => link.getAttribute('href'))).toEqual([
            '#principios',
            '#proibido',
            '#historico',
        ]);
        expect(links[0]).toHaveAttribute('aria-current', 'location');

        expect(
            screen.getByRole('table', { name: 'Tabela de versões' }),
        ).toHaveTextContent('Primeira versão.');
    });

    it('as abas levam aos três documentos e marcam o atual', () => {
        render(<PolicyShow {...props} />);
        const nav = screen.getByRole('navigation', {
            name: 'Documentos da plataforma',
        });

        expect(
            within(nav).getByRole('link', { name: 'Política de conteúdo' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(nav).getByRole('link', { name: 'Termos de uso' }),
        ).not.toHaveAttribute('aria-current');
        expect(
            within(nav).getByRole('link', { name: 'Política de privacidade' }),
        ).toBeInTheDocument();
    });

    it('vindo de um item citado pela moderação, avisa e leva até ele', () => {
        render(<PolicyShow {...props} highlight="4.2" />);
        const note = screen.getByRole('status');

        expect(note).toHaveTextContent('Você veio pelo link do item 4.2');
        expect(note).toHaveTextContent('na seção O que não pode');
        expect(
            within(note).getByRole('link', { name: 'Ir para o item 4.2' }),
        ).toBeInTheDocument();
    });

    it('versão provisória ganha o selo, e a ajuda traz o e-mail e o pedido de dados', () => {
        render(
            <PolicyShow
                {...props}
                version={{ ...props.version, draft: true }}
            />,
        );

        expect(screen.getByText('Versão provisória')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'privacidade@exemplo.dev' }),
        ).toHaveAttribute('href', 'mailto:privacidade@exemplo.dev');
        expect(
            screen.getByRole('link', { name: /Fazer um pedido de dados/ }),
        ).toBeInTheDocument();
    });
});
