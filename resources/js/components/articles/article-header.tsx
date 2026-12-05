import { Link } from '@inertiajs/react';
import { Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import Pill from '@/components/ui/pill';
import UserAvatar from '@/components/ui/user-avatar';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { show as profile } from '@/routes/profiles';
import type { ReadableArticle } from '@/types';

/**
 * O topo do artigo como vai ao ar (D112, D113): a capa, a categoria com o
 * tempo de leitura, o título e quem escreveu. A leitura, a prévia, a prévia
 * ao lado do editor e a revisão da administração usam este mesmo topo, para
 * que todas mostrem o artigo do mesmo jeito.
 */
export default function ArticleHeader({
    article,
    byline,
    meta,
    as: Heading = 'h1',
    headingId,
    size = 'page',
    linkAuthor = true,
    className,
}: {
    article: ReadableArticle;
    /** Abaixo do nome de quem escreveu: as datas, ou "ainda não publicado". */
    byline: ReactNode;
    /** No lugar do tempo de leitura, ao lado da categoria (a revisão diz mais). */
    meta?: ReactNode;
    /** `h2` onde a página já tem o próprio `h1` (a revisão, a prévia ao lado). */
    as?: 'h1' | 'h2';
    /** Para quem rotula a região pelo título (`aria-labelledby`). */
    headingId?: string;
    /** `compact` na coluna estreita da prévia ao lado do editor. */
    size?: 'page' | 'compact';
    /** Fora da leitura (a prévia ao lado do editor), o nome não sai da página. */
    linkAuthor?: boolean;
    className?: string;
}) {
    const { t } = useTranslation();
    const { author } = article;
    const compact = size === 'compact';
    const authorHref =
        linkAuthor && author.username
            ? profile({ username: author.username })
            : null;

    return (
        <div className={cn('flex flex-col', className)}>
            {article.cover && (
                <img
                    src={article.cover.src}
                    srcSet={article.cover.srcset || undefined}
                    sizes={
                        compact
                            ? '(min-width: 80rem) 40rem, 100vw'
                            : '(min-width: 46.5rem) 42.5rem, 100vw'
                    }
                    width={article.cover.width}
                    height={article.cover.height}
                    alt={article.cover.alt}
                    className={cn(
                        'aspect-video w-full rounded-card bg-surface-muted object-cover',
                        compact ? 'mb-5' : 'mb-8',
                    )}
                />
            )}

            <header
                className={cn('flex flex-col', compact ? 'gap-3' : 'gap-5')}
            >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-meta font-semibold text-text-secondary">
                    {article.category && (
                        <Pill tone={article.category.color}>
                            {article.category.name}
                        </Pill>
                    )}
                    {meta ?? (
                        <span className="inline-flex items-center gap-1.5">
                            <Clock aria-hidden="true" className="size-4" />
                            {t('article.reading_time', {
                                minutes: article.readingMinutes,
                            })}
                        </span>
                    )}
                </div>
                <Heading
                    id={headingId}
                    className={cn(
                        'font-display leading-[1.18] font-extrabold break-words',
                        compact
                            ? 'text-[clamp(1.5rem,2.2vw,1.75rem)] tracking-[-0.02em]'
                            : 'text-[clamp(2rem,4vw,2.75rem)] tracking-[-0.025em]',
                    )}
                >
                    {article.title || t('preview.untitled')}
                </Heading>
                <div
                    className={cn(
                        'flex items-center',
                        compact ? 'gap-2.5' : 'gap-3',
                    )}
                >
                    <UserAvatar
                        name={author.name}
                        avatar={author.avatar}
                        color={author.color}
                        className={
                            compact
                                ? 'size-8 text-caption'
                                : 'size-11 text-meta'
                        }
                    />
                    <div
                        className={cn(
                            'flex min-w-0 flex-col',
                            compact && 'text-caption',
                        )}
                    >
                        {authorHref ? (
                            <Link
                                href={authorHref}
                                className="font-bold hover:underline"
                            >
                                {author.name}
                            </Link>
                        ) : (
                            <span className="font-bold">{author.name}</span>
                        )}
                        <span
                            className={cn(
                                'text-text-secondary',
                                !compact && 'text-caption',
                            )}
                        >
                            {byline}
                        </span>
                    </div>
                </div>
            </header>
        </div>
    );
}
