import { act, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vite-plus/test";
import { Toaster } from "@/components/ui/sonner";

vi.mock("@/hooks/use-appearance", () => ({
    useAppearance: () => ({ appearance: "light", updateAppearance: vi.fn() }),
}));

vi.mock("@/hooks/use-flash-toast", () => ({ useFlashToast: () => undefined }));

describe("avisos (toasts)", () => {
    it("usa os tokens do tema, para o fundo não ficar transparente", async () => {
        const { container } = render(<Toaster />);

        act(() => {
            toast.success("Artigo enviado para revisão.");
        });

        expect(
            await screen.findByText("Artigo enviado para revisão."),
        ).toBeInTheDocument();

        const list = container.ownerDocument.querySelector(
            "[data-sonner-toaster]",
        ) as HTMLElement;
        const style = list.getAttribute("style") ?? "";

        expect(style).toContain("--normal-bg: var(--color-popover)");
        expect(style).toContain(
            "--normal-text: var(--color-popover-foreground)",
        );
        expect(style).toContain("--normal-border: var(--color-border)");
        // Nenhuma variável sem o prefixo do tema, que não existe na folha
        expect(style).not.toMatch(/var\(--(popover|border)\)/);
    });

    it("marca o aviso com o tipo, para o ícone levar a cor certa", async () => {
        render(<Toaster />);

        act(() => {
            toast.error("Não deu para salvar.");
        });

        const item = (await screen.findByText("Não deu para salvar.")).closest(
            "[data-sonner-toast]",
        );

        expect(item).toHaveAttribute("data-type", "error");
        expect(item?.className).toContain("text-danger-fg");
    });
});
