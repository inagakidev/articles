import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { testPage } from '@/test/inertia';
import SettingsLayout from '@/layouts/settings-layout';

function renderLayout(verified = true) {
    Object.assign(testPage.props, {
        locale: 'pt_BR',
        auth: {
            user: {
                name: 'Lia',
                email_verified_at: verified ? '2026-01-01' : null,
            },
        },
    });

    return render(
        <SettingsLayout>
            <p>Conteúdo</p>
        </SettingsLayout>,
    );
}

describe('seções das configurações', () => {
    beforeEach(() => {
        Object.assign(testPage, { url: '/settings/profile' });
    });

    it('no celular, rótulos curtos dentro do nome completo, todas à vista (D128)', () => {
        renderLayout();

        const links = screen.getAllByRole('link');
        expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
            'Seu perfil',
            'Aparência e idioma',
            'Privacidade e segurança',
        ]);

        // O rótulo curto aparece no celular e está contido no nome (WCAG 2.5.3)
        links.forEach((link) => {
            const short = link.querySelector('.lg\\:hidden')?.textContent;
            expect(short).toBeTruthy();
            expect(link.getAttribute('aria-label')?.toLowerCase()).toContain(
                short!.toLowerCase(),
            );
        });

        // Colunas iguais, sem faixa que rola para o lado
        expect(links[0].closest('ul')).toHaveClass('grid', 'auto-cols-fr');
        expect(links[0].closest('ul')).not.toHaveClass('overflow-x-auto');
        expect(
            screen.getByRole('link', { name: 'Seu perfil' }),
        ).toHaveAttribute('aria-current', 'page');
    });

    it('sem e-mail confirmado, não mostra Privacidade e segurança', () => {
        renderLayout(false);

        expect(screen.getAllByRole('link')).toHaveLength(2);
    });
});
