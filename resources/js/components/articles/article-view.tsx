import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import ArticleBody from '@/components/articles/article-body';
import ArticleHeader from '@/components/articles/article-header';
import ArticleTags from '@/components/articles/article-tags';
import ArticleToc from '@/components/articles/article-toc';
import FloatingBar from '@/components/ui/floating-bar';
import { IconTipSide } from '@/components/ui/icon-tip';
import UserAvatar from '@/components/ui/user-avatar';
import { useTranslation } from '@/lib/i18n';
import { show as profile } from '@/routes/profiles';
import type { ReadableArticle } from '@/types';

/**
 * O artigo como se lê (pranchas "Leitura" e "Prévia"): a capa em cima e o
 * cabeçalho, na largura do texto, como na prévia ao lado do editor (D112),
 * e, abaixo, o texto com o sumário ao lado. A prévia e a página pública
 * usam este mesmo componente (p4-06).
 */
export default function ArticleView({
    article,
    byline,
    actions,
    after,
}: {
    article: ReadableArticle;
    /** Abaixo do nome de quem escreveu: as datas, ou "ainda não publicado". */
    byline: ReactNode;
    /** Ações sobre o artigo (compartilhar), abaixo das tags e ao lado do sumário. */
    actions?: ReactNode;
    /** Depois do cartão de autoria (o fim da leitura). */
    after?: ReactNode;
}) {
    const { t } = useTranslation();
    const { author } = article;
    const authorHref = author.username
        ? profile({ username: author.username })
        : null;

    return (
        <article
            lang={article.language?.replace('_', '-') ?? undefined}
            className="mx-auto w-full max-w-page px-4 pt-10 pb-24 sm:px-8 sm:pt-14"
        >
            <ArticleHeader
                article={article}
                byline={byline}
                className="mb-12 max-w-reading"
            />

            <div className="flex gap-6 xl:gap-4">
                {actions && (
                    <aside
                        aria-label={t('article.actions')}
                        className="hidden w-14 shrink-0 xl:block"
                    >
                        <div
                            data-orientation="vertical"
                            className="group/actions sticky top-24 flex flex-col items-center gap-2 rounded-full border border-border bg-surface px-1.5 py-3 shadow-sm"
                        >
                            <IconTipSide side="right">{actions}</IconTipSide>
                        </div>
                    </aside>
                )}
                <div className="w-full max-w-reading min-w-0">
                    {article.html ? (
                        <ArticleBody
                            html={article.html}
                            lang={article.language}
                        />
                    ) : (
                        <p className="text-text-secondary">
                            {t('preview.empty')}
                        </p>
                    )}

                    <ArticleTags tags={article.tags} />

                    {actions && (
                        <div
                            data-orientation="horizontal"
                            className="group/actions mt-8 flex flex-wrap items-center gap-1 border-y border-border px-1.5 py-1 max-md:hidden xl:hidden"
                        >
                            <IconTipSide side="top">{actions}</IconTipSide>
                        </div>
                    )}
                    {actions && (
                        // No celular, as ações flutuam embaixo, à mão (D98)
                        <FloatingBar as="aside" label={t('article.actions')}>
                            <div
                                data-orientation="horizontal"
                                className="group/actions flex w-full items-center justify-around"
                            >
                                <IconTipSide side="top">{actions}</IconTipSide>
                            </div>
                        </FloatingBar>
                    )}

                    <section
                        aria-labelledby="author-title"
                        className="mt-8 flex flex-wrap items-start gap-4 rounded-card border border-border bg-surface p-6"
                    >
                        <UserAvatar
                            name={author.name}
                            avatar={author.avatar}
                            color={author.color}
                            className="size-16 text-h3"
                        />
                        <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-1.5">
                            <span className="text-caption font-bold tracking-[0.06em] text-text-secondary uppercase">
                                {t('preview.written_by')}
                            </span>
                            <h2
                                id="author-title"
                                className="font-display text-h3 font-extrabold"
                            >
                                {author.name}
                            </h2>
                            {author.bio && (
                                <p className="text-label leading-6 text-text-secondary">
                                    {author.bio}
                                </p>
                            )}
                            {authorHref && (
                                <Link
                                    href={authorHref}
                                    className="text-meta font-bold text-primary-text hover:underline"
                                >
                                    {t('preview.view_profile')}
                                </Link>
                            )}
                        </div>
                    </section>

                    {after}
                </div>

                <aside className="hidden w-60 shrink-0 xl:block">
                    <div className="sticky top-24 flex flex-col gap-6">
                        <ArticleToc items={article.toc} />
                    </div>
                </aside>
            </div>
        </article>
    );
}

/**
 * Separa os grupos da barra de ações (conversa | guardar e espalhar): uma
 * linha deitada na barra lateral e em pé na linha do celular.
 */
export function ActionDivider() {
    return (
        <span
            role="separator"
            className="my-1 h-px w-6 bg-border group-data-[orientation=horizontal]/actions:mx-1 group-data-[orientation=horizontal]/actions:my-0 group-data-[orientation=horizontal]/actions:h-6 group-data-[orientation=horizontal]/actions:w-px"
        />
    );
}
