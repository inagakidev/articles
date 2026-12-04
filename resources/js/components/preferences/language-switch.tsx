import { router } from '@inertiajs/react';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/lib/i18n';
import { locales, localeNames, useTranslation } from '@/lib/i18n';
import { canAnimateTransition, markTransition } from '@/lib/view-transition';
import { update } from '@/routes/locale';

/** O texto troca com um esmaecer suave da página (View Transitions, D74). */
export function changeLocale(locale: Locale) {
    router.put(
        update().url,
        { locale },
        {
            preserveScroll: true,
            viewTransition: canAnimateTransition()
                ? (transition) => markTransition('vt-locale', transition)
                : false,
        },
    );
}

/**
 * Botão do cabeçalho: alterna entre os dois idiomas. Com `withIcon`, o
 * código do idioma vem com o globo.
 */
export function LanguageToggle({
    className,
    withIcon = false,
}: {
    className?: string;
    withIcon?: boolean;
}) {
    const { locale, t } = useTranslation();
    const next = locales[(locales.indexOf(locale) + 1) % locales.length];

    return (
        <Button
            type="button"
            variant="ghost"
            className={className}
            aria-label={t('language.toggle', {
                current: localeNames[locale].name,
                next: localeNames[next].name,
            })}
            onClick={() => changeLocale(next)}
        >
            {withIcon && <Globe aria-hidden="true" className="size-4.5" />}
            <span key={locale} className="animate-icon-swap">
                {localeNames[locale].code}
            </span>
        </Button>
    );
}
