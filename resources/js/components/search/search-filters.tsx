import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import ChoiceChips from '@/components/ui/choice-chips';
import { useTranslation } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import type { PastelTone } from '@/types';
import NativeSelect from '@/components/ui/native-select';

/** Os parâmetros da busca, como estão no endereço. */
export type SearchQuery = {
    q: string;
    categoria: string | null;
    autor: string | null;
    idioma: string | null;
    tags: string[];
    periodo: 'mes' | 'semestre' | 'ano' | null;
    /** "Mais curtidos" é o padrão (RF-132). */
    ordem: 'curtidos' | 'recentes' | 'antigos';
    /** Dias das curtidas contadas, ou "sempre" (RF-134). */
    popularidade: '7' | '30' | '90' | 'sempre';
};

export type SearchOptions = {
    categories: { slug: string; name: string; color: PastelTone }[];
    languages: Locale[];
    tags: string[];
};

/** Tags que dá para combinar de uma vez (`SearchRequest::MAX_TAGS`). */
export const MAX_TAGS = 5;

/** Espera antes de buscar enquanto a pessoa digita o autor. */
const AUTHOR_DELAY = 400;

/** O campo do autor, na mesma pílula dos selects ao lado (D76, D113). */
const authorClass =
    'h-11 w-full rounded-full border border-border-strong bg-surface px-4 text-[0.9375rem] text-text-primary placeholder:text-text-secondary';

/**
 * Os filtros da busca (RF-131, prancha "Busca com filtros"): categoria,
 * autor, idioma, tags, popularidade (o período das curtidas em "mais
 * curtidos") e período da primeira publicação. Cada mudança já busca.
 */
export default function SearchFilters({
    query,
    options,
    onChange,
    idPrefix,
}: {
    query: SearchQuery;
    options: SearchOptions;
    onChange: (changes: Partial<SearchQuery>) => void;
    /** Os filtros aparecem no painel e na folha do celular, com ids próprios. */
    idPrefix: string;
}) {
    const { t } = useTranslation();
    const [author, setAuthor] = useState(query.autor ?? '');
    const authorTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(authorTimer.current), []);

    function typeAuthor(value: string) {
        setAuthor(value);
        clearTimeout(authorTimer.current);
        authorTimer.current = setTimeout(
            () => onChange({ autor: value.trim() || null }),
            AUTHOR_DELAY,
        );
    }

    return (
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-3">
            <Field legend={t('search.filters.category')}>
                <NativeSelect
                    aria-label={t('search.filters.category')}
                    value={query.categoria ?? ''}
                    onChange={(event) =>
                        onChange({ categoria: event.target.value || null })
                    }
                    size="md"
                    className="w-full"
                >
                    <option value="">
                        {t('search.filters.all_categories')}
                    </option>
                    {options.categories.map((category) => (
                        <option key={category.slug} value={category.slug}>
                            {category.name}
                        </option>
                    ))}
                </NativeSelect>
            </Field>

            <Field legend={t('search.filters.author')}>
                <input
                    id={`${idPrefix}-autor`}
                    aria-label={t('search.filters.author')}
                    value={author}
                    onChange={(event) => typeAuthor(event.target.value)}
                    placeholder={t('search.filters.author_placeholder')}
                    maxLength={60}
                    autoComplete="off"
                    className={authorClass}
                />
            </Field>

            <Field legend={t('search.filters.language')}>
                <NativeSelect
                    aria-label={t('search.filters.language')}
                    value={query.idioma ?? ''}
                    onChange={(event) =>
                        onChange({ idioma: event.target.value || null })
                    }
                    size="md"
                    className="w-full"
                >
                    <option value="">
                        {t('search.filters.all_languages')}
                    </option>
                    {options.languages.map((language) => (
                        <option key={language} value={language}>
                            {t(`search.filters.languages.${language}`)}
                        </option>
                    ))}
                </NativeSelect>
            </Field>

            <Field legend={t('search.filters.tags')}>
                <TagPicker
                    id={`${idPrefix}-tag`}
                    tags={query.tags}
                    suggestions={options.tags}
                    onChange={(tags) => onChange({ tags })}
                />
            </Field>

            {/* As curtidas só contam na ordem "Mais curtidos" (D138) */}
            {query.ordem === 'curtidos' && (
                <Field legend={t('search.filters.popularity')}>
                    <ChoiceChips
                        name={`${idPrefix}-popularidade`}
                        value={query.popularidade}
                        onChange={(value) => onChange({ popularidade: value })}
                        options={(['7', '30', '90'] as const)
                            .map((days) => ({
                                value: days as SearchQuery['popularidade'],
                                label: t('search.filters.days', { days }),
                            }))
                            .concat({
                                value: 'sempre',
                                label: t('search.filters.always'),
                            })}
                    />
                </Field>
            )}

            <Field legend={t('search.filters.period')}>
                <ChoiceChips
                    name={`${idPrefix}-periodo`}
                    value={query.periodo ?? 'qualquer'}
                    onChange={(value) =>
                        onChange({
                            periodo:
                                value === 'qualquer'
                                    ? null
                                    : (value as SearchQuery['periodo']),
                        })
                    }
                    options={[
                        {
                            value: 'qualquer',
                            label: t('search.filters.any_date'),
                        },
                        { value: 'mes', label: t('search.filters.last_month') },
                        {
                            value: 'semestre',
                            label: t('search.filters.last_semester'),
                        },
                        { value: 'ano', label: t('search.filters.last_year') },
                    ]}
                />
            </Field>
        </div>
    );
}

function Field({
    legend,
    className,
    children,
}: {
    legend: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <fieldset className={`flex min-w-0 flex-col gap-2 ${className ?? ''}`}>
            <legend className="mb-2 text-meta font-bold">{legend}</legend>
            {children}
        </fieldset>
    );
}

/** Tags mais usadas que aparecem prontas para escolher, antes do "+ Tag". */
const QUICK_TAGS = 6;

/**
 * As tags escolhidas, cada uma com "Remover", as mais usadas prontas para
 * escolher (D138) e o "+ Tag", com as outras como sugestão.
 */
function TagPicker({
    id,
    tags,
    suggestions,
    onChange,
}: {
    id: string;
    tags: string[];
    suggestions: string[];
    onChange: (tags: string[]) => void;
}) {
    const { t } = useTranslation();
    const [adding, setAdding] = useState(false);
    const [draft, setDraft] = useState('');

    function add() {
        const tag = draft.trim().toLowerCase().replace(/^#/, '');
        setDraft('');
        setAdding(false);

        if (tag !== '' && !tags.includes(tag) && tags.length < MAX_TAGS) {
            onChange([...tags, tag]);
        }
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Enter') {
            event.preventDefault();
            add();
        } else if (event.key === 'Escape') {
            setDraft('');
            setAdding(false);
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {tags.map((tag) => (
                <span
                    key={tag}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-surface-muted pr-1.5 pl-3 text-meta font-bold ring-1 ring-pastel-lavender ring-inset dark:ring-border"
                >
                    {tag}
                    <button
                        type="button"
                        aria-label={t('search.filters.remove_tag', { tag })}
                        onClick={() =>
                            onChange(tags.filter((item) => item !== tag))
                        }
                        className="touch-target relative inline-flex size-6 items-center justify-center rounded-full hover:bg-surface-hover"
                    >
                        <X aria-hidden="true" className="size-3.5" />
                    </button>
                </span>
            ))}
            {tags.length < MAX_TAGS &&
                suggestions
                    .filter((tag) => !tags.includes(tag))
                    .slice(0, QUICK_TAGS)
                    .map((tag) => (
                        <button
                            key={tag}
                            type="button"
                            onClick={() => onChange([...tags, tag])}
                            className="touch-target relative h-8 rounded-full px-3 text-meta font-bold ring-1 ring-border-strong ring-inset hover:bg-surface-hover"
                        >
                            #{tag}
                        </button>
                    ))}
            {adding ? (
                <>
                    <input
                        id={id}
                        autoFocus
                        aria-label={t('search.filters.tag_input')}
                        list={`${id}-sugestoes`}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={onKeyDown}
                        onBlur={add}
                        maxLength={40}
                        className="h-8 w-36 rounded-full border border-border-strong bg-surface px-3 text-meta"
                    />
                    <datalist id={`${id}-sugestoes`}>
                        {suggestions
                            .filter((tag) => !tags.includes(tag))
                            .map((tag) => (
                                <option key={tag} value={tag} />
                            ))}
                    </datalist>
                </>
            ) : (
                tags.length < MAX_TAGS && (
                    <button
                        type="button"
                        onClick={() => setAdding(true)}
                        className="touch-target relative h-8 rounded-full border border-dashed border-border-strong px-3 text-meta font-bold hover:bg-surface-hover"
                    >
                        {t('search.filters.add_tag')}
                    </button>
                )
            )}
        </div>
    );
}
