import { render } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import UserAvatar, { toneFor } from '@/components/ui/user-avatar';

describe('avatar da pessoa', () => {
    it('mostra a foto em círculo, sem texto alternativo (o nome está por perto)', () => {
        const { container } = render(
            <UserAvatar name="Lia Martins" avatar="/media/avatars/x.webp" />,
        );
        const img = container.querySelector('img')!;

        expect(img).toHaveAttribute('src', '/media/avatars/x.webp');
        expect(img).toHaveAttribute('alt', '');
        expect(img).toHaveClass('rounded-full');
    });

    it('sem foto, mostra as iniciais num pastel que é sempre o mesmo para a pessoa', () => {
        const { container } = render(<UserAvatar name="Lia Martins" />);

        expect(container.firstElementChild).toHaveTextContent('LM');
        expect(toneFor('Lia Martins')).toBe(toneFor('Lia Martins'));
        expect(
            new Set(['Ana', 'Bia', 'Caio', 'Davi', 'Eva', 'Fábio'].map(toneFor))
                .size,
        ).toBeGreaterThan(1);
    });

    it('usa a cor escolhida pela pessoa no lugar da derivada do nome', () => {
        const derived = toneFor('Lia Martins');
        const chosen = derived === 'mint' ? 'peach' : 'mint';
        const { container } = render(
            <UserAvatar name="Lia Martins" color={chosen} />,
        );

        expect(container.firstElementChild).toHaveAttribute(
            'data-tone',
            chosen,
        );
        expect(container.firstElementChild).toHaveClass(
            `bg-pastel-${chosen}`,
        );
    });

    it('sem cor escolhida, volta para a derivada do nome', () => {
        const { container } = render(
            <UserAvatar name="Lia Martins" color={null} />,
        );

        expect(container.firstElementChild).toHaveAttribute(
            'data-tone',
            toneFor('Lia Martins'),
        );
    });

    it('com anel, contorna na cor da pessoa, com ou sem foto', () => {
        const { container } = render(
            <>
                <UserAvatar name="Lia" color="pink" ring />
                <UserAvatar name="Lia" avatar="/x.webp" color="pink" ring />
                <UserAvatar name="Lia" color="pink" />
            </>,
        );
        const [initials, photo, plain] = Array.from(container.children);

        expect(initials).toHaveClass('ring-2', 'ring-pastel-pink');
        expect(photo).toHaveClass('ring-2', 'ring-pastel-pink');
        expect(plain).not.toHaveClass('ring-2');
    });
});
