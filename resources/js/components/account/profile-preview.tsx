import ProfileCover from '@/components/account/profile-cover';
import UserAvatar from '@/components/ui/user-avatar';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { PastelTone } from '@/types';

export type PreviewProfile = {
    name: string;
    username?: string;
    bio: string;
    avatar: string | null;
    cover: string | null;
    color: PastelTone | null;
};

/**
 * O topo do perfil como os outros veem (RF-026): capa, foto com o anel, nome,
 * username e bio. Acompanha o que a pessoa edita, antes de salvar. É uma
 * prévia: fica fora da árvore de acessibilidade, que já tem os campos.
 */
export function ProfileCard({
    profile,
    compact = false,
    placeholder,
}: {
    profile: PreviewProfile;
    /** Versão baixa, para a etapa do primeiro acesso. */
    compact?: boolean;
    /** Texto no lugar da bio vazia. */
    placeholder?: string;
}) {
    const bio = profile.bio.trim();

    return (
        <div className="overflow-hidden rounded-card bg-surface-muted">
            <ProfileCover
                name={profile.name}
                cover={profile.cover}
                color={profile.color}
                className={compact ? 'h-23' : 'h-37'}
            />
            <div
                className={cn(
                    'flex',
                    compact
                        ? // O texto começa abaixo da capa, ao lado da foto
                          '-mt-8 items-start gap-3.5 px-5 pb-4 [&>div:last-child]:pt-9'
                        : '-mt-11 flex-col gap-3 px-6 pb-6',
                )}
            >
                <UserAvatar
                    name={profile.name}
                    avatar={profile.avatar}
                    color={profile.color}
                    ring
                    className={cn(
                        'ring-offset-surface-muted',
                        compact
                            ? 'size-17 text-[1.375rem] ring-[3px] ring-offset-4'
                            : 'size-22 text-[1.75rem] ring-4 ring-offset-[5px]',
                    )}
                />
                <div className="min-w-0">
                    <p
                        className={cn(
                            'font-display font-extrabold break-words',
                            compact ? 'text-lg' : 'mt-1.5 text-2xl',
                        )}
                    >
                        {profile.name}
                    </p>
                    {profile.username && !compact && (
                        <p className="mt-1 font-semibold text-text-secondary">
                            @{profile.username}
                        </p>
                    )}
                    {profile.username && compact && (
                        <p className="truncate text-meta font-semibold text-text-secondary">
                            @{profile.username}
                        </p>
                    )}
                    {compact && (
                        <p className="mt-0.5 truncate text-meta text-text-secondary">
                            {bio || placeholder}
                        </p>
                    )}
                </div>
                {!compact && (bio || placeholder) && (
                    <p
                        className={cn(
                            'text-body whitespace-pre-line',
                            !bio && 'text-text-secondary',
                        )}
                    >
                        {bio || placeholder}
                    </p>
                )}
            </div>
        </div>
    );
}

/** Um comentário de exemplo com a foto, a cor e o nome da pessoa (RF-390). */
export function CommentPreview({ profile }: { profile: PreviewProfile }) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-3 rounded-card bg-surface-muted px-5.5 py-5">
            <p className="text-caption font-bold tracking-[0.08em] text-text-secondary uppercase">
                {t('settings.preview.comments')}
            </p>
            <div className="flex gap-3">
                <UserAvatar
                    name={profile.name}
                    avatar={profile.avatar}
                    color={profile.color}
                    ring
                    className="size-10 text-caption ring-offset-surface-muted"
                />
                <div className="min-w-0 flex-1 rounded-[4px_18px_18px_18px] bg-surface px-4 py-3">
                    <p className="font-display font-extrabold break-words">
                        {profile.name}{' '}
                        <span className="font-sans text-caption font-normal text-text-secondary">
                            · {t('settings.preview.comment_time')}
                        </span>
                    </p>
                    <p className="mt-1.5 text-meta">
                        {t('settings.preview.comment_text')}
                    </p>
                </div>
            </div>
        </div>
    );
}

/** A prévia de "Seu perfil": o topo do perfil e um comentário. */
export default function ProfilePreview({
    profile,
}: {
    profile: PreviewProfile;
}) {
    const { t } = useTranslation();

    return (
        <aside
            aria-labelledby="previa-titulo"
            className="flex flex-col gap-3.5 lg:sticky lg:top-24"
        >
            <h2
                id="previa-titulo"
                className="text-caption font-bold tracking-[0.08em] text-primary-text uppercase"
            >
                {t('settings.preview.title')}
            </h2>
            <div aria-hidden="true" className="flex flex-col gap-3.5">
                <ProfileCard
                    profile={profile}
                    placeholder={t('settings.preview.bio_placeholder')}
                />
                <CommentPreview profile={profile} />
            </div>
        </aside>
    );
}
