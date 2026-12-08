import { Link } from '@inertiajs/react';
import {
    BookOpen,
    ChevronRight,
    CloudCheck,
    PenLine,
    Sparkles,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import CategoriesMarquee from '@/components/landing/categories-marquee';
import { LandingContainer } from '@/components/landing/section-heading';
import ActionRow from '@/components/ui/action-row';
import { Button } from '@/components/ui/button';
import Mascot from '@/components/ui/mascot';
import { pastelTones } from '@/components/ui/pill';
import { useWriteHref } from '@/hooks/use-write-href';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { index as articles } from '@/routes/articles';
import type { CategorySummary, PastelTone } from '@/types';

/** Contorno das peças da colagem: o mesmo tom nos dois temas. */
const OUTLINE = 'shadow-[0_0_0_2.5px_var(--color-pastel-lavender-fg)]';
const LIFT = 'drop-shadow-[0_14px_14px_rgb(12_10_20/0.28)]';

/**
 * Faixa colada do título: um pastel levemente girado com um pedaço de fita.
 * A fita é decorativa; o texto continua fazendo parte do título.
 */
function Strip({
    tone,
    className,
    tape,
    children,
}: {
    tone: PastelTone;
    className: string;
    tape: string;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'relative inline-block max-w-full rounded-[0.24em] px-[0.2em] pt-[0.02em] pb-[0.06em] shadow-[0_12px_24px_-14px_rgb(12_10_20/0.8)]',
                pastelTones[tone],
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'absolute h-[0.3em] w-[0.86em] rounded-[4px] bg-text-secondary/30',
                    tape,
                )}
            />
            {children}
        </span>
    );
}

/** Onde cada etiqueta de categoria fica na colagem. */
const TAG_SLOTS = [
    'top-[14.75em] -right-[0.375em] rotate-7',
    'top-[29.375em] -left-[0.5em] -rotate-8',
    'top-[31.25em] right-[1.25em] -rotate-4',
];

function Sparkle({ className }: { className: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={cn('absolute fill-current', className)}
        >
            <path d="M12 1.5c.9 5.6 4.9 9.6 10.5 10.5-5.6.9-9.6 4.9-10.5 10.5C11.1 16.9 7.1 12.9 1.5 12 7.1 11.1 11.1 7.1 12 1.5z" />
        </svg>
    );
}

/** Folha de rascunho com linhas de texto. */
function Sheet({ className, lines }: { className: string; lines: string[] }) {
    return (
        <div
            className={cn(
                'absolute h-[17.5em] w-[13.75em] rounded-[1.5em] pt-[1.75em]',
                OUTLINE,
                className,
            )}
        >
            {lines.map((width, index) => (
                <span
                    key={index}
                    className="mx-[1.375em] mt-[0.75em] block h-[0.5625em] rounded-full bg-pastel-lavender-fg/20"
                    style={{ width } as CSSProperties}
                />
            ))}
        </div>
    );
}

/**
 * A colagem ao lado do título (D117): o mascote escrevendo entre folhas, o
 * selo de revisado, as primeiras categorias como etiquetas e o aviso de
 * rascunho salvo. É toda decorativa; as medidas em `em` deixam a cena
 * encolher inteira no celular. Por isso o mascote acompanha a cena
 * no celular, em vez dos 120 px de sempre (D108).
 */
function Collage({ categories }: { categories: CategorySummary[] }) {
    const { t } = useTranslation();

    return (
        <div
            aria-hidden="true"
            data-mascot-scene
            className="relative mx-auto h-[37.5em] w-[26em] text-[clamp(8.5px,2.2vw,16px)] lg:text-[clamp(12px,1.25vw,16px)]"
        >
            <Sheet
                className="top-[4.375em] left-[2.5em] -rotate-9 bg-pastel-blue"
                lines={['60%', '75%', '50%']}
            />
            <Sheet
                className="top-[2.5em] left-[10em] rotate-6 bg-brand-paper"
                lines={['70%', '55%', '80%', '40%']}
            />
            <div className="absolute top-[10.625em] left-[4.375em] flex h-[22em] w-[16.25em] items-end justify-center">
                <Mascot
                    art="escrevendo"
                    size={260}
                    className="max-sm:[--mascot-size:16.25em]"
                />
            </div>

            <span className="absolute top-[1.125em] right-0 rotate-12 rounded-[0.875em] border-[3px] border-current px-[1em] py-[0.625em] text-[1.25em] leading-none font-extrabold tracking-[0.12em] text-primary-text uppercase shadow-[inset_0_0_0_3px_var(--color-bg),inset_0_0_0_5px_currentColor]">
                {t('landing.hero.stamp')}
            </span>

            {categories.slice(0, TAG_SLOTS.length).map((category, index) => (
                <span
                    key={category.name}
                    className={cn(
                        'absolute inline-flex h-[2.125em] items-center rounded-full px-[0.875em] text-[0.8125em] font-extrabold whitespace-nowrap shadow-[0_0_0_2px_var(--color-pastel-lavender-fg)]',
                        pastelTones[category.color],
                        TAG_SLOTS[index],
                    )}
                >
                    {category.name}
                </span>
            ))}

            <span
                className={cn(
                    'absolute top-[33.75em] left-[1.25em] inline-flex h-[2.375em] rotate-2 items-center gap-[0.5em] rounded-full border border-border bg-surface px-[0.875em] text-[0.8125em] font-bold whitespace-nowrap',
                    LIFT,
                )}
            >
                <CloudCheck className="size-[1.2em] text-primary-text" />
                {t('landing.hero.saved')}
            </span>

            <Sparkle className="top-[1.25em] left-[0.625em] size-[1.625em] text-pastel-yellow" />
            <Sparkle className="top-[26.25em] right-[7.5em] size-[1em] text-pastel-lavender" />
        </div>
    );
}

/**
 * Abertura: o título em faixas coladas, a chamada para escrever e a colagem
 * do mascote. A faixa de categorias só aparece quando houver categorias.
 */
export default function Hero({
    categories,
}: {
    categories: CategorySummary[];
}) {
    const { t } = useTranslation();
    const writeHref = useWriteHref();

    return (
        <section
            aria-labelledby="hero-title"
            className="relative overflow-hidden pt-[clamp(40px,6vw,72px)]"
        >
            <div aria-hidden="true" className="dot-grid absolute inset-0" />
            <LandingContainer className="relative flex flex-wrap items-center gap-x-12 gap-y-10">
                <div className="stagger flex min-w-0 flex-[1_1_520px] flex-col gap-6">
                    <a
                        href="#como"
                        className="inline-flex h-9.5 items-center gap-2.5 self-start rounded-full bg-surface-muted pr-4 pl-2.5 ring-1 ring-pastel-lavender ring-inset dark:ring-border"
                    >
                        <Sparkles
                            aria-hidden="true"
                            className="size-[18px] text-primary-text"
                        />
                        <span className="shiny-text text-meta font-extrabold">
                            {t('landing.hero.badge')}
                        </span>
                        <ChevronRight
                            aria-hidden="true"
                            className="size-[15px] text-primary-text"
                        />
                    </a>

                    <h1
                        id="hero-title"
                        className="flex flex-col items-start gap-[0.08em] text-[clamp(2rem,8.4vw,4.625rem)] leading-[1.12] font-extrabold tracking-[-0.035em] lg:text-[clamp(3rem,5.2vw,4.625rem)]"
                    >
                        <span>{t('landing.hero.write')}</span>{' '}
                        <Strip
                            tone="lavender"
                            className="-rotate-2"
                            tape="-top-[0.11em] -left-[0.24em] -rotate-28"
                        >
                            {t('landing.hero.line1')}
                        </Strip>{' '}
                        <Strip
                            tone="yellow"
                            className="ml-[0.3em] rotate-[1.4deg] sm:ml-[0.55em]"
                            tape="-top-[0.08em] -right-[0.22em] rotate-24"
                        >
                            {t('landing.hero.line2')}
                        </Strip>{' '}
                        <Strip
                            tone="mint"
                            className="ml-[0.16em] -rotate-1"
                            tape="-bottom-[0.14em] left-[46%] -rotate-6"
                        >
                            {t('landing.hero.line3')}
                        </Strip>
                    </h1>

                    <p className="mt-2 max-w-135 text-[clamp(1.0625rem,1.6vw,1.125rem)] leading-[1.6] text-text-secondary">
                        {t('landing.hero.lead')}
                    </p>

                    <ActionRow>
                        <Button
                            asChild
                            size="xl"
                            className="shimmer shadow-primary"
                        >
                            <Link href={writeHref}>
                                <PenLine
                                    aria-hidden="true"
                                    className="size-[18px]"
                                />
                                {t('landing.cta.write')}
                            </Link>
                        </Button>
                        <Button asChild size="xl" variant="outline">
                            <Link href={articles()}>
                                <BookOpen
                                    aria-hidden="true"
                                    className="size-[18px]"
                                />
                                {t('landing.cta.read')}
                            </Link>
                        </Button>
                    </ActionRow>
                </div>

                <div className="flex min-w-0 flex-[1_1_330px] animate-rise justify-center [animation-delay:200ms]">
                    <Collage categories={categories} />
                </div>
            </LandingContainer>
            {categories.length > 0 ? (
                <CategoriesMarquee categories={categories} />
            ) : (
                <div className="h-[clamp(40px,6vw,72px)]" />
            )}
        </section>
    );
}
