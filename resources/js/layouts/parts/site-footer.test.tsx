import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { mascotUrls } from '@/components/ui/mascot';
import { testPage } from '@/test/inertia';
import SiteFooter from '@/layouts/parts/site-footer';

function renderFooter(user: object | null = null) {
    Object.assign(testPage.props, {
        locale: 'pt_BR',
        auth: { user },
        name: 'he4rt ink',
    });

    const { container } = render(<SiteFooter />);

    return {
        footer: container.querySelector('footer')!,
        stage: container.querySelector('[data-pose]')!,
    };
}

const visiblePose = (stage: Element) =>
    stage.querySelector('img.is-on')?.getAttribute('src');

describe('rodapé com o mascote que reage', () => {
    it('visitante vê os grupos Ler, Escrever e Políticas', () => {
        renderFooter();

        const links = (name: string) =>
            within(screen.getByRole('navigation', { name }))
                .getAllByRole('link')
                .map((link) => link.textContent);

        expect(links('Ler')).toEqual(['Artigos', 'Buscar']);
        expect(links('Escrever')).toEqual([
            'Criar conta',
            'Como funciona a revisão',
        ]);
        expect(links('Políticas')).toEqual([
            'Termos de uso',
            'Política de privacidade',
            'Pedido de dados',
        ]);
        expect(
            screen.getByRole('link', { name: 'Começar a escrever' }),
        ).toHaveAttribute('href', '/register');
    });

    it('com conta, "Escrever" leva aos artigos da pessoa e ao editor', () => {
        renderFooter({ id: 1, email_verified_at: '2026-11-01' });

        expect(
            within(screen.getByRole('navigation', { name: 'Escrever' }))
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(['Meus artigos', 'Como funciona a revisão']);
        expect(
            screen.getByRole('link', { name: 'Começar a escrever' }),
        ).toHaveAttribute('href', '/write');
    });

    it('o mascote e o balão mudam com o foco e voltam ao sair', () => {
        const { footer, stage } = renderFooter();
        expect(footer).toHaveTextContent('Chegou ao fim? Bora pro próximo.');
        expect(visiblePose(stage)).toBe(mascotUrls.lendo);

        fireEvent.focus(screen.getByRole('link', { name: 'Pedido de dados' }));
        expect(footer).toHaveTextContent('Pediu, respondemos em até 15 dias.');
        expect(stage).toHaveAttribute('data-pose', 'pensativo');
        expect(visiblePose(stage)).toBe(mascotUrls.pensativo);

        fireEvent.pointerLeave(footer);
        expect(footer).toHaveTextContent('Chegou ao fim? Bora pro próximo.');
        expect(stage).toHaveAttribute('data-pose', 'lendo');
    });

    it('"Começar a escrever" comemora e solta confete', () => {
        const { footer, stage } = renderFooter();
        expect(footer.querySelector('.footer-confetti')).toBeNull();

        fireEvent.pointerEnter(
            screen.getByRole('link', { name: 'Começar a escrever' }),
        );

        expect(footer).toHaveTextContent('Isso! O próximo artigo é seu.');
        expect(stage).toHaveAttribute('data-pose', 'comemorando');
        expect(footer.querySelector('.footer-confetti')).not.toBeNull();
    });

    it('o mascote é decorativo e não há listas de tema e idioma', () => {
        const { footer, stage } = renderFooter();

        expect(stage).toHaveAttribute('aria-hidden', 'true');
        expect(footer.querySelector('select')).toBeNull();
    });
});
