import { fireEvent, render, screen, within } from '@testing-library/react';
import { router } from '@inertiajs/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { testForm, testPage } from '@/test/inertia';
import ProfileOnboarding from '@/pages/onboarding/profile';
import type { PastelTone } from '@/types';

const COLORS = [
    'lavender',
    'lilac',
    'mint',
    'yellow',
    'pink',
    'blue',
    'peach',
] as const satisfies PastelTone[];

const profile = {
    name: 'Lia Martins',
    username: 'lia',
    bio: null,
    avatar: null,
    color: null,
    cover: null,
};

describe('primeiro acesso: "Deixe o perfil com a sua cara"', () => {
    beforeEach(() => {
        Object.assign(testPage.props, { locale: 'pt_BR' });
        testForm.errors = {};
    });

    it('mostra os três passos, todos opcionais', () => {
        render(
            <ProfileOnboarding
                profile={profile}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Deixe o perfil com a sua cara',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: '1. Sua cor' }),
        ).toBeInTheDocument();
        const photo = screen.getByRole('region', { name: '2. Foto e capa' });
        expect(
            within(photo).getByRole('button', { name: 'Adicionar foto' }),
        ).toBeInTheDocument();
        expect(
            within(photo).getByRole('button', { name: 'Adicionar capa' }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('Bio')).toHaveAttribute(
            'placeholder',
            'Ex.: Back-end, café e bugs que só aparecem em produção.',
        );
        expect(
            screen.getByRole('button', { name: 'Salvar e continuar' }),
        ).toHaveAttribute('type', 'submit');
    });

    it('a prévia acompanha a cor e a bio', () => {
        const { container } = render(
            <ProfileOnboarding
                profile={profile}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );
        const preview = container.querySelector('[aria-hidden="true"]')!;

        expect(preview).toHaveTextContent('Sua bio aparece aqui');

        fireEvent.click(screen.getByRole('radio', { name: 'Lilás' }));
        fireEvent.change(screen.getByLabelText('Bio'), {
            target: { value: 'Back-end e café.' },
        });

        expect(preview).toHaveTextContent('Back-end e café.');
        expect(preview.querySelector('[data-cover]')).toHaveAttribute(
            'data-tone',
            'lilac',
        );
    });

    it('"Pular por agora" fecha a etapa sem enviar o formulário', () => {
        const post = vi.spyOn(router, 'post').mockImplementation(() => {});
        render(
            <ProfileOnboarding
                profile={profile}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Pular por agora' }),
        );

        expect(post).toHaveBeenCalledWith(
            expect.stringContaining('skip'),
            {},
            expect.any(Object),
        );
        post.mockRestore();
    });

    it('a prévia segue o perfil de verdade: nome e @username abaixo da capa (D131)', () => {
        const { container } = render(
            <ProfileOnboarding
                profile={profile}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        const preview = container.querySelector('[aria-hidden=true]');
        expect(preview).toHaveTextContent('Lia Martins');
        expect(preview).toHaveTextContent('@lia');
        expect(ProfileOnboarding.layout).toMatchObject({
            variant: 'panel',
            step: 3,
        });
    });
});
