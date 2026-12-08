import { Head, Link } from '@inertiajs/react';
import { LayoutGrid, PenLine, SlidersHorizontal, Sparkles } from 'lucide-react';
import ArticleCard from '@/components/articles/article-card';
import {
    filterUrl,
    NO_FILTERS,
    useFilterBar,
} from '@/components/search/filter-bar';
import type {
    SearchOptions,
    SearchQuery,
} from '@/components/search/search-filters';
import ActionRow from '@/components/ui/action-row';
import { Button } from '@/components/ui/button';
import EmptyState from '@/components/ui/empty-state';
import Mascot from '@/components/ui/mascot';
import Pagination from '@/components/ui/pagination';
import { pastelTones } from '@/components/ui/pill';
import StatusBadge from '@/components/articles/status-badge';
import type { ArticleStatus } from '@/components/articles/status-badge';
import { useWriteHref } from '@/hooks/use-write-href';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ArticleSummary, CategorySummary } from '@/types';

type Category = CategorySummary & { slug: string };

type Props = {
    categories: Category[];
    /** Os filtros, no mesmo formato da busca (D85). */
    query: SearchQuery;
    filterCount: number;
    options: SearchOptions;
    articles: {
        data: ArticleSummary[];
        currentPage: number;
        lastPage: number;
        total: number;
        from: number | null;
        to: number | null;
    };
};

const steps: {
    title: TranslationKey;
    text: TranslationKey;
    status: ArticleStatus;
}[] = [
    {
        title: 'listing.steps.write',
        text: 'listing.steps.write_text',
        status: 'draft',
    },
    {
        title: 'listing.steps.review',
        text: 'listing.steps.review_text',
        status: 'review',
    },
    {
        title: 'listing.steps.publish',
        text: 'listing.steps.publish_text',
        status: 'published',
    },
];

/** Leva à mesma listagem com os filtros e a página, voltando aos cartões. */
function pageUrl(query: SearchQuery, page = 1): string {
    return `${filterUrl('articles', query, page)}#artigos`;
}

/**
 * Listagem pública em `/artigos` (prancha "Home", RF-002, RF-133): a
 * abertura, os artigos visíveis com os mesmos filtros e ordem da busca
 * (D85), as categorias em chips e como publicar.
 */
export default function ArticlesIndex({
    categories,
    query,
    filterCount,
    options,
    articles,
}: Props) {
    const { t, tc } = useTranslation();
    const category = query.categoria;
    const active = categories.find((item) => item.slug === category) ?? null;
    // Sem nenhum artigo no site, o convite do estado vazio basta (D136)
    const siteEmpty =
        articles.total === 0 && filterCount === 0 && active === null;
    const bar = useFilterBar({
        page: 'articles',
        query,
        options,
        filterCount,
        total: articles.total,
    });

    return (
        <>
            <Head title={active ? active.name : t('listing.title')} />
            <Hero withWrite={!siteEmpty} />

            <section
                id="artigos"
                aria-labelledby="artigos-title"
                className={cn(
                    'mx-auto mt-7 flex w-full max-w-page scroll-mt-6 flex-col gap-6 px-4 sm:mt-10 sm:px-8',
                    siteEmpty && 'mb-14',
                )}
            >
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <h2
                        id="artigos-title"
                        className="font-display text-[2rem]/10 font-extrabold tracking-[-0.02em]"
                    >
                        {active
                            ? t('listing.in_category', {
                                  category: active.name,
                              })
                            : t('listing.title')}
                    </h2>
                    {bar.controls}
                </div>

                {categories.length > 0 && (
                    <nav
                        id="categorias"
                        aria-label={t('listing.categories')}
                        className="flex scroll-mt-24 [scrollbar-width:none] flex-wrap gap-2 max-sm:-mx-4 max-sm:scroll-px-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4"
                    >
                        <CategoryChip
                            href={pageUrl({ ...query, categoria: null })}
                            current={category === null}
                        >
                            <LayoutGrid aria-hidden="true" className="size-4" />
                            {t('listing.all')}
                        </CategoryChip>
                        {categories.map((item) => (
                            <CategoryChip
                                key={item.slug}
                                href={pageUrl({
                                    ...query,
                                    categoria: item.slug,
                                })}
                                current={item.slug === category}
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'size-2.5 rounded-full ring-1 ring-text-primary/15 ring-inset',
                                        pastelTones[item.color],
                                    )}
                                />
                                {item.name}
                            </CategoryChip>
                        ))}
                    </nav>
                )}

                {bar.panel}

                {articles.total === 0 ? (
                    <Empty
                        category={active}
                        filtered={filterCount > 0}
                        clearHref={pageUrl({ ...query, ...NO_FILTERS })}
                    />
                ) : (
                    <>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-6">
                            {articles.data.map((article) => (
                                <ArticleCard
                                    key={article.url}
                                    article={article}
                                />
                            ))}
                        </div>
                        <p
                            role="status"
                            className="-mb-2 text-center text-meta text-text-secondary"
                        >
                            {tc('listing.showing', articles.total, {
                                first: articles.from ?? 0,
                                last: articles.to ?? 0,
                            })}
                        </p>
                        <Pagination
                            current={articles.currentPage}
                            last={articles.lastPage}
                            href={(page) => pageUrl(query, page)}
                        />
                    </>
                )}
            </section>

            {!siteEmpty && <Steps />}
        </>
    );
}

/**
 * Abertura da listagem (D116, encurtada na D136): o que é e a chamada para
 * escrever, centralizados, sem o leque de categorias, para os artigos
 * aparecerem já na primeira tela.
 */
function Hero({ withWrite }: { withWrite: boolean }) {
    const { t } = useTranslation();
    const writeHref = useWriteHref();

    return (
        <section
            aria-labelledby="listing-hero-title"
            className="relative mx-auto w-full max-w-page px-4 pt-6 sm:px-8 sm:pt-10"
        >
            <div
                aria-hidden="true"
                className="dot-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_75%_at_50%_40%,#000_30%,transparent_80%)]"
            />
            <div className="mx-auto flex max-w-250 flex-col items-center gap-3.5 text-center">
                <span className="inline-flex h-9 items-center gap-2.5 rounded-full bg-surface px-3.5 ring-1 ring-pastel-lavender ring-inset dark:bg-bg dark:ring-border">
                    <Sparkles
                        aria-hidden="true"
                        className="size-[18px] text-primary-text"
                    />
                    <span className="shiny-text text-meta font-extrabold">
                        {t('listing.hero.badge')}
                    </span>
                </span>
                <h1
                    id="listing-hero-title"
                    className="max-w-215 font-display text-[clamp(1.875rem,4vw,2.75rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance"
                >
                    {t('listing.hero.title_before')}{' '}
                    <span className="highlight-mark">
                        {t('listing.hero.title_mark')}
                    </span>{' '}
                    {t('listing.hero.title_after')}
                </h1>
                <p className="max-w-140 text-[1.0625rem]/7 text-text-secondary">
                    {t('listing.hero.lead')}
                </p>
                {withWrite && (
                    <ActionRow align="center" className="mt-1">
                        <Button
                            asChild
                            size="xl"
                            variant="secondary"
                            className="border border-pastel-lavender dark:border-border"
                        >
                            <Link href={writeHref}>
                                <PenLine
                                    aria-hidden="true"
                                    className="size-[18px]"
                                />
                                {t('landing.cta.write')}
                            </Link>
                        </Button>
                    </ActionRow>
                )}
            </div>
        </section>
    );
}

function CategoryChip({
    href,
    current,
    children,
}: {
    href: string;
    current: boolean;
    children: React.ReactNode;
}) {
    return (
        <Link
            href={href}
            preserveScroll
            aria-current={current ? 'true' : undefined}
            className={cn(
                'inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-meta',
                current
                    ? 'bg-surface-selected font-bold text-text-on-selected ring-2 ring-primary ring-inset'
                    : 'bg-surface font-semibold ring-1 ring-border ring-inset hover:bg-surface-hover',
            )}
        >
            {children}
        </Link>
    );
}

/** Nada para ler ainda, no site todo ou com os filtros escolhidos. */
function Empty({
    category,
    filtered,
    clearHref,
}: {
    category: Category | null;
    filtered: boolean;
    clearHref: string;
}) {
    const { t } = useTranslation();
    const writeHref = useWriteHref();

    if (filtered && !category) {
        return (
            <EmptyState
                Icon={SlidersHorizontal}
                title={t('search.empty.title_filters')}
                text={t('listing.empty_filters.text')}
                action={
                    <Button asChild variant="outline" size="md">
                        <Link href={clearHref}>
                            {t('search.filters.clear')}
                        </Link>
                    </Button>
                }
            />
        );
    }

    if (category) {
        return (
            <EmptyState
                Icon={LayoutGrid}
                title={t('listing.empty_category.title', {
                    category: category.name,
                })}
                text={t('listing.empty_category.text')}
                action={
                    <Button asChild variant="outline" size="md">
                        <Link href={clearHref}>
                            {t('listing.empty_category.all')}
                        </Link>
                    </Button>
                }
            />
        );
    }

    return (
        <div className="mx-auto flex max-w-180 flex-wrap items-center justify-center gap-x-8 gap-y-5 rounded-card border border-dashed border-pastel-lavender bg-surface-muted p-[clamp(24px,4vw,40px)] text-center sm:text-left dark:border-border">
            <Mascot art="escrevendo" size={140} float grounded />
            <div className="flex min-w-0 flex-[1_1_280px] flex-col items-center gap-3 sm:items-start">
                <h3 className="text-h3 font-extrabold">
                    {t('landing.community.empty.title')}
                </h3>
                <p className="text-body text-text-secondary">
                    {t('landing.community.empty.text')}
                </p>
                <Button asChild size="md" className="mt-1 shadow-primary">
                    <Link href={writeHref}>
                        <PenLine aria-hidden="true" className="size-[18px]" />
                        {t('landing.cta.write')}
                    </Link>
                </Button>
            </div>
        </div>
    );
}

/**
 * "Publicar aqui leva três passos", com os estados que o autor vai ver. Sem
 * mascote: ele já aparece no estado vazio e no resto do site (D136).
 */
function Steps() {
    const { t } = useTranslation();
    const writeHref = useWriteHref();

    return (
        <section
            aria-labelledby="publicar-title"
            className="mx-auto my-14 w-full max-w-page px-4 sm:px-8"
        >
            <div className="rounded-section border border-border bg-surface p-[clamp(20px,3vw,32px)]">
                <div className="flex min-w-0 flex-col gap-5">
                    <h2
                        id="publicar-title"
                        className="font-display text-[2rem]/10 font-extrabold tracking-[-0.02em]"
                    >
                        {t('listing.steps.title')}
                    </h2>
                    <ol className="flex flex-wrap gap-4">
                        {steps.map((item, number) => (
                            <li
                                key={item.title}
                                className="lift-card flex flex-[1_1_220px] flex-col gap-2.5 rounded-2xl border border-border bg-surface p-5"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span
                                        aria-hidden="true"
                                        className="inline-flex size-7 items-center justify-center rounded-lg bg-surface-selected font-display text-meta font-extrabold text-text-on-selected"
                                    >
                                        {number + 1}
                                    </span>
                                    <strong className="font-display text-[1.125rem]">
                                        {t(item.title)}
                                    </strong>
                                </div>
                                <StatusBadge status={item.status} />
                                <p className="text-label leading-[1.4375rem] text-text-secondary">
                                    {t(item.text)}
                                </p>
                            </li>
                        ))}
                    </ol>
                    <div>
                        <Button asChild size="xl" className="shadow-primary">
                            <Link href={writeHref}>
                                <PenLine
                                    aria-hidden="true"
                                    className="size-[18px]"
                                />
                                {t('landing.cta.write')}
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
