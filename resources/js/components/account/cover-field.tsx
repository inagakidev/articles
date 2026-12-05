import { router } from '@inertiajs/react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import ProfileCover from '@/components/account/profile-cover';
import { Button } from '@/components/ui/button';
import InputError from '@/components/ui/input-error';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { destroy, update } from '@/routes/cover';
import type { PastelTone } from '@/types';

/**
 * Capa do perfil (RF-391): escolher já envia, com a prévia enquanto o
 * servidor recorta em 3:1 e tira os metadados (D52). "Remover capa" volta à
 * capa padrão, na cor da pessoa.
 */
export default function CoverField({
    name,
    cover,
    color,
}: {
    name: string;
    cover: string | null;
    color?: PastelTone | null;
}) {
    const { t } = useTranslation();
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
            update().url,
            { cover: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onStart: () => setBusy(true),
                onError: (errors) => setError(errors.cover),
                onFinish: () => {
                    setBusy(false);
                    setPreview(null);
                },
            },
        );
    }

    function remove() {
        router.delete(destroy().url, {
            preserveScroll: true,
            onStart: () => setBusy(true),
            onFinish: () => setBusy(false),
        });
    }

    return (
        <div className="flex flex-col gap-3">
            <span className="text-meta font-bold">
                {t('settings.cover.label')}
            </span>
            <div className="relative">
                <ProfileCover
                    name={name}
                    cover={preview ?? cover}
                    color={color}
                    className="aspect-[3/1] rounded-3xl"
                />
                {busy && (
                    <span className="absolute inset-0 inline-flex items-center justify-center rounded-3xl bg-bg/60">
                        <Spinner />
                    </span>
                )}
            </div>
            <div className="flex flex-wrap gap-2">
                <input
                    ref={input}
                    id="cover"
                    type="file"
                    name="cover"
                    accept="image/jpeg,image/png,image/webp"
                    // Escondido: quem abre a escolha é o botão ao lado.
                    hidden
                    tabIndex={-1}
                    onChange={choose}
                    disabled={busy}
                />
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => input.current?.click()}
                    disabled={busy}
                    aria-describedby={
                        error ? 'cover-hint cover-error' : 'cover-hint'
                    }
                >
                    <ImagePlus aria-hidden="true" />
                    {t(cover ? 'settings.cover.change' : 'settings.cover.add')}
                </Button>
                {cover && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={remove}
                        disabled={busy}
                    >
                        <Trash2 aria-hidden="true" />
                        {t('settings.cover.remove')}
                    </Button>
                )}
            </div>
            <span id="cover-hint" className="text-caption text-text-secondary">
                {busy
                    ? t('settings.cover.uploading')
                    : t('settings.cover.hint')}
            </span>
            <InputError id="cover-error" message={error} />
        </div>
    );
}
