import { Camera, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import InputError from '@/components/ui/input-error';
import { useProfileImage } from '@/hooks/use-profile-image';
import { Spinner } from '@/components/ui/spinner';
import UserAvatar from '@/components/ui/user-avatar';
import { useTranslation } from '@/lib/i18n';
import type { PastelTone } from '@/types';

/**
 * Foto de perfil (RF-026, RF-032, RF-033): escolher já envia, com a prévia
 * enquanto o servidor tira os metadados e recorta (D52). "Remover" volta
 * às iniciais, na cor escolhida (ainda sem salvar), como na prévia.
 */
export default function AvatarField({
    name,
    avatar,
    color,
}: {
    name: string;
    avatar: string | null;
    color?: PastelTone | null;
}) {
    const { t } = useTranslation();
    const { preview, busy, error, remove, open, inputProps } =
        useProfileImage('avatar');

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-5">
                <div className="relative">
                    <UserAvatar
                        name={name}
                        avatar={preview ?? avatar}
                        color={color}
                        className="size-22 text-[1.875rem]"
                    />
                    {busy && (
                        <span className="absolute inset-0 inline-flex items-center justify-center rounded-full bg-bg/60">
                            <Spinner />
                        </span>
                    )}
                </div>
                <div className="flex flex-col gap-2">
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
                                error
                                    ? 'avatar-hint avatar-error'
                                    : 'avatar-hint'
                            }
                        >
                            <Camera aria-hidden="true" />
                            {t(
                                avatar
                                    ? 'settings.avatar.change'
                                    : 'settings.avatar.add',
                            )}
                        </Button>
                        {avatar && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="touch-target relative"
                                onClick={remove}
                                disabled={busy}
                            >
                                <Trash2 aria-hidden="true" />
                                {t('settings.avatar.remove')}
                            </Button>
                        )}
                    </div>
                    <span
                        id="avatar-hint"
                        className="text-caption text-text-secondary"
                    >
                        {busy
                            ? t('settings.avatar.uploading')
                            : t('settings.avatar.hint')}
                    </span>
                </div>
            </div>
            <InputError id="avatar-error" message={error} />
        </div>
    );
}
