import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { IMAGE_ACCEPT } from '@/hooks/use-image-upload';
import {
    destroy as destroyAvatar,
    update as updateAvatar,
} from '@/routes/avatar';
import { destroy as destroyCover, update as updateCover } from '@/routes/cover';

const routes = {
    avatar: { update: updateAvatar, destroy: destroyAvatar },
    cover: { update: updateCover, destroy: destroyCover },
};

/**
 * Foto ou capa do perfil (RF-026, RF-391): escolher já envia, com a prévia
 * local enquanto o servidor recorta e tira os metadados (D52). Quem usa
 * desenha os botões; o `input` de arquivo fica escondido e é um só, mesmo
 * quando dois botões abrem a escolha (a prévia e o bloco, D134).
 */
export function useProfileImage(field: 'avatar' | 'cover') {
    const input = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | undefined>();

    useEffect(
        () => () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        },
        [preview],
    );

    function choose(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) {
            return;
        }

        setError(undefined);
        setPreview(URL.createObjectURL(file));
        router.post(
            routes[field].update().url,
            { [field]: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setBusy(true),
                onError: (errors) => setError(errors[field]),
                onFinish: () => {
                    setBusy(false);
                    setPreview(null);
                },
            },
        );
    }

    function remove() {
        router.delete(routes[field].destroy().url, {
            preserveScroll: true,
            onStart: () => setBusy(true),
            onFinish: () => setBusy(false),
        });
    }

    return {
        preview,
        busy,
        error,
        remove,
        open: () => input.current?.click(),
        /** O `input` escondido: espalhe num `<input>` sem rótulo próprio. */
        inputProps: {
            ref: input,
            id: field,
            type: 'file' as const,
            name: field,
            accept: IMAGE_ACCEPT,
            hidden: true,
            tabIndex: -1,
            onChange: choose,
            disabled: busy,
        },
    };
}
