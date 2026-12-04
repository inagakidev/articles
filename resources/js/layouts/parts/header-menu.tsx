import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Menu, X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { pressable } from '@/layouts/parts/header-bar';

/*
 * Menu dos cabeçalhos no celular (D109, D110): um botão ☰ que abre um
 * painel logo abaixo da barra, por cima da página escurecida. Como os outros
 * menus e folhas que abrem por cima, é um diálogo modal (Radix): prende o
 * foco enquanto aberto e fecha com Esc, ao tocar fora, ao escolher um link e
 * ao alargar a janela, devolvendo o foco ao botão ☰.
 */

export type HeaderMenuState = {
    open: boolean;
    id: string;
    buttonRef: RefObject<HTMLButtonElement | null>;
    toggle: () => void;
    /** Fecha o menu; o foco volta ao botão ☰. */
    close: () => void;
};

/** Estado do menu; `desktop` é a media query em que ele some. */
export function useHeaderMenu(desktop: string): HeaderMenuState {
    const [open, setOpen] = useState(false);
    const id = useId();
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        // Sem matchMedia (ambientes de teste), o menu só não fecha sozinho
        if (typeof window.matchMedia !== 'function') {
            return;
        }

        const wide = window.matchMedia(desktop);
        const onChange = () => {
            if (wide.matches) {
                setOpen(false);
            }
        };

        wide.addEventListener('change', onChange);

        return () => wide.removeEventListener('change', onChange);
    }, [desktop]);

    const close = useCallback(() => setOpen(false), []);

    const toggle = useCallback(() => setOpen((value) => !value), []);

    return { open, id, buttonRef, toggle, close };
}

/** Botão ☰ que vira ✕ girando. */
export function HeaderMenuButton({
    menu,
    className,
}: {
    menu: HeaderMenuState;
    className?: string;
}) {
    const { t } = useTranslation();
    const Icon = menu.open ? X : Menu;

    return (
        <button
            ref={menu.buttonRef}
            type="button"
            aria-label={t('site.nav.menu')}
            aria-expanded={menu.open}
            aria-controls={menu.id}
            onClick={menu.toggle}
            className={cn(
                'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-primary-text',
                pressable,
                menu.open && 'bg-primary/12',
                className,
            )}
        >
            <Icon
                key={String(menu.open)}
                aria-hidden="true"
                className="size-5.5 animate-icon-swap"
            />
        </button>
    );
}

/** Ladrilhos de tema, idioma e pausa: ícone em cima, nome embaixo. */
export const menuTileClass =
    'flex h-auto min-h-16 w-full flex-col items-center justify-center gap-1.5 rounded-lg bg-primary/8 px-1 py-2 text-center text-caption font-bold whitespace-normal text-primary-text transition-[background-color,scale] duration-(--duration-normal) hover:bg-primary/14 hover:text-primary-text motion-safe:active:scale-96';

/** Linha de navegação do menu. */
export const menuLinkClass =
    'flex h-12 items-center gap-3 rounded-lg px-3.5 text-[1.0625rem] font-semibold text-text-primary transition-colors duration-(--duration-fast) hover:bg-primary/12';

/** Pílula de largura toda ("Ler artigos", "Entrar"). */
export const menuPillClass =
    'flex h-12 items-center justify-center rounded-full bg-primary/10 font-bold transition-[background-color,scale] duration-(--duration-normal) hover:bg-primary/16 motion-safe:active:scale-96';

/** Atraso de cada linha do menu, para entrarem uma depois da outra. */
export const stagger = (index: number): CSSProperties => ({
    animationDelay: `${60 + index * 35}ms`,
});

/**
 * O painel e o fundo escurecido. Fica fora de um portal, para descer logo
 * abaixo da barra; o botão ☰ fica fora do diálogo, então tocar nele também
 * conta como tocar fora.
 */
export function HeaderMenuPanel({
    menu,
    children,
}: {
    menu: HeaderMenuState;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <DialogPrimitive.Root
            open={menu.open}
            onOpenChange={(open) => !open && menu.close()}
        >
            <DialogPrimitive.Overlay
                data-testid="header-menu-overlay"
                onClick={menu.close}
                className="fixed inset-0 -z-10 animate-fade-in bg-overlay"
            />
            <DialogPrimitive.Content
                id={menu.id}
                aria-describedby={undefined}
                onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    menu.buttonRef.current?.focus();
                }}
                className="absolute inset-x-0 top-full mt-2 flex max-h-[calc(100svh-6rem)] origin-top animate-menu-drop flex-col gap-1.5 overflow-y-auto rounded-xl border border-primary/12 bg-surface p-2.5 shadow-lg outline-none"
            >
                <DialogPrimitive.Title className="sr-only">
                    {t('site.nav.menu')}
                </DialogPrimitive.Title>
                {children}
                {/* Para quem navega por leitor de tela ou toque, sem o Esc */}
                <DialogPrimitive.Close className="sr-only focus:not-sr-only focus:mt-1 focus:flex focus:h-11 focus:items-center focus:justify-center focus:rounded-full focus:font-bold">
                    {t('dialog.close')}
                </DialogPrimitive.Close>
            </DialogPrimitive.Content>
        </DialogPrimitive.Root>
    );
}

/** Divisória fina entre os grupos do menu. */
export function HeaderMenuDivider() {
    return <span aria-hidden="true" className="mx-2 my-1 h-px bg-border" />;
}
