import { Link } from '@inertiajs/react';
import { Star } from 'lucide-react';
import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import { LanguageToggle } from '@/components/preferences/language-switch';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
import MotionToggle from '@/components/ui/motion-toggle';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { login } from '@/routes';
import { index as articles } from '@/routes/articles';

export type LandingSection = {
    id: string;
    label: string;
    /** É a seção em leitura. */
    current: boolean;
};

/** Estrelinha lavanda da seção em leitura: entra girando, com uma mola. */
export function SectionStar({ className }: { className?: string }) {
    return (
        <Star
            aria-hidden="true"
            fill="currentColor"
            strokeWidth={2.2}
            className={cn(
                'pointer-events-none absolute top-1 right-px size-3.25 animate-star-pop text-primary-text',
                className,
            )}
        />
    );
}

/** Ladrilhos de tema, idioma e pausa: ícone em cima, nome embaixo. */
const tileClass =
    'flex h-auto min-h-16 w-full flex-col items-center justify-center gap-1.5 rounded-lg bg-primary/8 px-1 py-2 text-center text-caption font-bold whitespace-normal text-primary-text transition-[background-color,scale] duration-(--duration-normal) hover:bg-primary/14 hover:text-primary-text motion-safe:active:scale-96';

/** Atraso de cada linha do menu, para entrarem uma depois da outra. */
const stagger = (index: number): CSSProperties => ({
    animationDelay: `${60 + index * 35}ms`,
});

/**
 * Menu da apresentação no celular e no tablet (protótipo "Responsivo"): um
 * painel que desce logo abaixo da barra, com as seções, as preferências e
 * os links de leitura e de entrada. Fecha com Esc, ao tocar fora e ao
 * escolher uma seção; o Esc devolve o foco ao botão do menu.
 */
export default function LandingMenu({
    id,
    sections,
    signedIn,
    onClose,
}: {
    id: string;
    sections: LandingSection[];
    signedIn: boolean;
    /** `returnFocus`: o foco volta ao botão que abriu o menu. */
    onClose: (returnFocus: boolean) => void;
}) {
    const { t } = useTranslation();

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose(true);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    return (
        <>
            {/* Escurece a página atrás do menu; tocar nela fecha */}
            <div
                aria-hidden="true"
                data-testid="landing-menu-overlay"
                onClick={() => onClose(false)}
                className="fixed inset-0 -z-10 animate-fade-in bg-overlay"
            />
            <div
                id={id}
                className="absolute inset-x-0 top-full mt-2 flex max-h-[calc(100svh-6rem)] origin-top animate-menu-drop flex-col gap-1.5 overflow-y-auto rounded-xl border border-primary/12 bg-surface p-2.5 shadow-lg"
            >
                <nav aria-label={t('landing.nav.label')}>
                    <ul className="flex flex-col gap-0.5">
                        {sections.map((section, index) => (
                            <li
                                key={section.id}
                                className="animate-rise"
                                style={stagger(index)}
                            >
                                <a
                                    href={`#${section.id}`}
                                    aria-current={
                                        section.current ? 'location' : undefined
                                    }
                                    onClick={() => onClose(false)}
                                    className="flex h-12 items-center rounded-lg px-3.5 text-[1.0625rem] font-semibold text-text-primary transition-colors duration-(--duration-fast) hover:bg-primary/12"
                                >
                                    <span className="relative pr-4">
                                        {section.label}
                                        {section.current && (
                                            <SectionStar className="-top-1 right-0" />
                                        )}
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <span aria-hidden="true" className="mx-2 my-1 h-px bg-border" />
                <div
                    className="grid animate-rise grid-cols-3 gap-2"
                    style={stagger(sections.length)}
                >
                    <ThemeToggle withLabel className={tileClass} />
                    <LanguageToggle withIcon className={tileClass} />
                    <MotionToggle className={tileClass} />
                </div>
                <div
                    className={cn(
                        'mt-1.5 grid animate-rise gap-2',
                        !signedIn && 'grid-cols-2',
                    )}
                    style={stagger(sections.length + 1)}
                >
                    <Link
                        href={articles()}
                        className="flex h-12 items-center justify-center rounded-full bg-primary/10 font-bold text-text-primary transition-[background-color,scale] duration-(--duration-normal) hover:bg-primary/16 motion-safe:active:scale-96"
                    >
                        {t('landing.cta.read_short')}
                    </Link>
                    {!signedIn && (
                        <Link
                            href={login()}
                            className="flex h-12 items-center justify-center rounded-full bg-primary/10 font-bold text-primary-text transition-[background-color,scale] duration-(--duration-normal) hover:bg-primary/16 motion-safe:active:scale-96"
                        >
                            {t('site.nav.login')}
                        </Link>
                    )}
                </div>
            </div>
        </>
    );
}
