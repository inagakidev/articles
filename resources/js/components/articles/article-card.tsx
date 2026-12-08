import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import Pill, { pastelTones } from '@/components/ui/pill';
import UserAvatar from '@/components/ui/user-avatar';
import { formatShortDate } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { followPointer } from '@/lib/spotlight';
import { cn } from '@/lib/utils';
import type { ArticleSummary } from '@/types';

/**
 * Cartão de artigo publicado: capa, categoria, título, resumo e autoria.
 * O cartão inteiro é clicável pelo link do título.
 */
export default function ArticleCard({
    article,
    action,
    className,
}: {
    article: ArticleSummary;
    /** Botão sobre a capa, acima do link do cartão (remover dos favoritos). */
    action?: ReactNode;
    className?: string;
}) {
    const { t, locale } = useTranslation();
    const { category, author } = article;

    return (
        <article
            onPointerMove={followPointer}
            className={cn(
                'lift-card spotlight relative flex flex-col gap-4 rounded-card border border-border bg-surface p-3 shadow-sm',
                className,
            )}
        >
            <div
                className={cn(
                    'aspect-video w-full overflow-hidden rounded-inner',
                    pastelTones[category?.color ?? 'lilac'],
                    // Sem capa, no celular fica só uma faixa na cor da
                    // categoria; no escuro, o bloco claro não ofusca (D136)
                    !article.cover &&
                        'max-sm:aspect-auto max-sm:h-2 sm:dark:opacity-50',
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
            <div className="flex flex-1 flex-col gap-3 px-2 pb-2">
                {category && (
                    <div>
                        <Pill tone={category.color}>{category.name}</Pill>
                    </div>
                )}
                <h3 className="text-card-title font-bold">
                    <Link href={article.url} className="stretched-link">
                        {article.title}
                    </Link>
                </h3>
                <p className="line-clamp-3 text-label leading-6 text-text-secondary">
                    {article.excerpt}
                </p>
                <div className="mt-auto flex items-center gap-2.5 pt-1">
                    <UserAvatar
                        name={author.name}
                        avatar={author.avatar}
                        color={author.color}
                        className="size-8 text-badge"
                    />
                    <div className="flex min-w-0 flex-col">
                        <span className="text-meta font-bold">
                            {author.name}
                        </span>
                        <span className="text-caption text-text-secondary">
                            {formatShortDate(locale, article.publishedAt)} ·{' '}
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
