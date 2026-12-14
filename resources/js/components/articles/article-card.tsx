import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import Highlight from '@/components/search/highlight';
import Pill, { pastelTones } from '@/components/ui/pill';
import UserAvatar from '@/components/ui/user-avatar';
import { formatShortDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { followPointer } from '@/lib/spotlight';
import { cn } from '@/lib/utils';
import type { ArticleSummary } from '@/types';

/**
 * Cartão de artigo publicado: capa, categoria, título, resumo e autoria.
 * O cartão inteiro é clicável pelo link do título. Na busca, `compact`
 * vira uma linha no celular, com a capa em miniatura à direita, e
 * `highlight` marca os termos no título e no resumo (D138).
 */
export default function ArticleCard({
    article,
    action,
    compact = false,
    highlight = [],
    className,
}: {
    article: ArticleSummary;
    /** Botão sobre a capa, acima do link do cartão (remover dos favoritos). */
    action?: ReactNode;
    /** No celular, linha compacta em vez de cartão (a busca). */
    compact?: boolean;
    /** Termos a marcar no título e no resumo. */
    highlight?: string[];
    className?: string;
}) {
    const { t, locale } = useTranslation();
    const { category, author } = article;

    return (
        <article
            onPointerMove={followPointer}
            data-compact={compact || undefined}
            className={cn(
                'lift-card spotlight relative flex flex-col gap-4 rounded-card border border-border bg-surface p-3 shadow-sm',
                compact &&
                    'max-sm:flex-row-reverse max-sm:items-start max-sm:rounded-none max-sm:border-0 max-sm:border-b max-sm:bg-transparent max-sm:px-0 max-sm:py-4 max-sm:shadow-none',
                className,
            )}
        >
            <div
                className={cn(
                    'aspect-video w-full overflow-hidden rounded-inner',
                    pastelTones[category?.color ?? 'lilac'],
                    compact
                        ? // Na linha compacta, miniatura de 72 px, com ou sem capa
                          'max-sm:mt-7 max-sm:aspect-square max-sm:w-18 max-sm:shrink-0'
                        : // Sem capa, no celular fica só uma faixa na cor da
                          // categoria (D136)
                          !article.cover && 'max-sm:aspect-auto max-sm:h-2',
                    // No escuro, o bloco claro sem capa não ofusca (D136)
                    !article.cover && 'sm:dark:opacity-50',
                )}
            >
                {article.cover && (
                    <img
                        src={article.cover}
                        alt=""
                        className="size-full object-cover"
                    />
                )}
            </div>
            <div
                className={cn(
                    'flex flex-1 flex-col gap-3 px-2 pb-2',
                    compact && 'max-sm:min-w-0 max-sm:gap-2 max-sm:p-0',
                )}
            >
                {category && (
                    <div>
                        <Pill tone={category.color}>{category.name}</Pill>
                    </div>
                )}
                <h3
                    className={cn(
                        'text-card-title font-bold',
                        compact && 'max-sm:text-[1.0625rem]/6',
                    )}
                >
                    <Link href={article.url} className="stretched-link">
                        <Highlight text={article.title} terms={highlight} />
                    </Link>
                </h3>
                <p
                    className={cn(
                        'line-clamp-3 text-label leading-6 text-text-secondary',
                        compact && 'max-sm:line-clamp-2 max-sm:text-meta',
                    )}
                >
                    <Highlight text={article.excerpt} terms={highlight} />
                </p>
                <div
                    className={cn(
                        'mt-auto flex items-center gap-2.5 pt-1',
                        compact && 'max-sm:pt-0',
                    )}
                >
                    <UserAvatar
                        name={author.name}
                        avatar={author.avatar}
                        color={author.color}
                        className={cn(
                            'size-8 text-badge',
                            compact && 'max-sm:hidden',
                        )}
                    />
                    <div
                        className={cn(
                            'flex min-w-0 flex-col',
                            // Na linha compacta, quem escreveu e a data numa linha só
                            compact &&
                                'max-sm:flex-row max-sm:flex-wrap max-sm:gap-x-1',
                        )}
                    >
                        <span
                            className={cn(
                                'text-meta font-bold',
                                compact &&
                                    'max-sm:text-caption max-sm:font-semibold max-sm:text-text-secondary',
                            )}
                        >
                            {author.name}
                            {compact && (
                                <span aria-hidden="true" className="sm:hidden">
                                    {' '}
                                    ·
                                </span>
                            )}
                        </span>
                        <span className="text-caption text-text-secondary">
                            {formatShortDate(
                                locale,
                                article.publishedAt,
                            )} ·{' '}
                            {t('article.reading_time', {
                                minutes: article.readingMinutes,
                            })}
                        </span>
                    </div>
                </div>
            </div>
            {action && (
                <div className="absolute top-5.5 right-5.5 z-2">{action}</div>
            )}
        </article>
    );
}
