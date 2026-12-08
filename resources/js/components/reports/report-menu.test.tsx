import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import '@/test/inertia';
import ReportMenu from '@/components/reports/report-menu';

const props = {
    target: 'profile' as const,
    id: 3,
    subject: 'Perfil de @rafa',
    label: 'Mais ações do perfil',
};

function openMenu() {
    // O Radix abre o menu com o ponteiro, não com o clique simulado.
    fireEvent.pointerDown(
        screen.getByRole('button', { name: 'Mais ações do perfil' }),
        { button: 0, ctrlKey: false },
    );
}

describe('denunciar pelo "Mais ações"', () => {
    it('não aparece para quem não pode denunciar', () => {
        const { container } = render(
            <ReportMenu {...props} canReport={false} reported={false} />,
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('o "⋯" ganha alvo de toque de 44px (D125)', () => {
        render(<ReportMenu {...props} canReport reported={false} />);

        expect(
            screen.getByRole('button', { name: 'Mais ações do perfil' }),
        ).toHaveClass('relative', 'touch-target');
    });

    it('abre o diálogo com os motivos; "Outro" pede detalhes', () => {
        render(<ReportMenu {...props} canReport reported={false} />);

        openMenu();
        fireEvent.click(
            screen.getByRole('menuitem', { name: 'Denunciar perfil' }),
        );

        expect(
            screen.getByRole('dialog', { name: 'Denunciar perfil' }),
        ).toHaveTextContent('Perfil de @rafa');
        expect(screen.getAllByRole('radio')).toHaveLength(5);
        expect(
            screen.getByRole('button', { name: 'Enviar denúncia' }),
        ).toBeDisabled();

        fireEvent.click(screen.getByRole('radio', { name: /Outro/ }));
        expect(screen.getByLabelText(/Detalhes/)).toBeRequired();
        expect(
            screen.getByRole('button', { name: 'Enviar denúncia' }),
        ).toBeEnabled();
        expect(
            screen.getByText(/O conteúdo continua no ar até a análise/),
        ).toBeInTheDocument();
    });

    it('já denunciado, o item fica parado com o aviso', () => {
        render(<ReportMenu {...props} canReport reported />);

        openMenu();

        expect(
            screen.getByRole('menuitem', { name: 'Denúncia em análise' }),
        ).toHaveAttribute('aria-disabled', 'true');
    });

    it('visitante é convidada a entrar (D94)', () => {
        render(
            <ReportMenu {...props} canReport={false} guest reported={false} />,
        );

        openMenu();
        fireEvent.click(
            screen.getByRole('menuitem', { name: 'Denunciar perfil' }),
        );

        expect(
            screen.getByRole('dialog', { name: 'Entre para denunciar' }),
        ).toBeInTheDocument();
    });
});
