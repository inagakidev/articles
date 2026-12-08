import { useFlashToast } from "@/hooks/use-flash-toast";
import { useAppearance } from "@/hooks/use-appearance";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/*
 * As variáveis apontam para os tokens do tema (`--color-*`). Sem o
 * prefixo, a variável não existe e o aviso fica transparente sobre a página.
 */
const SURFACE = {
    "--normal-bg": "var(--color-popover)",
    "--normal-text": "var(--color-popover-foreground)",
    "--normal-border": "var(--color-border)",
    "--border-radius": "var(--radius-lg)",
} as React.CSSProperties;

function Toaster({ ...props }: ToasterProps) {
    const { appearance } = useAppearance();

    useFlashToast();

    return (
        <Sonner
            theme={appearance}
            className="toaster group"
            position="bottom-right"
            // No celular, acima da barra de navegação de baixo, quando houver
            mobileOffset={{ bottom: "var(--bottom-nav-space, 16px)" }}
            style={SURFACE}
            toastOptions={{
                classNames: {
                    toast: "font-sans shadow-lg!",
                    // O ícone leva a cor do tipo; o fundo segue sólido
                    success: "[&_[data-icon]]:text-success-fg",
                    error: "[&_[data-icon]]:text-danger-fg",
                    warning: "[&_[data-icon]]:text-warning-fg",
                    info: "[&_[data-icon]]:text-info-fg",
                },
            }}
            {...props}
        />
    );
}

export { Toaster };
