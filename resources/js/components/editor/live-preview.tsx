import { ChevronDown, Eye, ListTree, Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ArticleBody from '@/components/articles/article-body';
import ArticleHeader from '@/components/articles/article-header';
import ArticleTags from '@/components/articles/article-tags';
import ArticleView from '@/components/articles/article-view';
import SegmentedControl from '@/components/ui/segmented-control';
import { Spinner } from '@/components/ui/spinner';
import type { LivePreview as LivePreviewState } from '@/hooks/use-live-preview';
import { useTranslation } from '@/lib/i18n';
import { scrollToElement } from '@/lib/scroll';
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
    // O tempo de leitura já aparece ao lado da categoria
    const byline = t('preview.not_published');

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
                {/* Os salvamentos já são anunciados; daqui, só quando a prévia
                    deixa de acompanhar o texto (WCAG 4.1.3) */}
                <span role="status" className="sr-only">
                    {saved && preview.failed && article
                        ? t('editor.live_preview.failed')
                        : ''}
                </span>
                {preview.loading && (
                    <Spinner
                        aria-label={t('editor.live_preview.updating')}
                        className="size-3.5 text-text-secondary"
                    />
                )}
                <SegmentedControl<Device>
                    name="preview-device"
                    label={t('editor.live_preview.device')}
                    value={device}
                    options={[
                        {
                            value: 'desktop',
                            label: t('editor.live_preview.desktop'),
                            Icon: Monitor,
                        },
                        {
                            value: 'mobile',
                            label: t('editor.live_preview.mobile'),
                            Icon: Smartphone,
                        },
                    ]}
                    onChange={setDevice}
                    iconOnly
                    className="ml-auto shrink-0 flex-nowrap"
                />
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
        // Desliza só sem "reduzir movimento" (DESIGN §9, WCAG 2.3.3)
        scrollToElement(block, 'nearest');
    }, [currentBlock, article.html]);

    return (
        <article lang={article.language?.replace('_', '-') ?? undefined}>
            <ArticleHeader
                article={article}
                byline={byline}
                as="h2"
                size="compact"
                linkAuthor={false}
            />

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
                                        scrollToElement(
                                            body.current?.querySelector(
                                                `#${CSS.escape(item.id)}`,
                                            ) ?? null,
                                        );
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

            <ArticleTags
                tags={article.tags}
                linked={false}
                tone="surface"
                className="mt-8"
            />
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
