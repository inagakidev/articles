import { router } from '@inertiajs/react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import SearchPage from '@/pages/search/index';
import type { SearchQuery } from '@/components/search/search-filters';
import type { ArticleSummary } from '@/types';

const article = (number: number): ArticleSummary => ({
    url: `/artigos/artigo-${number}`,
    title: `Artigo ${number}`,
    excerpt: 'Resumo.',
    cover: null,
    category: { name: 'Back-end', color: 'blue' },
    author: { name: 'Lia Martins', avatar: null },
    publishedAt: '2026-11-12',
    readingMinutes: 4,
});

const baseQuery: SearchQuery = {
    q: 'filas',
    categoria: null,
    autor: null,
    idioma: null,
    tags: [],
    periodo: null,
    ordem: 'curtidos',
    popularidade: '30',
};

const options = {
    categories: [
        { slug: 'back-end', name: 'Back-end', color: 'mint' as const },
        { slug: 'devops', name: 'DevOps', color: 'blue' as const },
    ],
    languages: ['pt_BR' as const, 'en' as const],
    tags: ['laravel', 'php'],
};

function renderPage(props: Partial<Parameters<typeof SearchPage>[0]> = {}) {
    return render(
        <SearchPage
            query={baseQuery}
            filterCount={0}
            shortTerms={false}
            results={{
                data: [article(1), article(2)],
                currentPage: 1,
                lastPage: 1,
                total: 2,
            }}
            suggested={[]}
            options={options}
            category={null}
            {...props}
        />,
    );
}

describe('busca', () => {
    beforeEach(() => {
        testPage.url = '/busca?q=filas';
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: null },
        });
        Object.defineProperty(window, 'matchMedia', {
            configurable: true,
            value: () => ({ matches: true }),
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('mostra quantos resultados e os cartões', () => {
        renderPage();

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: '2 resultados para “filas”',
            }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Artigo 1' })).toHaveAttribute(
            'href',
            '/artigos/artigo-1',
        );
    });

    it('marca o termo nos resultados, que viram linhas compactas no celular (D138)', () => {
        const { container } = renderPage({
            results: {
                data: [{ ...article(1), title: 'Filas no Laravel' }],
                currentPage: 1,
                lastPage: 1,
                total: 1,
            },
        });

        const link = screen.getByRole('link', { name: 'Filas no Laravel' });
        expect(link.querySelector('mark')).toHaveTextContent('Filas');
        expect(link.closest('article')).toHaveAttribute('data-compact');
        // Sem o mascote nem a frase fixa no topo
        expect(container.querySelector('[data-mascot]')).toBeNull();
        expect(
            screen.queryByText(/Busca em título, conteúdo/),
        ).not.toBeInTheDocument();
    });

    it('sem termo nem filtro, abre com o campo pronto e atalhos por categoria e tag (D138)', () => {
        renderPage({
            query: { ...baseQuery, q: '' },
            results: {
                data: [article(1)],
                currentPage: 1,
                lastPage: 1,
                total: 1,
            },
        });

        expect(
            screen.getByRole('heading', { level: 1, name: 'Buscar artigos' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('searchbox')).toHaveFocus();

        const categories = screen.getByRole('navigation', {
            name: 'Explore por categoria',
        });
        expect(
            within(categories).getByRole('link', { name: 'DevOps' }),
        ).toHaveAttribute('href', '/busca?categoria=devops');

        const tags = screen.getByRole('navigation', {
            name: 'Tags mais usadas',
        });
        expect(
            within(tags).getByRole('link', { name: '#laravel' }),
        ).toHaveAttribute('href', '/busca?tags%5B%5D=laravel');
        expect(
            screen.getByRole('heading', { level: 2, name: '1 artigo' }),
        ).toBeInTheDocument();
    });

    it('com termo, o campo não rouba o foco', () => {
        renderPage();

        expect(screen.getByRole('searchbox')).not.toHaveFocus();
    });

    it('os filtros abrem no painel e já buscam ao mudar', () => {
        const get = vi.spyOn(router, 'get').mockImplementation(() => {});
        renderPage();

        const toggle = screen.getByRole('button', { name: 'Filtros' });
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'true');

        const panel = screen.getByRole('region', { name: 'Filtros' });
        fireEvent.change(within(panel).getByLabelText('Categoria'), {
            target: { value: 'devops' },
        });
        expect(get).toHaveBeenCalledWith(
            '/busca?q=filas&categoria=devops',
            {},
            expect.objectContaining({ preserveState: true }),
        );

        fireEvent.click(within(panel).getByLabelText('7 dias'));
        expect(get).toHaveBeenLastCalledWith(
            '/busca?q=filas&popularidade=7',
            {},
            expect.anything(),
        );

        fireEvent.click(within(panel).getByLabelText('Último mês'));
        expect(get).toHaveBeenLastCalledWith(
            '/busca?q=filas&periodo=mes',
            {},
            expect.anything(),
        );
    });

    it('adiciona uma tag pelo "+ Tag"', () => {
        const get = vi.spyOn(router, 'get').mockImplementation(() => {});
        renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));

        fireEvent.click(screen.getByRole('button', { name: '+ Tag' }));
        const input = screen.getByLabelText('Nova tag');
        fireEvent.change(input, { target: { value: '#Laravel' } });
        fireEvent.keyDown(input, { key: 'Enter' });

        expect(get).toHaveBeenCalledWith(
            '/busca?q=filas&tags%5B%5D=laravel',
            {},
            expect.anything(),
        );
    });

    it('o painel oferece as tags mais usadas, e a popularidade só com "Mais curtidos" (D138)', () => {
        const get = vi.spyOn(router, 'get').mockImplementation(() => {});
        const { unmount } = renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
        const panel = screen.getByRole('region', { name: 'Filtros' });

        expect(
            within(panel).getByRole('group', {
                name: 'Popularidade (curtidas contadas em)',
            }),
        ).toBeInTheDocument();
        fireEvent.click(within(panel).getByRole('button', { name: '#php' }));
        expect(get).toHaveBeenCalledWith(
            '/busca?q=filas&tags%5B%5D=php',
            {},
            expect.anything(),
        );
        unmount();

        renderPage({ query: { ...baseQuery, ordem: 'recentes' } });
        fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));
        expect(
            screen.queryByRole('group', {
                name: 'Popularidade (curtidas contadas em)',
            }),
        ).toBeNull();
    });

    it('cada filtro ativo tem o próprio "Remover"', () => {
        const get = vi.spyOn(router, 'get').mockImplementation(() => {});
        renderPage({
            query: { ...baseQuery, categoria: 'devops', tags: ['php'] },
            filterCount: 2,
        });

        expect(
            screen.getByRole('button', { name: 'Filtros · 2' }),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: 'Remover filtro #php' }),
        );
        expect(get).toHaveBeenCalledWith(
            '/busca?q=filas&categoria=devops',
            {},
            expect.anything(),
        );
    });

    it('com termo curto, avisa que ele é limitado', () => {
        renderPage({ shortTerms: true });

        expect(screen.getByRole('status')).toHaveTextContent(
            'Termos curtos ainda são limitados',
        );
    });

    it('sem resultado, dá dicas e sugere os mais recentes da categoria', () => {
        const get = vi.spyOn(router, 'get').mockImplementation(() => {});
        renderPage({
            query: { ...baseQuery, q: 'kubernets', categoria: 'devops' },
            filterCount: 1,
            category: 'DevOps',
            results: { data: [], currentPage: 1, lastPage: 1, total: 0 },
            suggested: [article(3)],
        });

        expect(
            screen.getByRole('heading', {
                name: 'Nenhum artigo encontrado para “kubernets”',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Remova o filtro de categoria para buscar em todas.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: 'Mais recentes em DevOps' }),
        ).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Buscar em todas as categorias',
            }),
        );
        expect(get).toHaveBeenCalledWith(
            '/busca?q=kubernets',
            {},
            expect.anything(),
        );
    });

    it('sem resultado, os filtros ficam junto das saídas, sem repetir o termo numa faixa (D138)', () => {
        renderPage({
            query: { ...baseQuery, q: 'kubernetes' },
            results: { data: [], currentPage: 1, lastPage: 1, total: 0 },
        });

        expect(screen.queryByText(/Buscando/)).toBeNull();
        const toggle = screen.getByRole('button', { name: 'Filtros' });
        expect(toggle.closest('[data-action-row]')).not.toBeNull();
    });

    it('sem resultado e com vários filtros, a saída principal limpa os filtros e mantém o termo (D127)', () => {
        const get = vi.spyOn(router, 'get').mockImplementation(() => {});
        renderPage({
            query: {
                ...baseQuery,
                q: 'kubernetes',
                categoria: 'devops',
                autor: 'lia',
                tags: ['php'],
            },
            filterCount: 3,
            category: 'DevOps',
            results: { data: [], currentPage: 1, lastPage: 1, total: 0 },
        });

        expect(
            screen.getByText('Tire alguns filtros para ampliar a busca.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', {
                name: 'Buscar em todas as categorias',
            }),
        ).toBeNull();
        expect(
            screen.getByRole('link', { name: 'Ver todos os artigos' }),
        ).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', { name: 'Limpar os filtros' }),
        );
        expect(get).toHaveBeenCalledWith(
            '/busca?q=kubernetes',
            {},
            expect.anything(),
        );
    });

    it('sem resultado, o aviso de termo curto só aparece com termo curto (D127)', () => {
        const empty = { data: [], currentPage: 1, lastPage: 1, total: 0 };
        const { unmount } = renderPage({
            query: { ...baseQuery, q: 'kubernetes' },
            results: empty,
        });

        expect(
            screen.queryByText(/Termos curtos ainda são limitados/),
        ).toBeNull();
        unmount();

        renderPage({
            query: { ...baseQuery, q: 'go' },
            shortTerms: true,
            results: empty,
        });
        expect(
            screen.getByText(/Termos curtos ainda são limitados/),
        ).toBeInTheDocument();
    });

    it('o chip do autor diz que é o autor, e os chips têm alvo de toque de 44px (D125)', () => {
        renderPage({
            query: { ...baseQuery, autor: 'lia' },
            filterCount: 1,
        });

        const remove = screen.getByRole('button', {
            name: 'Remover filtro por lia',
        });

        expect(remove.parentElement).toHaveTextContent('por lia');
        expect(remove).toHaveClass('relative', 'touch-target');
        expect(screen.getByRole('button', { name: 'Limpar tudo' })).toHaveClass(
            'relative',
            'touch-target',
        );
    });

    it('na folha do celular, os botões ficam presos embaixo (D127)', () => {
        Object.defineProperty(window, 'matchMedia', {
            configurable: true,
            value: () => ({ matches: false }),
        });
        renderPage();

        fireEvent.click(screen.getByRole('button', { name: 'Filtros' }));

        const sheet = screen.getByRole('dialog', { name: 'Filtros' });
        const done = within(sheet).getByRole('button', {
            name: 'Ver 2 resultados',
        });

        expect(done.parentElement).toHaveClass('sticky', '-bottom-5');
        expect(
            within(sheet).getByRole('button', { name: 'Fechar' }),
        ).toHaveClass('touch-target');
    });
});
