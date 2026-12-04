import { Link } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { search } from '@/routes';

/**
 * As tags no fim do artigo (D113). Na leitura, cada uma leva à busca por
 * ela; na prévia e na revisão, são só o rótulo, com o mesmo visual.
 */
export default function ArticleTags({
    tags,
    linked = true,
    tone = 'muted',
    className,
}: {
    tags: string[];
    linked?: boolean;
    /** `surface` sobre fundos já `surface-muted` (a prévia ao lado do editor). */
    tone?: 'muted' | 'surface';
    className?: string;
}) {
    const { t } = useTranslation();

    if (tags.length === 0) {
        return null;
    }

    const pill = cn(
        'block rounded-full px-3 py-1 font-mono text-caption font-bold',
        tone === 'muted' ? 'bg-surface-muted' : 'bg-surface',
    );

    return (
        <ul
            aria-label={t('article.tags')}
            className={cn('mt-10 flex flex-wrap gap-2', className)}
        >
            {tags.map((tag) => (
                <li key={tag}>
                    {linked ? (
                        <Link
                            href={search({ query: { tags: [tag] } })}
                            className={cn(
                                pill,
                                'hover:bg-surface-selected hover:text-text-on-selected',
                            )}
                        >
                            #{tag}
                        </Link>
                    ) : (
                        <span className={pill}>#{tag}</span>
                    )}
                </li>
            ))}
        </ul>
    );
}
