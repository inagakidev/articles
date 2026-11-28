import type { Locale } from '@/lib/i18n';

/**
 * Data de calendário (AAAA-MM-DD) no idioma da página. O fuso fica em UTC
 * para a data não andar um dia conforme o fuso de quem lê.
 */
export function formatDate(
    locale: Locale,
    isoDate: string,
    style: 'long' | 'medium' = 'long',
): string {
    return new Intl.DateTimeFormat(locale.replace('_', '-'), {
        dateStyle: style,
        timeZone: 'UTC',
    }).format(new Date(`${isoDate}T00:00:00Z`));
}

/**
 * Data curta dos cartões e da leitura, como nas pranchas: "12 nov 2026"
 * ("Nov 12, 2026" em inglês). Também em UTC.
 */
export function formatShortDate(locale: Locale, isoDate: string): string {
    return new Intl.DateTimeFormat(locale.replace('_', '-'), {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    })
        .format(new Date(`${isoDate}T00:00:00Z`))
        .replace(/ de /g, ' ')
        .replace('.', '');
}

/** "1,2 mil" e "1.2K": contagens curtas para as ações da leitura. */
export function compactNumber(value: number, locale: Locale): string {
    return new Intl.NumberFormat(locale.replace('_', '-'), {
        notation: 'compact',
        maximumFractionDigits: 1,
    }).format(value);
}
