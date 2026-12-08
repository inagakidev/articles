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
 * que todas mostrem o artigo do mesmo jeito. Na leitura e na prévia, o
 * arranjo `band` põe a capa na largura da página e quem escreveu num cartão
 * ao lado do título (D119).
 */
export default function ArticleHeader({
    article,
    byline,
    meta,
    as: Heading = 'h1',
    headingId,
    size = 'page',
    linkAuthor = true,
    layout = 'stack',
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
    /**
     * `stack`: tudo numa coluna, na largura do texto. `band`: a capa na
     * largura da página e quem escreveu num cartão ao lado do título (D119).
     */
    layout?: 'stack' | 'band';
    className?: string;
}) {
    const { t } = useTranslation();
    const { author } = article;
    const compact = size === 'compact';
    const authorHref =
        linkAuthor && author.username
            ? profile({ username: author.username })
            : null;

    if (layout === 'band') {
        return (
            <BandHeader
                article={article}
                byline={byline}
                meta={meta}
                Heading={Heading}
                headingId={headingId}
                linkAuthor={linkAuthor}
                className={className}
            />
        );
    }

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

/**
 * O topo em faixa (D119, prancha "Página do artigo · B · Cabeçalho em
 * grade"): a capa larga e, abaixo, a categoria, o tempo e as datas sobre o
 * título, com quem escreveu num cartão ao lado (embaixo, no celular). A
 * partir de `sm`, a capa é uma faixa de 4:1 com no máximo 300 px de altura,
 * para o título e o começo do texto caberem na primeira tela (D137).
 */
function BandHeader({
    article,
    byline,
    meta,
    Heading,
    headingId,
    linkAuthor,
    className,
}: {
    article: ReadableArticle;
    byline: ReactNode;
    meta?: ReactNode;
    Heading: 'h1' | 'h2';
    headingId?: string;
    linkAuthor: boolean;
    className?: string;
}) {
    const { t } = useTranslation();
    const { author } = article;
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
                    sizes="(min-width: 79rem) 75rem, 100vw"
                    width={article.cover.width}
                    height={article.cover.height}
                    alt={article.cover.alt}
                    className="mb-8 aspect-video w-full rounded-card border border-border bg-surface-muted object-cover sm:mb-10 sm:aspect-[4/1] sm:max-h-75"
                />
            )}

            <header className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-14">
                <div className="flex min-w-0 flex-col gap-5">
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
                        <span
                            aria-hidden="true"
                            className="opacity-60 max-sm:hidden"
                        >
                            ·
                        </span>
                        <span className="max-sm:basis-full">{byline}</span>
                    </div>
                    <Heading
                        id={headingId}
                        className="font-display text-[clamp(2rem,4vw,3.125rem)] leading-[1.14] font-extrabold tracking-[-0.03em] text-balance break-words"
                    >
                        {article.title || t('preview.untitled')}
                    </Heading>
                </div>

                <div className="flex items-center gap-3 justify-self-start rounded-inner border border-border bg-bg px-5 py-4">
                    <UserAvatar
                        name={author.name}
                        avatar={author.avatar}
                        color={author.color}
                        className="size-12 text-label"
                    />
                    <div className="flex min-w-0 flex-col">
                        {authorHref ? (
                            <Link
                                href={authorHref}
                                className="font-display font-extrabold hover:underline"
                            >
                                {author.name}
                            </Link>
                        ) : (
                            <span className="font-display font-extrabold">
                                {author.name}
                            </span>
                        )}
                        {author.username && (
                            <span className="text-meta text-text-secondary">
                                @{author.username}
                            </span>
                        )}
                    </div>
                </div>
            </header>
        </div>
    );
}
