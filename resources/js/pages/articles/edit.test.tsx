import { act, fireEvent, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { router } from '@inertiajs/react';
import { testPage } from '@/test/inertia';
import Edit from '@/pages/articles/edit';

const props = {
    articleId: null,
    published: false,
    hasPending: false,
    draft: {
        title: '',
        content: null,
        language: 'pt_BR',
        categoryId: null,
        tags: [],
        cover: null,
        updatedAt: null,
        createdAt: null,
    },
    images: {},
    categories: [{ id: 1, name: 'Back-end', color: 'lavender' as const }],
    limits: {
        title: 150,
        characters: 50000,
        tags: 10,
        wordsPerMinute: 200,
        images: 5,
        imageText: 250,
        imageMegabytes: 10,
    },
    colors: ['lavanda' as const, 'rosa' as const],
    codeLanguages: ['php', 'js'],
};

describe('editor do artigo', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('fetch', vi.fn());
        // O tema e o "Lado a lado" consultam a tela; aqui, estreita e clara
        vi.stubGlobal(
            'matchMedia',
            vi.fn(() => ({
                matches: false,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            })),
        );
        Object.assign(testPage, { url: '/write' });
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: { name: 'Rafa', email: 'rafa@exemplo.dev' } },
        });
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('artigo novo: título, texto com barra de formatação e o que falta para enviar', () => {
        render(<Edit {...props} />);

        expect(
            screen.getByRole('textbox', { name: /Título/ }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('textbox', { name: 'Texto do artigo' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Negrito' }),
        ).toBeInTheDocument();
        expect(screen.getByText('Ainda sem alterações')).toBeInTheDocument();
    });

    it('a barra de cima tem a troca de tema, como os outros cabeçalhos', () => {
        render(<Edit {...props} />);

        expect(
            within(screen.getByRole('banner')).getByRole('button', {
                name: /^Tema: /,
            }),
        ).toBeInTheDocument();
    });

    it('digitar o título conta os caracteres e só salva depois da pausa', () => {
        render(<Edit {...props} />);
        const title = screen.getByRole('textbox', { name: /Título/ });

        fireEvent.change(title, { target: { value: 'Filas' } });

        expect(screen.getByText('5 / 150')).toBeInTheDocument();
        expect(fetch).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1200);

        expect(fetch).toHaveBeenCalledWith(
            '/articles',
            expect.objectContaining({ method: 'POST' }),
        );
    });

    it('imagem sem texto alternativo aparece em erro e entra no que falta', async () => {
        const id = '0f8c6a4e-1b2c-4d3e-8f90-123456789abc';
        render(
            <Edit
                {...props}
                articleId={3}
                draft={{
                    ...props.draft,
                    content: {
                        type: 'doc',
                        content: [{ type: 'image', attrs: { id } }],
                    },
                }}
                images={{ [id]: '/media/images/x/original.webp' }}
            />,
        );

        expect(
            screen.getAllByText('Descreva a imagem ou marque como decorativa.')
                .length,
        ).toBeGreaterThan(0);
        expect(
            screen.getAllByText('Texto alternativo das imagens').length,
        ).toBeGreaterThan(0);
        expect(
            screen.getAllByRole('button', { name: 'Corrigir' }).length,
        ).toBeGreaterThan(0);

        await act(async () => {
            fireEvent.click(
                screen.getAllByRole('checkbox', {
                    name: 'Imagem decorativa',
                })[0],
            );
            await vi.advanceTimersByTimeAsync(50);
        });

        expect(
            screen.queryByText('Descreva a imagem ou marque como decorativa.'),
        ).toBeNull();
        expect(screen.queryByRole('button', { name: 'Corrigir' })).toBeNull();
    });

    it('mostra a capa vazia, o botão de imagem e a contagem com o limite', () => {
        render(<Edit {...props} />);

        expect(
            screen.getAllByRole('button', { name: /Enviar imagem de capa/ })
                .length,
        ).toBeGreaterThan(0);
        expect(
            screen.getByRole('button', { name: 'Imagem' }),
        ).toBeInTheDocument();
        expect(screen.getAllByText('limite de 5').length).toBeGreaterThan(0);
    });

    it('a barra mostra o principal e abre o resto em "Mais"', () => {
        render(<Edit {...props} />);
        const more = screen.getByRole('button', {
            name: 'Mais opções de formatação',
        });

        expect(
            screen.queryByRole('button', { name: 'Lista numerada' }),
        ).toBeNull();
        expect(more).toHaveAttribute('aria-expanded', 'false');

        fireEvent.click(more);

        expect(more).toHaveAttribute('aria-expanded', 'true');
        expect(
            screen.getByRole('button', { name: 'Lista numerada' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Desfazer' }),
        ).toBeInTheDocument();
    });

    it('o trilho mostra quanto do envio está pronto e abre os detalhes', () => {
        render(<Edit {...props} />);
        const rail = screen.getByRole('navigation', {
            name: 'Detalhes do artigo',
        });
        const toggle = within(rail).getByRole('button', { name: 'Abrir' });

        expect(
            within(rail).getByRole('button', { name: 'Envio: 1 de 4 prontos' }),
        ).toBeInTheDocument();
        expect(
            within(rail).getByRole('button', { name: 'PT, idioma: Português' }),
        ).toBeInTheDocument();

        fireEvent.click(toggle);

        expect(
            within(rail).getByRole('button', { name: 'Fechar' }),
        ).toHaveAttribute('aria-expanded', 'true');
    });

    it('troca entre escrever e a prévia; sem tela larga, não há "Lado a lado"', () => {
        render(<Edit {...props} />);
        const modes = screen.getByRole('radiogroup', {
            name: 'Modo de visualização',
        });

        expect(
            within(modes).queryByRole('radio', { name: 'Lado a lado' }),
        ).toBeNull();
        expect(
            within(modes).getByRole('radio', { name: 'Escrever' }),
        ).toBeChecked();

        fireEvent.click(within(modes).getByRole('radio', { name: 'Prévia' }));

        expect(
            screen.getByText(/A prévia aparece depois do primeiro salvamento/),
        ).toBeInTheDocument();
    });
    it('ao enviar, o último salvamento não pede a prévia junto com o envio', async () => {
        const post = vi.spyOn(router, 'post').mockImplementation(() => {});
        // Salvar responde; a prévia não interessa aqui, então falha
        vi.mocked(fetch).mockImplementation(async (url) =>
            (url as string).endsWith('/draft/preview')
                ? new Response(null, { status: 500 })
                : Response.json({ savedAt: '2026-12-04T12:00:00Z' }),
        );
        window.localStorage.setItem('editor-mode', 'preview');
        render(
            <Edit
                {...props}
                articleId={7}
                draft={{
                    ...props.draft,
                    title: 'Filas',
                    content: {
                        type: 'doc',
                        content: [
                            {
                                type: 'paragraph',
                                content: [{ type: 'text', text: 'Um job.' }],
                            },
                        ],
                    },
                    categoryId: 1,
                    updatedAt: '2026-12-04T11:00:00Z',
                }}
            />,
        );
        const previews = () =>
            vi
                .mocked(fetch)
                .mock.calls.filter(([url]) =>
                    (url as string).endsWith('/draft/preview'),
                ).length;
        const before = previews();

        fireEvent.change(screen.getByRole('textbox', { name: /Título/ }), {
            target: { value: 'Filas no Laravel' },
        });
        await act(async () => {
            fireEvent.click(
                screen.getAllByRole('button', { name: /^Enviar/ })[0],
            );
        });

        // O título pendente foi salvo antes do envio, sem pedir a prévia
        expect(fetch).toHaveBeenCalledWith(
            '/articles/7/draft',
            expect.objectContaining({ method: 'PUT' }),
        );
        expect(post).toHaveBeenCalledWith(
            '/articles/7/submission',
            {},
            expect.anything(),
        );
        expect(previews()).toBe(before);

        window.localStorage.removeItem('editor-mode');
        post.mockRestore();
    });
});
