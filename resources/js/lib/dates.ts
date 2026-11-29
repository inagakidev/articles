import { useSyncExternalStore } from 'react';
import type { Locale } from '@/lib/i18n';

/**
 * Fuso das datas e horas antes de o React assumir a página. O HTML do
 * servidor (SSR) e o primeiro desenho no navegador precisam do mesmo texto,
 * senão o React descarta a página e refaz tudo; logo depois, cada pessoa vê
 * no próprio fuso. São Paulo porque é onde está a maior parte do público
 * (D99).
 */
export const FIRST_RENDER_TIME_ZONE = 'America/Sao_Paulo';

/** Um fuso da IANA, ou `undefined` para o fuso de quem lê. */
type TimeZone = string | undefined;

const tag = (locale: Locale) => locale.replace('_', '-');

/** "2026-11-14" no fuso dado, para comparar dias e anos. */
const day = (date: Date, timeZone: TimeZone) =>
    new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);

/** "14 de nov" ("Nov 14" em inglês), e o ano, se não for o atual. */
export function shortDate(
    iso: string,
    locale: Locale,
    timeZone?: TimeZone,
): string {
    const date = new Date(iso);
    const sameYear =
        day(date, timeZone).slice(0, 4) ===
        day(new Date(), timeZone).slice(0, 4);

    return date
        .toLocaleDateString(tag(locale), {
            day: '2-digit',
            month: 'short',
            year: sameYear ? undefined : 'numeric',
            timeZone,
        })
        .replace('.', '');
}

/** "09:10". */
export function time(iso: string, locale: Locale, timeZone?: TimeZone): string {
    return new Date(iso).toLocaleTimeString(tag(locale), {
        hour: '2-digit',
        minute: '2-digit',
        timeZone,
    });
}

/** "há 2 horas", "ontem", "há 3 dias". Depende do relógio de quem calcula. */
export function relative(iso: string, locale: Locale): string {
    const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
    const format = new Intl.RelativeTimeFormat(tag(locale), {
        numeric: 'auto',
    });
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
    ];

    for (const [unit, size] of units) {
        if (Math.abs(seconds) >= size) {
            return format.format(Math.round(seconds / size), unit);
        }
    }

    return format.format(0, 'second');
}

export function isToday(iso: string, timeZone?: TimeZone): boolean {
    return day(new Date(iso), timeZone) === day(new Date(), timeZone);
}

export function isYesterday(iso: string, timeZone?: TimeZone): boolean {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    return day(new Date(iso), timeZone) === day(yesterday, timeZone);
}

/** A hora agora (0 a 23) no fuso dado, para "bom dia" e "boa noite". */
export function currentHour(timeZone?: TimeZone): number {
    return Number(
        new Intl.DateTimeFormat('en-GB', {
            hour: 'numeric',
            hourCycle: 'h23',
            timeZone,
        }).format(new Date()),
    );
}

const subscribe = () => () => {};

/**
 * Falso no servidor e enquanto o React assume o HTML que veio dele;
 * verdadeiro logo depois, e direto numa página montada só no navegador.
 */
export function useHydrated(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
}

/**
 * As datas para as telas, com a mesma assinatura das funções acima. Até o
 * React assumir a página, usam o fuso fixo, igual no servidor e no
 * navegador; depois, o fuso de quem lê. O "há 2 horas" depende do relógio,
 * então nesse primeiro instante mostra a data curta.
 */
export function useDates() {
    const hydrated = useHydrated();
    const timeZone = hydrated ? undefined : FIRST_RENDER_TIME_ZONE;

    return {
        /** Para formatos próprios com Intl: o fuso do momento. */
        timeZone,
        shortDate: (iso: string, locale: Locale) =>
            shortDate(iso, locale, timeZone),
        time: (iso: string, locale: Locale) => time(iso, locale, timeZone),
        relative: (iso: string, locale: Locale) =>
            hydrated ? relative(iso, locale) : shortDate(iso, locale, timeZone),
        isToday: (iso: string) => isToday(iso, timeZone),
        isYesterday: (iso: string) => isYesterday(iso, timeZone),
        currentHour: () => currentHour(timeZone),
    };
}

export type Dates = ReturnType<typeof useDates>;
