import { ChevronDown, Eye, ListTree, Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ArticleBody from '@/components/articles/article-body';
import ArticleView from '@/components/articles/article-view';
import Pill from '@/components/ui/pill';
import { Spinner } from '@/components/ui/spinner';
import UserAvatar from '@/components/ui/user-avatar';
import type { LivePreview as LivePreviewState } from '@/hooks/use-live-preview';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ReadableArticle } from '@/types';

type Device = 'desktop' | 'mobile';

/**
 * A prévia dentro do editor (D111). Lado a lado, é uma coluna estreita com
 * o artigo como vai ao ar (capa, categoria, título, autoria, sumário e o
 * texto do servidor), na largura de computador ou de celular, e o bloco em
 * que está o cursor fica marcado e à vista. Sozinha, é a página do artigo.
 */
export default function LivePreview({
    preview,
    saved,
    layout,
    currentBlock,
}: {
    preview: LivePreviewState;
    /** O artigo já foi salvo uma vez: antes disso não há prévia. */
    saved: boolean;
    layout: 'side' | 'full';
    /** Posição do bloco em que está o cursor do editor. */
    currentBlock: number | null;
}) {
    const { t } = useTranslation();
    const [device, setDevice] = useState<Device>('desktop');
    const { article } = preview;
    const byline = article
        ? `${t('preview.not_published')} · ${t('article.reading_time', { minutes: article.readingMinutes })}`
        : '';

    if (layout === 'full') {
        return (
            <section aria-label={t('editor.live_preview.label')}>
                {article ? (
                    <ArticleView article={article} byline={byline} />
                ) : (
                    <PreviewPlaceholder saved={saved} preview={preview} />
                )}
            </section>
        );
    }

    return (
        <section
            aria-label={t('editor.live_preview.label')}
            className="flex h-full min-h-0 flex-col rounded-tl-section border-t border-l border-border bg-surface-muted"
        >
            <div className="flex items-center gap-2 border-b border-border py-2.5 pr-3.5 pl-6">
                <Eye aria-hidden="true" className="size-4 text-primary-text" />
                <span className="text-meta font-bold">
                    {t('editor.mode.preview')}
                </span>
                <span className="truncate text-caption text-text-secondary">
                    {t('editor.live_preview.hint')}
                </span>
                {preview.loading && (
                    <Spinner
                        aria-label={t('editor.live_preview.updating')}
                        className="size-3.5 text-text-secondary"
                    />
                )}
                <div
                    role="radiogroup"
                    aria-label={t('editor.live_preview.device')}
                    className="ml-auto inline-flex shrink-0 gap-0.5 rounded-full bg-surface p-0.5"
                >
                    {(
                        [
                            ['desktop', Monitor, 'editor.live_preview.desktop'],
                            [
                                'mobile',
                                Smartphone,
                                'editor.live_preview.mobile',
                            ],
                        ] as const
                    ).map(([value, Icon, label]) => (
                        <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={device === value}
                            aria-label={t(label)}
                            title={t(label)}
                            onClick={() => setDevice(value)}
                            className="inline-flex size-8 items-center justify-center rounded-full text-text-secondary hover:text-text-primary aria-checked:bg-surface-selected aria-checked:text-text-on-selected"
                        >
                            <Icon aria-hidden="true" className="size-4" />
                        </button>
                    ))}
                </div>
            </div>
            <div className="min-h-0 flex-1 [scrollbar-gutter:stable] overflow-y-auto px-6 py-7">
                <div
                    className={cn(
                        'mx-auto w-full transition-[max-width] duration-(--duration-normal)',
                        device === 'desktop'
                            ? 'max-w-reading'
                            : 'max-w-97.5 rounded-inner border border-border bg-bg px-4 py-5 shadow-sm',
                    )}
                >
                    {article ? (
                        <SideArticle
                            article={article}
                            byline={byline}
                            currentBlock={currentBlock}
                        />
                    ) : (
                        <PreviewPlaceholder saved={saved} preview={preview} />
                    )}
                </div>
            </div>
        </section>
    );
}

function SideArticle({
    article,
    byline,
    currentBlock,
}: {
    article: ReadableArticle;
    byline: string;
    currentBlock: number | null;
}) {
    const { t, tc } = useTranslation();
    const body = useRef<HTMLDivElement>(null);

    // Marca o bloco do cursor e o traz à vista, sem rolar se já estiver
    useEffect(() => {
        const root = body.current;

        if (!root) {
            return;
        }

        root.querySelectorAll('.live-preview-current').forEach((element) =>
            element.classList.remove('live-preview-current'),
        );

        if (currentBlock === null) {
            return;
        }

        const block = root.querySelector<HTMLElement>(
            `[data-block="${currentBlock}"]`,
        );

        if (!block) {
            return;
        }

        block.classList.add('live-preview-current');
        block.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    }, [currentBlock, article.html]);

    return (
        <article lang={article.language?.replace('_', '-') ?? undefined}>
            {article.cover && (
                <img
                    src={article.cover.src}
                    srcSet={article.cover.srcset || undefined}
                    sizes="40rem"
                    width={article.cover.width}
                    height={article.cover.height}
                    alt={article.cover.alt}
                    className="mb-5 aspect-video w-full rounded-card bg-surface object-cover"
                />
            )}
            <header className="flex flex-col gap-3">
                {article.category && (
                    <Pill tone={article.category.color} className="self-start">
                        {article.category.name}
                    </Pill>
                )}
                <h2 className="font-display text-[clamp(1.5rem,2.2vw,1.75rem)] leading-[1.18] font-extrabold tracking-[-0.02em] break-words">
                    {article.title || t('preview.untitled')}
                </h2>
                <div className="flex items-center gap-2.5">
                    <UserAvatar
                        name={article.author.name}
                        avatar={article.author.avatar}
                        className="size-8 text-caption"
                    />
                    <div className="flex min-w-0 flex-col text-caption">
                        <span className="font-bold">{article.author.name}</span>
                        <span className="text-text-secondary">{byline}</span>
                    </div>
                </div>
            </header>

            {article.toc.length > 0 && (
                <details className="group mt-4 rounded-inner border border-border bg-surface">
                    <summary className="flex h-11 cursor-pointer list-none items-center gap-2.5 px-3.5 text-meta font-bold [&::-webkit-details-marker]:hidden">
                        <ListTree
                            aria-hidden="true"
                            className="size-4 text-primary-text"
                        />
                        {t('editor.live_preview.toc')}
                        <span className="ml-auto font-normal text-text-secondary">
                            {tc(
                                'editor.live_preview.sections',
                                article.toc.length,
                            )}
                        </span>
                        <ChevronDown
                            aria-hidden="true"
                            className="size-4 text-primary-text transition-transform group-open:rotate-180"
                        />
                    </summary>
                    <ol className="flex flex-col gap-0.5 px-3.5 pb-3">
                        {article.toc.map((item) => (
                            <li
                                key={item.id}
                                className={cn(item.level === 3 && 'pl-3.5')}
                            >
                                <a
                                    href={`#${item.id}`}
                                    onClick={(event) => {
                                        // Rola só a prévia, sem mudar o endereço
                                        event.preventDefault();
                                        body.current
                                            ?.querySelector(
                                                `#${CSS.escape(item.id)}`,
                                            )
                                            ?.scrollIntoView({
                                                block: 'start',
                                                behavior: 'smooth',
                                            });
                                    }}
                                    className="block rounded-md py-1 text-meta text-text-secondary hover:text-text-primary"
                                >
                                    {item.text}
                                </a>
                            </li>
                        ))}
                    </ol>
                </details>
            )}

            <div ref={body} className="mt-6">
                {article.html ? (
                    <ArticleBody html={article.html} lang={article.language} />
                ) : (
                    <p className="text-text-secondary">{t('preview.empty')}</p>
                )}
            </div>

            {article.tags.length > 0 && (
                <ul
                    aria-label={t('article.tags')}
                    className="mt-8 flex flex-wrap gap-2"
                >
                    {article.tags.map((tag) => (
                        <li
                            key={tag}
                            className="rounded-full bg-surface px-3 py-1 font-mono text-caption font-bold"
                        >
                            #{tag}
                        </li>
                    ))}
                </ul>
            )}
        </article>
    );
}

function PreviewPlaceholder({
    saved,
    preview,
}: {
    saved: boolean;
    preview: LivePreviewState;
}) {
    const { t } = useTranslation();

    if (saved && preview.loading) {
        return (
            <p className="flex items-center gap-2 py-10 text-meta text-text-secondary">
                <Spinner className="size-4" />
                {t('editor.live_preview.loading')}
            </p>
        );
    }

    return (
        <p className="mx-auto max-w-reading py-10 text-meta text-text-secondary">
            {t(
                saved && preview.failed
                    ? 'editor.live_preview.failed'
                    : 'editor.live_preview.empty',
            )}
        </p>
    );
}
