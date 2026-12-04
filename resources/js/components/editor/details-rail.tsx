import {
    Globe,
    Image,
    LayoutGrid,
    ListChecks,
    PanelRightClose,
    PanelRightOpen,
    Tag,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** As partes do painel de detalhes a que o trilho leva. */
export type DetailsSection =
    | 'submit'
    | 'category'
    | 'cover'
    | 'language'
    | 'tags';

/** Onde o foco cai ao abrir cada parte do painel. */
export const sectionTargets: Record<DetailsSection, string> = {
    submit: '#checklist-title',
    category: '#category',
    cover: '#details-cover',
    language: '[name="article-language"]:checked, [name="article-language"]',
    tags: '#tags',
};

/**
 * Trilho à direita do editor (D111): atalhos para o que falta enviar, a
 * categoria, a capa, o idioma e as tags, e o botão que abre e fecha o
 * painel de detalhes inteiro.
 */
export default function DetailsRail({
    done,
    total,
    language,
    open,
    onSelect,
    onToggle,
}: {
    /** Itens prontos da lista do que falta para enviar. */
    done: number;
    total: number;
    /** Idioma do artigo, ou nulo se ainda não escolhido. */
    language: { code: string; name: string } | null;
    open: boolean;
    onSelect: (section: DetailsSection) => void;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const ready = done === total;
    const items: [DetailsSection, LucideIcon, TranslationKey][] = [
        ['category', LayoutGrid, 'editor.rail.category'],
        ['cover', Image, 'editor.rail.cover'],
        ['language', Globe, 'editor.rail.language'],
        ['tags', Tag, 'editor.rail.tags'],
    ];

    return (
        <nav
            aria-label={t('editor.rail.label')}
            className="flex w-20 shrink-0 flex-col items-center gap-1.5 pt-6"
        >
            <RailButton
                Icon={ListChecks}
                label={t('editor.rail.submit')}
                fullLabel={t('editor.rail.submit_label', { done, total })}
                onClick={() => onSelect('submit')}
            >
                <span
                    aria-hidden="true"
                    className={cn(
                        'font-display text-caption font-extrabold',
                        ready ? 'text-success-fg' : 'text-warning-fg',
                    )}
                >
                    {done}/{total}
                </span>
            </RailButton>
            {items.map(([section, Icon, label]) => (
                <RailButton
                    key={section}
                    Icon={Icon}
                    label={
                        section === 'language' && language
                            ? language.code
                            : t(label)
                    }
                    // O nome lido começa pelo que se vê ("PT"), para quem
                    // fala o rótulo ao comando de voz (WCAG 2.5.3)
                    fullLabel={
                        section === 'language' && language
                            ? t('editor.rail.language_full', language)
                            : undefined
                    }
                    onClick={() => onSelect(section)}
                />
            ))}
            <span aria-hidden="true" className="my-1.5 h-px w-7 bg-border" />
            <RailButton
                Icon={open ? PanelRightClose : PanelRightOpen}
                label={t(open ? 'editor.rail.close' : 'editor.rail.open')}
                expanded={open}
                onClick={onToggle}
            />
        </nav>
    );
}

function RailButton({
    Icon,
    label,
    fullLabel,
    expanded,
    onClick,
    children,
}: {
    Icon: LucideIcon;
    label: string;
    /** Nome completo para leitores de tela, quando o rótulo é curto. */
    fullLabel?: string;
    expanded?: boolean;
    onClick: () => void;
    children?: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={fullLabel}
            aria-expanded={expanded}
            onClick={onClick}
            className="group flex w-16 flex-col items-center gap-1 rounded-inner py-2 text-caption font-bold text-primary-text transition-colors duration-(--duration-fast) hover:bg-primary/10 aria-expanded:bg-primary/12"
        >
            <Icon
                aria-hidden="true"
                className="size-5.5 transition-transform duration-(--duration-fast) motion-safe:group-hover:-translate-y-0.5"
            />
            <span aria-hidden={fullLabel ? true : undefined}>{label}</span>
            {children}
        </button>
    );
}
