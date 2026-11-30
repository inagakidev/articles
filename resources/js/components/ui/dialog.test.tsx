import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';

/** Abre por um botão comum, com `open` controlado, como no site. */
function Opener({ kind }: { kind: 'dialog' | 'sheet' }) {
    const [open, setOpen] = useState(false);
    const [Root, Content, Title, Description] =
        kind === 'dialog'
            ? [Dialog, DialogContent, DialogTitle, DialogDescription]
            : [Sheet, SheetContent, SheetTitle, SheetDescription];

    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                Abrir
            </button>
            <Root open={open} onOpenChange={setOpen}>
                <Content>
                    <Title>Janela</Title>
                    <Description>Texto</Description>
                    <button type="button">Dentro</button>
                </Content>
            </Root>
        </>
    );
}

describe('diálogos e folhas', () => {
    it.each(['dialog', 'sheet'] as const)(
        '%s devolve o foco a quem abriu, mesmo sem o Trigger do Radix',
        async (kind) => {
            Object.assign(testPage.props, { locale: 'pt_BR' });
            render(<Opener kind={kind} />);
            const opener = screen.getByRole('button', { name: 'Abrir' });

            opener.focus();
            fireEvent.click(opener);
            expect(await screen.findByRole('dialog')).toBeInTheDocument();
            expect(document.activeElement).not.toBe(opener);

            await act(async () => {
                fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
            });

            expect(screen.queryByRole('dialog')).toBeNull();
            await waitFor(() => expect(document.activeElement).toBe(opener));
        },
    );
});
