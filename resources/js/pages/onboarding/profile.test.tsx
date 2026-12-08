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
            screen.getByRole('region', { name: 'Sua cor' }),
        ).toBeInTheDocument();
        const photo = screen.getByRole('region', { name: 'Foto e capa' });
        expect(
            within(photo).getAllByRole('button', { name: 'Enviar' }),
        ).toHaveLength(2);
        expect(screen.getByLabelText('Uma linha sobre você')).toHaveAttribute(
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
        fireEvent.change(screen.getByLabelText('Uma linha sobre você'), {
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

    it('cabe numa tela: sem colagem, a prévia vai para o lado do cartão (D134)', () => {
        expect(ProfileOnboarding.layout).not.toHaveProperty('collage');
    });

    it('a foto e a capa abrem a mesma escolha de arquivo pelo bloco e pela prévia (D134)', () => {
        const { container } = render(
            <ProfileOnboarding
                profile={profile}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );
        const avatarInput = container.querySelector<HTMLInputElement>(
            'input[type=file][name=avatar]',
        )!;
        const coverInput = container.querySelector<HTMLInputElement>(
            'input[type=file][name=cover]',
        )!;
        const openAvatar = vi.spyOn(avatarInput, 'click');
        const openCover = vi.spyOn(coverInput, 'click');

        // Celular: os botões sobre a prévia
        fireEvent.click(screen.getByRole('button', { name: 'Adicionar foto' }));
        fireEvent.click(screen.getByRole('button', { name: 'Adicionar capa' }));
        // Computador: os blocos de "Foto e capa"
        const [photoTile, coverTile] = within(
            screen.getByRole('region', { name: 'Foto e capa' }),
        ).getAllByRole('button', { name: 'Enviar' });
        fireEvent.click(photoTile);
        fireEvent.click(coverTile);

        expect(openAvatar).toHaveBeenCalledTimes(2);
        expect(openCover).toHaveBeenCalledTimes(2);
        expect(container.querySelectorAll('input[type=file]')).toHaveLength(2);
    });

    it('com foto e capa enviadas, os blocos oferecem trocar e remover', () => {
        render(
            <ProfileOnboarding
                profile={{
                    ...profile,
                    avatar: '/avatar.webp',
                    cover: '/capa.webp',
                }}
                colors={[...COLORS]}
                bioMax={300}
            />,
        );

        const tiles = within(
            screen.getByRole('region', { name: 'Foto e capa' }),
        );
        expect(tiles.getAllByRole('button', { name: 'Trocar' })).toHaveLength(
            2,
        );
        expect(tiles.getAllByRole('button', { name: 'Remover' })).toHaveLength(
            2,
        );
        expect(
            screen.getByRole('button', { name: 'Trocar foto' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Trocar capa' }),
        ).toBeInTheDocument();
    });
});
