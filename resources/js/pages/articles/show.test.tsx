import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import Show from '@/pages/articles/show';

const article = {
    title: 'Filas no Laravel',
    language: 'pt_BR',
    category: { name: 'Back-end', color: 'blue' as const, slug: 'back-end' },
    tags: ['laravel'],
    cover: null,
    html: '<h2 id="worker">Quem tira o job</h2><p>Texto.</p>',
    toc: [{ id: 'worker', text: 'Quem tira o job', level: 2 }],
    readingMinutes: 9,
    author: {
        name: 'Rafa Moreira',
        username: 'rafa',
        bio: 'Dev back-end.',
        avatar: null,
    },
    publishedAt: '2026-11-12',
    updatedAt: null,
};

const social = {
    likes: { articleId: 3, count: 48, liked: false, canLike: false },
    favorites: { count: 5, favorited: false, canFavorite: false },
    report: { canReport: false, reported: false },
    comments: {
        total: 0,
        items: [],
        canComment: false,
        maxLength: 2000,
        page: 1,
        lastPage: 1,
    },
};

const noActions = {
    like: false,
    reply: false,
    edit: false,
    delete: false,
    moderate: false,
    report: false,
};

const comment = (id: number, extra = {}) => ({
    id,
    body: `Comentário ${id}`,
    depth: 1,
    createdAt: '2026-11-13T10:00:00Z',
    edited: false,
    author: { name: 'Bia Tanaka', username: 'bia', avatar: null },
    isArticleAuthor: false,
    own: false,
    likes: { count: 7, liked: true },
    can: { ...noActions, like: true, reply: true },
    reported: false,
    replies: [],
    ...extra,
});

describe('leitura do artigo', () => {
    beforeEach(() => {
        Object.assign(testPage.props, {
            locale: 'pt_BR',
            auth: { user: null },
        });
    });

    it('mostra o artigo, quem escreveu e a data da publicação', () => {
        render(<Show article={article} {...social} />);

        // A barra lateral (telas largas) e a flutuante (celular, D98)
        const [rail, floating] = screen.getAllByRole('complementary', {
            name: 'Ações do artigo',
        });
        expect(rail).toHaveClass('xl:block');
        expect(floating).toHaveClass('bottom-bar', 'md:hidden');
        expect(
            within(floating).getByRole('button', { name: /^Curtir, / }),
        ).toBeInTheDocument();
        expect(
            within(floating).getByRole('button', { name: 'Compartilhar' }),
        ).toBeInTheDocument();

        const title = screen.getByRole('heading', {
            level: 1,
            name: 'Filas no Laravel',
        });
        // O topo fica numa faixa própria, com quem escreveu num cartão
        // ao lado do título, pelo username (D119)
        expect(title.closest('.bg-surface-band')).not.toBeNull();
        const header = title.closest('header')!;
        expect(within(header).getByText('@rafa')).toBeInTheDocument();
        expect(screen.getByText('Publicado em')).toHaveTextContent(
            'Publicado em 12 nov 2026',
        );
        expect(screen.queryByText(/Atualizado em/)).toBeNull();
        expect(
            screen.getByRole('link', { name: 'Ver perfil e outros artigos' }),
        ).toHaveAttribute('href', '/@rafa');
        expect(
            screen.getByRole('navigation', { name: 'Neste artigo' }),
        ).toBeInTheDocument();
        // A tag leva à busca por ela
        expect(screen.getByRole('link', { name: '#laravel' })).toHaveAttribute(
            'href',
            '/busca?tags%5B%5D=laravel',
        );
    });

    it('diz quando foi atualizado (RF-137)', () => {
        render(
            <Show
                article={{ ...article, updatedAt: '2026-11-14' }}
                {...social}
            />,
        );

        expect(screen.getByText(/Atualizado em/)).toHaveTextContent(
            'Atualizado em 14 nov 2026',
        );
    });

    it('cada data quebra inteira; no celular, a atualização desce de linha (D125)', () => {
        render(
            <Show
                article={{ ...article, updatedAt: '2026-11-14' }}
                {...social}
            />,
        );

        const published = screen.getByText('Publicado em');
        const updated = screen.getByText(/Atualizado em/);

        expect(published).toHaveClass('whitespace-nowrap');
        expect(updated).toHaveClass('whitespace-nowrap', 'max-sm:block');
        expect(updated.previousElementSibling).toHaveAttribute(
            'aria-hidden',
            'true',
        );
        expect(updated.previousElementSibling).toHaveClass('max-sm:hidden');
    });

    it('no fim, leva a mais artigos da mesma categoria', () => {
        render(<Show article={article} {...social} />);

        expect(
            screen.getByText('Você chegou ao fim. Valeu pela leitura!'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Ver mais artigos de Back-end' }),
        ).toHaveAttribute('href', '/artigos?categoria=back-end');
    });

    it('no celular, o fim da leitura fica sem o mascote (D137)', () => {
        const { container } = render(<Show article={article} {...social} />);

        const mascot = container.querySelector('[data-mascot="lendo"]')!;
        expect(mascot.closest('.max-sm\\:hidden')).not.toBeNull();
    });

    it('a barra de ações do celular sai ao rolar para baixo e volta ao subir (D137)', async () => {
        render(<Show article={article} {...social} />);
        const bar = screen
            .getAllByRole('complementary', { name: 'Ações do artigo' })
            .find((aside) => aside.classList.contains('bottom-bar'))!;

        async function scrollTo(y: number) {
            Object.defineProperty(window, 'scrollY', {
                value: y,
                configurable: true,
            });
            await act(async () => {
                window.dispatchEvent(new Event('scroll'));
                await new Promise((resolve) => requestAnimationFrame(resolve));
            });
        }

        expect(bar).not.toHaveAttribute('data-retracted');
        await scrollTo(600);
        expect(bar).toHaveAttribute('data-retracted');
        await scrollTo(560);
        expect(bar).not.toHaveAttribute('data-retracted');
        await scrollTo(0);
    });

    it('de conta excluída, mostra o autor removido sem link de perfil', () => {
        render(
            <Show
                {...social}
                article={{
                    ...article,
                    author: {
                        name: 'Autor removido',
                        username: null,
                        bio: null,
                        avatar: null,
                    },
                }}
            />,
        );

        expect(screen.getAllByText('Autor removido').length).toBeGreaterThan(0);
        expect(
            screen.queryByRole('link', { name: 'Ver perfil e outros artigos' }),
        ).toBeNull();
    });

    it('compartilha o artigo pelas redes e pelo link (RF-163)', () => {
        render(<Show article={article} {...social} />);

        fireEvent.click(
            screen.getAllByRole('button', { name: 'Compartilhar' })[0],
        );

        const dialog = screen.getByRole('dialog', {
            name: 'Compartilhar artigo',
        });
        expect(dialog).toBeInTheDocument();
        for (const network of [
            'WhatsApp',
            'LinkedIn',
            'Facebook',
            'X',
            'E-mail',
        ]) {
            expect(
                screen.getByRole('link', { name: network }),
            ).toBeInTheDocument();
        }
        expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
            'target',
            '_blank',
        );
        expect(
            screen.getByRole('button', { name: 'Copiar link' }),
        ).toBeInTheDocument();
    });

    it('visitante é convidada a entrar ao curtir e a comentar, e volta para a página (D94)', () => {
        render(
            <Show
                article={article}
                likes={{ ...social.likes, canLike: true }}
                favorites={social.favorites}
                report={social.report}
                comments={{
                    ...social.comments,
                    total: 1,
                    items: [comment(1, { can: noActions })],
                }}
            />,
        );

        // Antes de abrir o diálogo, que esconde o resto da página
        expect(screen.getByText('Comentário 1')).toBeInTheDocument();
        expect(screen.queryByLabelText('Escreva um comentário')).toBeNull();
        expect(
            screen.getByRole('button', {
                name: 'Entre para participar da conversa',
            }),
        ).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Responder' })).toBeNull();

        fireEvent.click(
            screen.getAllByRole('button', {
                name: 'Curtir, 48 curtidas',
            })[0],
        );
        expect(
            screen.getByRole('dialog', { name: 'Entre para curtir' }),
        ).toBeInTheDocument();
        // Depois de entrar, volta para a mesma página (D94)
        expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute(
            'href',
            '/login?redirect=%2F',
        );
        expect(
            screen.getByRole('link', { name: 'Criar conta' }),
        ).toHaveAttribute('href', '/register?redirect=%2F');
    });

    it('quem participa curte, comenta e responde em até 3 níveis', () => {
        Object.assign(testPage.props, {
            auth: { user: { name: 'Lia Martins', email: 'lia@exemplo.dev' } },
        });
        render(
            <Show
                article={article}
                likes={{ ...social.likes, canLike: true }}
                favorites={social.favorites}
                report={social.report}
                comments={{
                    total: 3,
                    canComment: true,
                    maxLength: 2000,
                    page: 1,
                    lastPage: 1,
                    items: [
                        comment(1, {
                            replies: [
                                comment(2, {
                                    depth: 2,
                                    replies: [
                                        comment(3, {
                                            depth: 3,
                                            can: { ...noActions, like: true },
                                        }),
                                    ],
                                }),
                            ],
                        }),
                    ],
                }}
            />,
        );

        const likeButton = screen.getAllByRole('button', {
            name: 'Curtir, 48 curtidas',
        })[0];
        expect(likeButton).toHaveAttribute('aria-pressed', 'false');
        expect(likeButton).toHaveClass('w-10', 'flex-col', 'gap-1.5');
        expect(
            screen.getAllByRole('complementary', { name: 'Ações do artigo' })[0]
                .firstElementChild,
        ).toHaveClass('gap-2', 'py-3', 'rounded-full');
        expect(
            screen.getAllByRole('complementary', { name: 'Ações do artigo' })[0]
                .parentElement,
        ).toHaveClass('xl:justify-between');
        expect(likeButton.querySelector('svg')).toHaveClass('size-5');
        expect(
            screen.getAllByRole('link', { name: 'Ver os comentários (3)' })[0],
        ).toHaveClass('w-10', 'flex-col', 'gap-1.5');
        expect(
            screen.getByLabelText('Escreva um comentário'),
        ).toBeInTheDocument();
        expect(
            screen.getAllByRole('button', { name: 'Responder' }),
        ).toHaveLength(2);

        fireEvent.click(
            screen.getAllByRole('button', { name: 'Responder' })[0],
        );
        expect(
            screen.getByLabelText('Escreva sua resposta'),
        ).toBeInTheDocument();
    });

    it('as ações do comentário ganham alvo de toque de 44px (D125)', () => {
        Object.assign(testPage.props, {
            auth: { user: { name: 'Lia Martins', email: 'lia@exemplo.dev' } },
        });
        render(
            <Show
                article={article}
                likes={{ ...social.likes, canLike: true }}
                favorites={social.favorites}
                report={social.report}
                comments={{
                    total: 2,
                    canComment: true,
                    maxLength: 2000,
                    page: 1,
                    lastPage: 1,
                    items: [
                        comment(1, {
                            can: {
                                ...noActions,
                                like: true,
                                reply: true,
                                report: true,
                            },
                            replies: [comment(2, { depth: 2 })],
                        }),
                    ],
                }}
            />,
        );

        const controls = [
            screen.getAllByRole('button', { name: 'Responder' })[0],
            screen.getAllByRole('button', { name: /^Curtir comentário/ })[0],
            screen.getByRole('button', {
                name: 'Recolher a resposta ao comentário de Bia Tanaka',
            }),
            screen.getAllByRole('button', {
                name: 'Mais ações do comentário de Bia Tanaka',
            })[0],
        ];

        controls.forEach((control) => {
            expect(control).toHaveClass('touch-target');
            expect(control.className).toMatch(/\b(relative|thread-node)\b/);
        });
    });

    it('trilha colorida: o tronco na cor de quem tem respostas, a curva na de quem foi respondido (D118)', () => {
        Object.assign(testPage.props, {
            auth: { user: { name: 'Lia Martins', email: 'lia@exemplo.dev' } },
        });
        const bia = {
            name: 'Bia Tanaka',
            username: 'bia',
            avatar: null,
            color: 'mint',
        };
        const rafa = {
            name: 'Rafa Moreira',
            username: 'rafa',
            avatar: null,
            color: 'pink',
        };
        const { container } = render(
            <Show
                article={article}
                likes={social.likes}
                favorites={social.favorites}
                report={social.report}
                comments={{
                    total: 5,
                    canComment: true,
                    maxLength: 2000,
                    page: 1,
                    lastPage: 1,
                    items: [
                        comment(1, {
                            author: bia,
                            replies: [
                                comment(2, {
                                    depth: 2,
                                    author: rafa,
                                    replies: [
                                        comment(3, { depth: 3, author: bia }),
                                    ],
                                }),
                                comment(4, { depth: 2, author: rafa }),
                            ],
                        }),
                        comment(5, { author: rafa }),
                    ],
                }}
            />,
        );
        const item = (id: number) =>
            container.querySelector(`#comentario-${id}`) as HTMLElement;

        // Primeiro nível: sem curva; a espinha leva ao próximo, menos no último
        expect(item(1)).toHaveAttribute('data-tone', 'mint');
        expect(item(1)).not.toHaveAttribute('data-parent-tone');
        expect(item(1).querySelector(':scope > .thread-spine')).not.toBeNull();
        expect(item(5).querySelector(':scope > .thread-spine')).toBeNull();
        // A curva sai na cor de quem foi respondido
        expect(item(2)).toHaveAttribute('data-parent-tone', 'mint');
        expect(item(3)).toHaveAttribute('data-parent-tone', 'pink');
        expect(item(4)).toHaveAttribute('data-parent-tone', 'mint');
        // As respostas ficam dentro do comentário respondido
        expect(item(1)).toContainElement(item(3));
        // O tronco termina na última resposta de um ramo sem espinha
        expect(item(3).querySelector(':scope > .thread-mask')).not.toBeNull();
        expect(item(4).querySelector(':scope > .thread-mask')).toBeNull();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Recolher as 3 respostas ao comentário de Bia Tanaka',
            }),
        );

        expect(item(2)).toBeNull();
        const show = screen.getByRole('button', {
            name: 'Mostrar 3 respostas',
        });
        expect(show).toHaveAttribute('aria-expanded', 'false');

        fireEvent.click(show);

        expect(item(2)).toBeInTheDocument();
        fireEvent.click(
            within(item(4)).getByRole('button', { name: 'Responder' }),
        );
        expect(
            screen.getByLabelText('Escreva sua resposta').closest('li'),
        ).toHaveAttribute('data-parent-tone', 'pink');
    });

    it('o próprio comentário mostra só a contagem e o menu de ações', () => {
        Object.assign(testPage.props, {
            auth: { user: { name: 'Bia Tanaka', email: 'bia@exemplo.dev' } },
        });
        render(
            <Show
                article={article}
                likes={social.likes}
                favorites={social.favorites}
                report={social.report}
                comments={{
                    total: 1,
                    canComment: true,
                    maxLength: 2000,
                    page: 1,
                    lastPage: 1,
                    items: [
                        comment(1, {
                            own: true,
                            likes: { count: 2, liked: false },
                            can: {
                                ...noActions,
                                reply: true,
                                edit: true,
                                delete: true,
                            },
                        }),
                    ],
                }}
            />,
        );

        expect(screen.getByText('Você')).toBeInTheDocument();
        expect(
            screen.getByTitle('Você não curte o próprio comentário'),
        ).toHaveTextContent('2');
        expect(
            screen.getByRole('button', {
                name: 'Mais ações do comentário de Bia Tanaka',
            }),
        ).toBeInTheDocument();
    });

    it('a conversa troca de página pelos botões, sem rolagem sem fim', () => {
        const { rerender } = render(<Show article={article} {...social} />);

        expect(
            screen.queryByRole('navigation', {
                name: 'Páginas de comentários',
            }),
        ).not.toBeInTheDocument();

        rerender(
            <Show
                article={article}
                likes={social.likes}
                favorites={social.favorites}
                report={social.report}
                comments={{
                    ...social.comments,
                    total: 6,
                    items: [comment(1)],
                    page: 1,
                    lastPage: 2,
                }}
            />,
        );

        const pages = screen.getByRole('navigation', {
            name: 'Páginas de comentários',
        });
        expect(
            within(pages).getByRole('link', { name: 'Próxima' }),
        ).toHaveAttribute('href', '/?comentarios=2');
        expect(
            within(pages).getByRole('link', { name: 'Página 1' }),
        ).toHaveAttribute('aria-current', 'page');
    });

    it('curtir, comentar e compartilhar são só ícones, com nome acessível', () => {
        render(<Show article={article} {...social} />);

        expect(
            screen.getAllByRole('link', { name: 'Ver os comentários (0)' })[0],
        ).toHaveAttribute('href', '#comentarios');
        expect(
            screen.getAllByRole('button', { name: 'Compartilhar' })[0],
        ).not.toHaveTextContent('Compartilhar');
    });

    it('a conversa vazia convida quem pode comentar, e o campo abre ao focar', () => {
        Object.assign(testPage.props, {
            auth: { user: { name: 'Lia Martins', email: 'lia@exemplo.dev' } },
        });
        render(
            <Show
                article={article}
                likes={social.likes}
                favorites={social.favorites}
                report={social.report}
                comments={{ ...social.comments, canComment: true }}
            />,
        );

        expect(
            screen.getByText('Seja a primeira pessoa a comentar'),
        ).toBeInTheDocument();

        const field = screen.getByLabelText('Escreva um comentário');
        expect(field).toHaveClass('h-12');
        fireEvent.focus(field);
        expect(field).toHaveClass('h-28');

        // O contador só aparece perto do limite
        expect(screen.queryByText('0 / 2.000')).not.toBeInTheDocument();
        fireEvent.change(field, { target: { value: 'a'.repeat(1850) } });
        expect(screen.getByText('1.850 / 2.000')).toBeInTheDocument();
    });

    it('comentários recentes mostram a data relativa, com a completa na dica', () => {
        const createdAt = new Date().toISOString();
        render(
            <Show
                article={article}
                likes={social.likes}
                favorites={social.favorites}
                report={social.report}
                comments={{
                    ...social.comments,
                    total: 1,
                    items: [comment(1, { createdAt })],
                }}
            />,
        );

        expect(screen.getByText('agora')).toHaveAttribute(
            'datetime',
            createdAt,
        );
    });

    it('favoritar mostra o marcador com a contagem pública (RF-161)', () => {
        Object.assign(testPage.props, {
            auth: { user: { name: 'Lia Martins', email: 'lia@exemplo.dev' } },
        });
        render(
            <Show
                article={article}
                {...social}
                favorites={{ count: 5, favorited: true, canFavorite: true }}
            />,
        );

        const button = screen.getAllByRole('button', {
            name: 'Favoritar, 5 favoritos',
        })[0];
        expect(button).toHaveAttribute('aria-pressed', 'true');
        expect(button).toHaveTextContent('5');
    });

    it('a contagem de favoritos usa o singular quando é 1', () => {
        render(
            <Show
                article={article}
                {...social}
                likes={{ ...social.likes, count: 1 }}
                favorites={{ count: 1, favorited: false, canFavorite: true }}
            />,
        );

        expect(
            screen.getAllByRole('button', { name: 'Favoritar, 1 favorito' })[0],
        ).toBeInTheDocument();
    });

    it('mantém os controles em 40px e os ícones em 20px', () => {
        render(
            <Show
                article={article}
                likes={{ ...social.likes, canLike: true }}
                favorites={{ ...social.favorites, canFavorite: true }}
                report={{ ...social.report, canReport: true }}
                comments={social.comments}
                moderation={{
                    articleId: 3,
                    policyItems: [{ id: '4.2', title: 'Fontes e atribuição' }],
                }}
            />,
        );

        const controls = [
            screen.getAllByRole('button', {
                name: 'Curtir, 48 curtidas',
            })[0],
            screen.getAllByRole('link', {
                name: 'Ver os comentários (0)',
            })[0],
            screen.getAllByRole('button', { name: /^Favoritar, / })[0],
            screen.getAllByRole('button', { name: 'Compartilhar' })[0],
            screen.getAllByRole('button', { name: 'Mais ações' })[0],
        ];

        for (const control of controls) {
            expect(control.className).toMatch(/\b(size|w)-10\b/);
            expect(control.querySelector('svg')).toHaveClass('size-5');
        }

        fireEvent.pointerDown(controls[4], { button: 0, ctrlKey: false });
        expect(
            screen.getByRole('menuitem', { name: 'Despublicar' }),
        ).toBeInTheDocument();
    });

    it('denunciar fica no "Mais ações"; visitante é convidada a entrar', () => {
        render(<Show article={article} {...social} />);

        expect(
            screen.queryByRole('button', { name: 'Denunciar artigo' }),
        ).toBeNull();

        fireEvent.pointerDown(
            screen.getAllByRole('button', { name: 'Mais ações' })[0],
            { button: 0, ctrlKey: false },
        );
        fireEvent.click(
            screen.getByRole('menuitem', { name: 'Denunciar artigo' }),
        );
        expect(
            screen.getByRole('dialog', { name: 'Entre para denunciar' }),
        ).toBeInTheDocument();
    });

    it('quem já denunciou vê o item desativado', () => {
        Object.assign(testPage.props, { auth: { user: { id: 1 } } });
        render(
            <Show
                article={article}
                {...social}
                report={{ canReport: true, reported: true }}
            />,
        );

        fireEvent.pointerDown(
            screen.getAllByRole('button', { name: 'Mais ações' })[0],
            { button: 0, ctrlKey: false },
        );
        expect(
            screen.getByRole('menuitem', { name: 'Denúncia em análise' }),
        ).toHaveAttribute('aria-disabled', 'true');
    });

    it('sem nada para oferecer, o "Mais ações" não aparece', () => {
        Object.assign(testPage.props, { auth: { user: { id: 1 } } });
        render(<Show article={article} {...social} />);

        expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
    });

    it('as contagens usam o formato curto e somem quando são zero', () => {
        const { container } = render(
            <Show
                article={article}
                {...social}
                likes={{ ...social.likes, count: 1234 }}
            />,
        );
        const rail = container.querySelector('aside')!;

        expect(
            within(rail).getByRole('button', { name: /^Curtir, / }),
        ).toHaveTextContent('1,2 mil');
        // Comentários: zero, sem número
        expect(
            within(rail)
                .getByRole('link', { name: 'Ver os comentários (0)' })
                .querySelector('.count-roll'),
        ).toBeNull();
    });
});
