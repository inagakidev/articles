import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import SiteFooter from '@/layouts/parts/site-footer';

function renderFooter(user: object | null = null, withTrack = true) {
    Object.assign(testPage.props, {
        locale: 'pt_BR',
        auth: { user },
        name: 'he4rt ink',
    });

    return render(<SiteFooter withTrack={withTrack} />).container.querySelector(
        'footer',
    )!;
}

describe('rodapé com a linha da publicação', () => {
    it('traz a marca e os links do site e das políticas', () => {
        renderFooter();

        const nav = screen.getByRole('navigation', { name: 'Rodapé' });
        expect(
            within(nav)
                .getAllByRole('link')
                .map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
            ['Artigos', '/artigos'],
            ['Escrever', '/register'],
            ['Termos', '/terms'],
            ['Conteúdo', '/content-policy'],
            ['Privacidade', '/privacy'],
            ['Pedido de dados', '/privacidade/pedido'],
        ]);
    });

    it('com conta, "Escrever" leva ao editor', () => {
        renderFooter({ id: 1, email_verified_at: '2026-11-01' });

        expect(screen.getByRole('link', { name: 'Escrever' })).toHaveAttribute(
            'href',
            '/write',
        );
    });

    it('a linha da publicação é uma lista em ordem, com o que acontece em cada parada', () => {
        renderFooter();

        const track = screen.getByRole('list', {
            name: 'Como um artigo vai ao ar',
        });
        expect(
            within(track)
                .getAllByRole('listitem')
                .map((stop) => stop.querySelector('strong')?.textContent),
        ).toEqual(['Rascunho', 'Revisão', 'Publicado']);
        expect(track).toHaveTextContent('Gente de verdade lê, em até 6 horas');
    });

    it('o documento que viaja é decorativo e não há listas de tema e idioma', () => {
        const footer = renderFooter();

        expect(footer.querySelector('.publish-doc')).toHaveAttribute(
            'aria-hidden',
            'true',
        );
        expect(footer.querySelector('select')).toBeNull();
    });

    it('sem a linha (apresentação), ficam a marca e os links', () => {
        const footer = renderFooter(null, false);

        expect(
            screen.queryByRole('list', { name: 'Como um artigo vai ao ar' }),
        ).not.toBeInTheDocument();
        expect(footer.querySelector('.publish-doc')).toBeNull();
        expect(
            screen.getByRole('navigation', { name: 'Rodapé' }),
        ).toBeInTheDocument();
    });
});
