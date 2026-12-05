import { pastelTones } from '@/components/ui/pill';
import { toneFor } from '@/components/ui/user-avatar';
import { cn } from '@/lib/utils';
import type { PastelTone } from '@/types';

/**
 * Capa do perfil (RF-391): a imagem enviada, recortada em 3:1, ou a capa
 * padrão, na cor da pessoa com a grade de pontos. É decorativa: nome e bio
 * ficam sempre em texto fora dela.
 */
export default function ProfileCover({
    name,
    cover,
    color,
    className,
}: {
    name: string;
    cover?: string | null;
    color?: PastelTone | null;
    /** Altura e cantos (`h-40 rounded-3xl`). */
    className?: string;
}) {
    if (cover) {
        return (
            <img
                src={cover}
                alt=""
                aria-hidden="true"
                data-cover="image"
                className={cn('w-full object-cover', className)}
            />
        );
    }

    const tone = color ?? toneFor(name);

    return (
        <div
            aria-hidden="true"
            data-cover="default"
            data-tone={tone}
            className={cn('cover-dots w-full', pastelTones[tone], className)}
        />
    );
}
