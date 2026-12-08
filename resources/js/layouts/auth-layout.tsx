import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import type { MascotArt } from '@/components/ui/mascot';
import Mascot from '@/components/ui/mascot';
import MotionToggle from '@/components/ui/motion-toggle';
import SkipLink, { MAIN_ID } from '@/components/ui/skip-link';
import { ThemeToggle } from '@/components/preferences/theme-toggle';
import SignupSteps, { SIGNUP_STEPS_ID } from '@/layouts/parts/signup-steps';
import type { SignupStep } from '@/layouts/parts/signup-steps';
import SiteLogo from '@/layouts/parts/site-logo';
import type { TranslationKey } from '@/lib/i18n';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { privacy, terms } from '@/routes/policies';

/**
 * Colagem ao lado do cartão (D130): uma linha pequena e três etiquetas
 * coladas, uma palavra em cada. Textos por chave de tradução.
 */
export type Collage = {
    eyebrow: TranslationKey;
    strips: [TranslationKey, TranslationKey, TranslationKey];
    /** Texto de apoio abaixo das etiquetas. */
    support?: TranslationKey;
};

/** Colagem e mascote ao lado do cartão (entrar, criar conta). */
type PanelProps = {
    variant: 'panel';
    /** Pose do mascote (DESIGN §5.3). */
    art?: MascotArt;
    /**
     * Sem colagem, a coluna ao lado do cartão fica para a página, que a
     * preenche com `AuthAside` (a prévia do perfil, D134).
     */
    collage?: Collage;
    /**
     * Título do cartão. Sem ele, a página monta o próprio `h1` (quando o
     * texto leva partes em destaque, como o e-mail em "Confira seu e-mail").
     */
    title?: TranslationKey;
    description?: TranslationKey;
    /** Passo do cadastro (D131): conta, e-mail, perfil. */
    step?: SignupStep;
};

/**
 * Cartão centralizado (recuperar senha e as telas curtas): só o papel
 * quadriculado e a fita. Cada página monta o topo com `AuthCardHeader`,
 * porque o mascote e o título mudam com o estado (pedir o link, link enviado).
 */
type CardProps = {
    variant?: 'card';
};

/** O que cada página declara em `Page.layout` (use com `satisfies`). */
export type AuthLayoutProps = PanelProps | CardProps;

type Props = AuthLayoutProps & { children: ReactNode };

export default function AuthLayout(props: Props) {
    return (
        <div className="grid-paper flex min-h-svh flex-col text-text-primary">
            <SkipLink />
            <AuthHeader />
            {props.variant === 'panel' ? (
                <PanelLayout {...props} />
            ) : (
                <CardLayout {...props} />
            )}
            <AuthFooter />
        </div>
    );
}

/** Logo (vai para o início), o atalho de volta e as preferências da tela. */
function AuthHeader() {
    const { t } = useTranslation();

    return (
        <header className="flex h-16 items-center gap-2 px-3 sm:h-20 sm:gap-3 sm:px-8">
            <SiteLogo height={31} className="sm:hidden" />
            <SiteLogo height={36} className="hidden sm:flex" />
            <Link
                href={home()}
                className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-meta font-bold text-text-primary shadow-sm hover:bg-surface-hover sm:ml-3 sm:px-4"
            >
                <ArrowLeft aria-hidden="true" className="size-4" />
                <span className="sm:hidden">{t('account.layout.home')}</span>
                <span className="hidden sm:inline">
                    {t('account.layout.back_home')}
                </span>
            </Link>
            <div
                role="group"
                aria-label={t('account.layout.preferences')}
                className="ml-auto flex items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-sm"
            >
                <ThemeToggle className="size-9 rounded-full" />
                <MotionToggle variant="icon" className="size-9" />
            </div>
        </header>
    );
}

function AuthFooter() {
    const { t } = useTranslation();

    return (
        <footer className="flex justify-center gap-2 px-4 pt-2 pb-4 sm:pb-6">
            <Link
                href={terms()}
                className="inline-flex h-9 items-center rounded-full bg-surface px-3.5 text-meta font-semibold text-text-secondary shadow-sm hover:text-text-primary"
            >
                {t('policies.terms')}
            </Link>
            <Link
                href={privacy()}
                className="inline-flex h-9 items-center rounded-full bg-surface px-3.5 text-meta font-semibold text-text-secondary shadow-sm hover:text-text-primary"
            >
                {t('policies.privacy')}
            </Link>
        </footer>
    );
}

/** O cartão branco com a fita no topo, comum às duas variantes. */
function TapedCard({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                'relative rounded-section border border-border bg-surface shadow-lg',
                className,
            )}
        >
            <span aria-hidden="true" className="tape" />
            {children}
        </div>
    );
}

function PanelLayout({
    title,
    description,
    art,
    collage,
    step,
    children,
}: PanelProps & { children: ReactNode }) {
    const { t } = useTranslation();
    const card = useRef<HTMLDivElement>(null);
    const previousStep = useRef(step);
    const [aside, setAside] = useState<HTMLElement | null>(null);

    // Na troca de passo o layout continua montado: o foco vai para o título
    // novo, que anuncia o passo pelo `aria-describedby` (D131).
    useEffect(() => {
        if (step === previousStep.current) {
            return;
        }

        previousStep.current = step;
        const heading = card.current?.querySelector('h1');

        if (heading) {
            heading.setAttribute('tabindex', '-1');
            if (step) {
                heading.setAttribute('aria-describedby', SIGNUP_STEPS_ID);
            }
            heading.focus({ preventScroll: false });
        }
    }, [step]);

    return (
        <main
            id={MAIN_ID}
            tabIndex={-1}
            className="flex flex-1 flex-col items-center justify-center gap-6 px-3 pt-2 pb-6 outline-none lg:flex-row lg:items-center lg:gap-14 lg:px-12 lg:py-6"
        >
            {collage ? (
                <CollageColumn art={art} collage={collage} />
            ) : (
                // Só no computador: no celular a página põe o conteúdo no cartão.
                <section
                    aria-hidden="true"
                    className="relative hidden lg:block lg:flex-[0_0_480px]"
                >
                    <div ref={setAside} />
                    {art && (
                        <Mascot
                            key={art}
                            art={art}
                            size={150}
                            className="absolute -top-14 -right-14 z-10 animate-float"
                        />
                    )}
                </section>
            )}

            <TapedCard className="w-full max-w-[540px] px-5 pt-9 pb-7 sm:px-11 sm:pt-9 sm:pb-8 lg:flex-[0_0_540px]">
                {step && <SignupSteps current={step} />}
                <div
                    ref={card}
                    key={step}
                    className={cn(
                        // O título recebe o foco na troca de passo: sem anel, porque
                        // não é um controle (o leitor de tela anuncia o passo).
                        'stagger flex flex-col gap-4 [&_h1]:outline-none',
                        step && 'mt-5',
                    )}
                >
                    {title && (
                        <h1
                            aria-describedby={
                                step ? SIGNUP_STEPS_ID : undefined
                            }
                            className="font-display text-[2rem]/10 font-extrabold tracking-[-0.02em] sm:text-[2.5rem]/[3rem]"
                        >
                            {t(title)}
                        </h1>
                    )}
                    {description && (
                        <p className="text-body text-text-secondary">
                            {t(description)}
                        </p>
                    )}
                    <AsideContext.Provider value={aside}>
                        {children}
                    </AsideContext.Provider>
                </div>
            </TapedCard>
        </main>
    );
}

/** Colagem ao lado do cartão: linha pequena, três etiquetas e o mascote. */
function CollageColumn({
    art,
    collage,
}: {
    art?: MascotArt;
    collage: Collage;
}) {
    const { t } = useTranslation();

    return (
        // A colagem repete o que o cartão diz: fica fora da árvore de leitura
        <section
            aria-hidden="true"
            className="flex w-full max-w-[540px] items-center gap-4 px-2 lg:w-auto lg:max-w-[500px] lg:flex-[0_0_500px] lg:flex-col lg:items-start lg:gap-4"
        >
            <div className="flex min-w-0 flex-1 flex-col gap-2 lg:gap-4">
                <p className="text-meta font-bold text-text-secondary lg:text-body">
                    {t(collage.eyebrow)}
                </p>
                <p className="flex flex-col items-start gap-1.5 text-[clamp(1.25rem,6.6vw,1.75rem)]/[1.15] lg:gap-2.5 lg:text-[3.25rem]/[1.1]">
                    {collage.strips.map((strip) => (
                        <span key={strip} className="sticker-strip">
                            {t(strip)}
                        </span>
                    ))}
                </p>
                {collage.support && (
                    <p className="hidden max-w-[420px] text-body text-text-secondary lg:block">
                        {t(collage.support)}
                    </p>
                )}
            </div>
            {/* Um só mascote: o tamanho do celular vem do próprio componente (D108) */}
            {art && (
                <Mascot
                    key={art}
                    art={art}
                    size={160}
                    className="animate-float sm:max-lg:[--mascot-size:7.5rem] lg:self-center"
                />
            )}
        </section>
    );
}

const AsideContext = createContext<HTMLElement | null>(null);

/**
 * Conteúdo da coluna ao lado do cartão, quando a página não usa colagem
 * (D134). Só aparece no computador e é decorativo (`aria-hidden`): o que for
 * importante precisa estar também no cartão.
 */
export function AuthAside({ children }: { children: ReactNode }) {
    const target = useContext(AsideContext);

    return target ? createPortal(children, target) : null;
}

function CardLayout({ children }: CardProps & { children: ReactNode }) {
    return (
        <main
            id={MAIN_ID}
            tabIndex={-1}
            className="flex flex-1 items-start justify-center px-3 pt-4 pb-8 outline-none sm:px-6 sm:pt-12 sm:pb-16"
        >
            <TapedCard className="w-full max-w-[520px] px-5 pt-9 pb-8 sm:px-11 sm:pt-11 sm:pb-10">
                <div className="stagger flex flex-col items-center gap-[18px] text-center sm:gap-5">
                    {children}
                </div>
            </TapedCard>
        </main>
    );
}

/** Topo das telas em cartão: mascote, título e texto de apoio. */
export function AuthCardHeader({
    art,
    title,
    description,
}: {
    art?: MascotArt;
    title: string;
    description?: ReactNode;
}) {
    return (
        <>
            {art && <Mascot art={art} size={150} className="animate-float" />}
            <h1 className="font-display text-[1.75rem]/9 font-extrabold tracking-[-0.02em] sm:text-[2rem]/10">
                {title}
            </h1>
            {description && (
                <p className="text-body text-text-secondary">{description}</p>
            )}
        </>
    );
}
