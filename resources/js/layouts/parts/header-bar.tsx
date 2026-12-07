import { PenLine, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * Peças da barra flutuante dos cabeçalhos (D109, D110): a mesma linguagem
 * na apresentação, nas páginas públicas e na leitura.
 */

/** Pílula lavanda translúcida no hover e um leve afundar ao clicar. */
export const pressable =
    'transition-[background-color,scale] duration-(--duration-normal) ease-standard hover:bg-primary/12 motion-safe:active:scale-94';

/** Ferramentas (tema, idioma, pausa, busca): redondas, na cor de link, com
 * o ícone que inclina no hover. */
export const toolClass = cn(
    // 40 px no desenho, 44 px de alvo em tela de toque (D125)
    'touch-target relative size-10 shrink-0 rounded-full px-0 text-primary-text',
    pressable,
    '[&_svg]:transition-transform [&_svg]:duration-(--duration-slow) [&_svg]:ease-spring motion-safe:hover:[&_svg]:scale-108 motion-safe:hover:[&_svg]:-rotate-15',
);

/** Idioma: o globo e o código do idioma, numa pílula. */
export const languageClass = cn(
    toolClass,
    'w-auto gap-1.5 px-3 font-display text-caption font-extrabold tracking-wide',
);

/** Link de texto da barra ("Ler artigos", "Entrar"): pílula, sem sublinhado. */
export const textLinkClass = cn(
    'inline-flex h-10 items-center rounded-full px-4 text-label font-bold whitespace-nowrap',
    pressable,
);

/** Link de navegação da barra; o atual ganha a estrelinha. */
export const navLinkClass = cn(
    'relative inline-flex h-10 items-center rounded-full px-4 text-label font-semibold whitespace-nowrap text-text-primary',
    pressable,
);

/**
 * "Escrever": sobe 3 px sobre uma base sólida e a caneta inclina. A cor da
 * base vem de `.nav-write` (ui.css). Usar com `<WriteIcon />`.
 */
export const writeClass =
    'nav-write group inline-flex h-10.5 shrink-0 items-center gap-2 rounded-full bg-primary pr-5 pl-4 font-display text-label font-extrabold whitespace-nowrap text-text-on-primary transition-[background-color,box-shadow,translate,scale] duration-(--duration-normal) ease-spring hover:bg-primary-hover hover:shadow-[0_4px_0_0_var(--nav-write-base)] active:shadow-[0_1px_0_0_var(--nav-write-base)] motion-safe:hover:-translate-y-0.75 motion-safe:active:translate-y-0 motion-safe:active:scale-96 max-sm:h-10 max-sm:pr-3.5 max-sm:pl-3';

/** Sino: balança no hover. */
export const bellClass = cn(
    'text-primary-text',
    pressable,
    '[&>svg]:origin-[50%_10%] motion-safe:hover:[&>svg]:animate-bell-ring',
);

/** Avatar do menu da conta: anel lavanda no hover. */
export const avatarClass =
    'ml-0.5 transition-shadow duration-(--duration-normal) hover:shadow-[0_0_0_3px_var(--color-surface),0_0_0_5px_var(--color-primary)] motion-safe:active:scale-94';

/** Caneta do "Escrever", que inclina quando o botão sobe. */
export function WriteIcon() {
    return (
        <PenLine
            aria-hidden="true"
            className="size-4.5 transition-transform duration-(--duration-slow) ease-spring motion-safe:group-hover:-translate-x-px motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:-rotate-20"
        />
    );
}

/** Estrelinha lavanda do item atual: entra girando, com uma mola. */
export function CurrentStar({ className }: { className?: string }) {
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

/**
 * A barra flutuante: translúcida, a 12 px do topo, presa ao rolar. O que
 * vem em `below` (o menu do celular) se posiciona logo abaixo dela.
 */
export function HeaderBar({
    children,
    below,
    after,
    className,
}: {
    children: ReactNode;
    /** Fica sob a barra, na largura dela (menu do celular). */
    below?: ReactNode;
    /** Fica dentro da barra, depois do conteúdo (barra de leitura). */
    after?: ReactNode;
    /** Largura máxima (`max-w-page`). */
    className?: string;
}) {
    return (
        <header
            data-sticky-top
            className="sticky top-0 z-20 px-[clamp(10px,2vw,24px)] pt-3"
        >
            <div className={cn('relative mx-auto', className)}>
                <div className="relative flex h-15 items-center gap-1 overflow-hidden rounded-inner border border-primary/12 bg-surface/80 pr-2 pl-3.5 shadow-sm backdrop-blur-md backdrop-saturate-150 sm:h-17 sm:gap-2 sm:pr-3 sm:pl-5">
                    {children}
                    {after}
                </div>
                {below}
            </div>
        </header>
    );
}
