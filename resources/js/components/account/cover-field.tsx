import { ImagePlus, Trash2 } from 'lucide-react';
import ProfileCover from '@/components/account/profile-cover';
import { Button } from '@/components/ui/button';
import InputError from '@/components/ui/input-error';
import { useProfileImage } from '@/hooks/use-profile-image';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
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
    const { preview, busy, error, remove, open, inputProps } =
        useProfileImage('cover');

    return (
        <div className="flex flex-col gap-3">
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
                <input {...inputProps} />
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="touch-target relative"
                    onClick={open}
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
                        className="touch-target relative"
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
