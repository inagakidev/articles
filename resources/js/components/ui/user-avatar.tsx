import { pastelTones } from '@/components/ui/pill';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import type { PastelTone } from '@/types';

const tones = Object.keys(pastelTones) as PastelTone[];

/**
 * Pastel estável para quem não tem foto (DESIGN §6.2): sai do nome, então a
 * mesma pessoa tem a mesma cor em todas as páginas.
 */
export function toneFor(name: string): PastelTone {
    let hash = 0;

    for (const char of name) {
        hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
    }

    return tones[hash % tones.length];
}

/** A cor da pessoa: a escolhida (RF-390) ou, sem escolha, a derivada do nome. */
export function toneOf(person: {
    name: string;
    color?: PastelTone | null;
}): PastelTone {
    return person.color ?? toneFor(person.name);
}

/** O anel na cor da pessoa (D118), por cor. */
const rings = {
    lavender: 'ring-pastel-lavender',
    lilac: 'ring-pastel-lilac',
    mint: 'ring-pastel-mint',
    yellow: 'ring-pastel-yellow',
    pink: 'ring-pastel-pink',
    blue: 'ring-pastel-blue',
    peach: 'ring-pastel-peach',
} satisfies Record<PastelTone, string>;

/**
 * Foto de perfil em círculo (D76) ou, sem foto, as iniciais num pastel
 * (RF-033). O pastel é a cor que a pessoa escolheu (RF-390); sem escolha,
 * a derivada do nome. Com `ring`, ganha um anel nessa cor, separado por um
 * respiro da cor do fundo (`ring-offset-*` muda o respiro). É decorativa: o
 * nome sempre aparece em texto por perto.
 */
export default function UserAvatar({
    name,
    avatar,
    color,
    ring = false,
    className,
}: {
    name: string;
    avatar?: string | null;
    color?: PastelTone | null;
    ring?: boolean;
    /** Tamanho e texto (`size-9 text-caption`). */
    className?: string;
}) {
    const getInitials = useInitials();
    const tone = toneOf({ name, color });
    const ringClass = ring && cn('ring-2 ring-offset-2 ring-offset-bg', rings[tone]);

    if (avatar) {
        return (
            <img
                src={avatar}
                alt=""
                aria-hidden="true"
                data-tone={tone}
                className={cn(
                    'shrink-0 rounded-full object-cover',
                    ringClass,
                    className,
                )}
            />
        );
    }

    return (
        <span
            aria-hidden="true"
            data-tone={tone}
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold',
                pastelTones[tone],
                ringClass,
                className,
            )}
        >
            {getInitials(name)}
        </span>
    );
}
