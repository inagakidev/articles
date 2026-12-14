import { Head, Link } from '@inertiajs/react';
import { Info, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';
import ArticleCard from '@/components/articles/article-card';
import {
    applyFilters,
    filterUrl,
    NO_FILTERS,
    useFilterBar,
} from '@/components/search/filter-bar';
import type {
    SearchOptions,
    SearchQuery,
} from '@/components/search/search-filters';
import { highlightTerms } from '@/components/search/highlight';
import SearchForm from '@/components/search/search-form';
import ActionRow from '@/components/ui/action-row';
import { Button } from '@/components/ui/button';
import Mascot from '@/components/ui/mascot';
import MascotStage from '@/components/ui/mascot-stage';
import Pagination from '@/components/ui/pagination';
import { pastelTones } from '@/components/ui/pill';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as articles } from '@/routes/articles';
import type { ArticleSummary } from '@/types';

type Props = {
    query: SearchQuery;
    filterCount: number;
    /** A busca tem termo curto (Go, JS, UI), que o índice não pega (D85). */
    shortTerms: boolean;
    results: {
        data: ArticleSummary[];
        currentPage: number;
        lastPage: number;
        total: number;
    };
    /** Sem resultado: os mais recentes da categoria escolhida, ou de todas. */
    suggested: ArticleSummary[];
    options: SearchOptions;
    /** Nome da categoria filtrada. */
    category: string | null;
};

/** Tags mais usadas oferecidas como atalho na busca sem termo. */
const SHORTCUT_TAGS = 8;

/**
 * Busca (pranchas "Busca com filtros" e "Busca sem resultados", RF-130 a
 * RF-136): termo, filtros que já buscam ao mudar, filtros ativos que se
 * removem um a um e, sem resultado, dicas e sugestões. Sem termo nem
 * filtro, a busca abre com o campo pronto e atalhos por categoria e tag; os
 * resultados viram linhas compactas no celular, com o termo marcado (D138).
 */
export default function SearchPage({
    query,
    filterCount,
    shortTerms,
    results,
    suggested,
    options,
    category,
}: Props) {
    const { t, tc } = useTranslation();
    const bar = useFilterBar({
        page: 'search',
        query,
        options,
        filterCount,
        total: results.total,
    });

    const blank = query.q === '' && filterCount === 0;
    const terms = highlightTerms(query.q);
    const list = (
        <>
            {shortTerms && <ShortTermsNotice />}
            <h2 className="sr-only">{t('search.results')}</h2>
            <ResultGrid items={results.data} terms={terms} />
            <Pagination
                current={results.currentPage}
                last={results.lastPage}
                href={(page) => filterUrl('search', query, page)}
            />
        </>
    );

    return (
        <>
            <Head
                title={
                    query.q
                        ? t('search.page_title', { q: query.q })
                        : t('search.title')
                }
            />

            <div className="mx-auto flex w-full max-w-page flex-col gap-5 px-4 pt-6 pb-24 sm:px-8 md:pt-8">
                <SearchForm
                    id="busca-pagina"
                    initial={query.q}
                    size="lg"
                    autoFocus={blank}
                    className="lg:hidden"
                />

                {blank ? (
                    <>
                        <h1 className="font-display text-[1.875rem]/[2.375rem] font-extrabold tracking-[-0.02em]">
                            {t('search.title')}
                        </h1>
                        <Shortcuts query={query} options={options} />
                        {results.total > 0 && (
                            <>
                                <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                                    <h2 className="font-display text-h3 font-extrabold">
                                        {tc('search.count', results.total)}
                                    </h2>
                                    {bar.controls}
                                </div>
                                {bar.panel}
                                {list}
                            </>
                        )}
                    </>
                ) : results.total > 0 ? (
                    <>
                        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                            <h1 className="font-display text-[1.75rem]/9 font-extrabold tracking-[-0.02em] sm:text-[1.875rem]/[2.375rem]">
                                {heading(query.q, results.total, tc)}
                            </h1>
                            {bar.controls}
                        </div>
                        {bar.panel}
                        {list}
                    </>
                ) : (
                    <NoResults
                        query={query}
                        category={category}
                        filterCount={filterCount}
                        shortTerms={shortTerms}
                        suggested={suggested}
                        filtersToggle={bar.toggle}
                        filtersPanel={bar.panel}
                        onAllCategories={() =>
                            applyFilters('search', query, { categoria: null })
                        }
                        onClearFilters={() =>
                            applyFilters('search', query, NO_FILTERS)
                        }
                    />
                )}
            </div>
        </>
    );
}

/** Os resultados: cartões, que viram linhas compactas no celular (D138). */
function ResultGrid({
    items,
    terms = [],
}: {
    items: ArticleSummary[];
    terms?: string[];
}) {
    return (
        <div className="grid gap-x-6 sm:grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] sm:gap-y-6">
            {items.map((article) => (
                <ArticleCard
                    key={article.url}
                    article={article}
                    highlight={terms}
                    compact
                />
            ))}
        </div>
    );
}

/**
 * Por onde começar quando ainda não há termo (D138): as categorias e as tags
 * mais usadas, cada uma levando à busca já filtrada.
 */
function Shortcuts({
    query,
    options,
}: {
    query: SearchQuery;
    options: SearchOptions;
}) {
    const { t } = useTranslation();
    const tags = options.tags.slice(0, SHORTCUT_TAGS);

    return (
        <>
            {options.categories.length > 0 && (
                <ShortcutGroup title={t('search.shortcuts.categories')}>
                    {options.categories.map((item) => (
                        <ShortcutChip
                            key={item.slug}
                            href={filterUrl('search', {
                                ...query,
                                categoria: item.slug,
                            })}
                        >
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'size-2.5 rounded-full ring-1 ring-text-primary/15 ring-inset',
                                    pastelTones[item.color],
                                )}
                            />
                            {item.name}
                        </ShortcutChip>
                    ))}
                </ShortcutGroup>
            )}
            {tags.length > 0 && (
                <ShortcutGroup title={t('search.shortcuts.tags')}>
                    {tags.map((tag) => (
                        <ShortcutChip
                            key={tag}
                            href={filterUrl('search', {
                                ...query,
                                tags: [tag],
                            })}
                        >
                            #{tag}
                        </ShortcutChip>
                    ))}
                </ShortcutGroup>
            )}
        </>
    );
}

function ShortcutGroup({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <nav aria-label={title} className="flex flex-col gap-2.5">
            <h2 className="text-meta font-bold text-text-secondary">{title}</h2>
            {/* No celular, numa linha que desliza, como os chips da listagem (D136) */}
            <div className="flex [scrollbar-width:none] flex-wrap gap-2 max-sm:-mx-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4">
                {children}
            </div>
        </nav>
    );
}

function ShortcutChip({
    href,
    children,
}: {
    href: string;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-surface px-4 text-label font-semibold ring-1 ring-border ring-inset hover:bg-surface-hover"
        >
            {children}
        </Link>
    );
}

function heading(
    q: string,
    total: number,
    tc: ReturnType<typeof useTranslation>['tc'],
): string {
    if (!q) {
        return tc('search.count', total);
    }

    return tc('search.results_for', total, { q });
}

/**
 * Termos com menos de 3 letras só acham título, categoria e tag (D85). Uma
 * linha, sem caixa, para não empurrar os resultados (D138).
 */
function ShortTermsNotice() {
    const { t } = useTranslation();

    return (
        <p
            role="status"
            className="flex items-start gap-2 text-meta text-text-secondary"
        >
            <Info
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary-text"
            />
            <span>
                <strong className="font-bold text-text-primary">
                    {t('search.short_terms.title')}:
                </strong>{' '}
                {t('search.short_terms.text')}
            </span>
        </p>
    );
}

const ripples = [220, 290, 360];

/**
 * "Nenhum artigo encontrado": dicas, saídas e os mais recentes. A saída
 * principal segue os filtros (D127): com vários, limpar todos; só com a
 * categoria, buscar em todas; sem filtro, ver todos os artigos. O botão dos
 * filtros fica junto das saídas, sem a faixa "Buscando…", que repetia o
 * campo (D138).
 */
function NoResults({
    query,
    category,
    filterCount,
    shortTerms,
    suggested,
    filtersToggle,
    filtersPanel,
    onAllCategories,
    onClearFilters,
}: {
    query: SearchQuery;
    category: string | null;
    filterCount: number;
    shortTerms: boolean;
    suggested: ArticleSummary[];
    filtersToggle: ReactNode;
    filtersPanel: ReactNode;
    onAllCategories: () => void;
    onClearFilters: () => void;
}) {
    const { t } = useTranslation();
    const manyFilters = filterCount > 1;
    const onlyCategory = !manyFilters && category !== null;
    const tips = [
        t('search.empty.tip_spelling'),
        t('search.empty.tip_general'),
        ...(manyFilters ? [t('search.empty.tip_filters')] : []),
        ...(onlyCategory ? [t('search.empty.tip_category')] : []),
    ];

    return (
        <>
            {/* No celular, menos respiro em volta do mascote: o título e as dicas sobem (D127) */}
            <section className="flex flex-wrap items-center justify-center gap-x-14 gap-y-4 sm:gap-y-6 sm:py-6">
                <MascotStage
                    ripples={ripples}
                    hideRipplesOnMobile
                    className="sm:p-6"
                >
                    <Mascot
                        art="pensativo"
                        size={200}
                        float
                        className="relative max-w-[50vw]"
                    />
                </MascotStage>
                <div className="flex flex-[0_1_520px] flex-col items-start gap-4">
                    <h1 className="font-display text-[2rem]/10 font-extrabold tracking-[-0.02em]">
                        {query.q
                            ? t('search.empty.title', { q: query.q })
                            : t('search.empty.title_filters')}
                    </h1>
                    <ul className="flex flex-col gap-2">
                        {tips.map((tip) => (
                            <li
                                key={tip}
                                className="flex items-start gap-2 text-label text-text-secondary"
                            >
                                <Lightbulb
                                    aria-hidden="true"
                                    className="mt-0.5 size-[18px] shrink-0 text-primary-text"
                                />
                                {tip}
                            </li>
                        ))}
                    </ul>
                    <ActionRow>
                        {manyFilters && (
                            <Button
                                type="button"
                                size="md"
                                onClick={onClearFilters}
                            >
                                {t('search.empty.clear_filters')}
                            </Button>
                        )}
                        {onlyCategory && (
                            <Button
                                type="button"
                                size="md"
                                onClick={onAllCategories}
                            >
                                {t('search.empty.all_categories')}
                            </Button>
                        )}
                        <Button
                            asChild
                            size="md"
                            variant={filterCount > 0 ? 'outline' : 'default'}
                        >
                            <Link href={articles()}>
                                {t('search.empty.all_articles')}
                            </Link>
                        </Button>
                        {filtersToggle}
                    </ActionRow>
                    {/* Só quando a busca tem termo curto, como nos resultados */}
                    {shortTerms && <ShortTermsNotice />}
                </div>
            </section>

            {filtersPanel}

            {suggested.length > 0 && (
                <section
                    aria-labelledby="sugestoes"
                    className="flex flex-col gap-2 sm:gap-5"
                >
                    <h2
                        id="sugestoes"
                        className="font-display text-h3 font-extrabold"
                    >
                        {category
                            ? t('search.empty.recent_in', { category })
                            : t('search.empty.recent')}
                    </h2>
                    <ResultGrid items={suggested} />
                </section>
            )}
        </>
    );
}
