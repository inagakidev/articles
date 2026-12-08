import { Form, Head, router } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Camera, Check, ImagePlus } from 'lucide-react';
import ColorField from '@/components/account/color-field';
import ProfileCover from '@/components/account/profile-cover';
import { ProfileCard } from '@/components/account/profile-preview';
import { Button } from '@/components/ui/button';
import FormField from '@/components/ui/form-field';
import InputError from '@/components/ui/input-error';
import { Spinner } from '@/components/ui/spinner';
import Textarea from '@/components/ui/textarea';
import UserAvatar from '@/components/ui/user-avatar';
import { useProfileImage } from '@/hooks/use-profile-image';
import { AuthAside } from '@/layouts/auth-layout';
import type { AuthLayoutProps } from '@/layouts/auth-layout';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { skip, update } from '@/routes/onboarding/profile';
import type { PastelTone } from '@/types';

type Props = {
    profile: {
        name: string;
        username: string;
        bio: string | null;
        avatar: string | null;
        color?: PastelTone | null;
        cover?: string | null;
    };
    colors: PastelTone[];
    bioMax: number;
};

/** Um grupo da etapa, com o título que o nomeia. */
function Step({
    id,
    title,
    className,
    children,
}: {
    id: string;
    title: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section
            aria-labelledby={`${id}-title`}
            className={cn('flex flex-col gap-3', className)}
        >
            <h2
                id={`${id}-title`}
                className="font-display text-base font-extrabold"
            >
                {title}
            </h2>
            {children}
        </section>
    );
}

type Upload = ReturnType<typeof useProfileImage>;

/** Foto ou capa no computador: miniatura, nome e o que dá para fazer. */
function ImageTile({
    label,
    thumb,
    has,
    upload,
    add,
    change,
    remove,
}: {
    label: string;
    thumb: ReactNode;
    has: boolean;
    upload: Upload;
    add: string;
    change: string;
    remove: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-border p-2.5">
            <div className="relative shrink-0">
                {thumb}
                {upload.busy && (
                    <span className="absolute inset-0 inline-flex items-center justify-center rounded-lg bg-bg/60">
                        <Spinner />
                    </span>
                )}
            </div>
            <div className="flex min-w-0 flex-col items-start">
                <span className="font-display text-sm font-extrabold">
                    {label}
                </span>
                <span className="flex flex-wrap gap-x-3">
                    <button
                        type="button"
                        className="mark-link text-meta font-bold"
                        onClick={upload.open}
                        disabled={upload.busy}
                        aria-describedby="photo-hint"
                    >
                        {has ? change : add}
                    </button>
                    {has && (
                        <button
                            type="button"
                            className="text-meta font-semibold text-text-secondary underline underline-offset-2 hover:text-text-primary"
                            onClick={upload.remove}
                            disabled={upload.busy}
                        >
                            {remove}
                        </button>
                    )}
                </span>
            </div>
        </div>
    );
}

/**
 * "Deixe o perfil com a sua cara" (RF-392): uma vez, depois de confirmar o
 * e-mail. Cor, foto, capa e bio, tudo opcional: "Pular por agora" fecha a
 * etapa sem mudar nada. Cabe numa tela (D134): no computador a prévia fica
 * ao lado do cartão (`AuthAside`) e foto e capa viram blocos pequenos; no
 * celular a prévia fica no cartão, com os botões de trocar em cima dela.
 */
export default function ProfileOnboarding({ profile, colors, bioMax }: Props) {
    const { t } = useTranslation();
    const [bio, setBio] = useState(profile.bio ?? '');
    const [color, setColor] = useState<PastelTone | null>(
        profile.color ?? null,
    );
    const [skipping, setSkipping] = useState(false);
    const avatar = useProfileImage('avatar');
    const cover = useProfileImage('cover');
    const hasAvatar = Boolean(profile.avatar);
    const hasCover = Boolean(profile.cover);

    const shown = {
        name: profile.name,
        username: profile.username,
        bio,
        avatar: avatar.preview ?? profile.avatar,
        cover: cover.preview ?? profile.cover ?? null,
        color,
    };
    const placeholder = t('onboarding.profile.bio_placeholder');

    return (
        <>
            <Head title={t('onboarding.profile.title')} />

            <AuthAside>
                <p className="mb-4 flex items-center gap-2 text-meta font-extrabold tracking-[0.12em] text-primary-text uppercase">
                    <Check className="size-4" />
                    {t('onboarding.profile.collage.eyebrow')}
                </p>
                <div className="overflow-hidden rounded-section border border-border bg-surface shadow-lg">
                    <ProfileCard profile={shown} placeholder={placeholder} />
                </div>
                <p className="mt-4 text-body text-text-secondary">
                    {t('onboarding.profile.preview_caption')}
                </p>
            </AuthAside>

            <h1 className="font-display text-[1.75rem]/9 font-extrabold tracking-[-0.02em] sm:text-[2.125rem]/10">
                {t('onboarding.profile.title')}
            </h1>
            <p className="-mt-2 hidden text-body text-text-secondary sm:block">
                {t('onboarding.profile.lead')}
            </p>

            {/* As duas escolhas de arquivo, uma vez só: quem abre é o bloco
                (computador) ou o botão sobre a prévia (celular) */}
            <input {...avatar.inputProps} />
            <input {...cover.inputProps} />

            {/* Celular e tablet: a prévia fica no cartão */}
            <div className="relative lg:hidden">
                <div aria-hidden="true">
                    <ProfileCard
                        profile={shown}
                        placeholder={placeholder}
                        compact
                    />
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="absolute top-2.5 right-2.5 bg-surface shadow-sm"
                    onClick={cover.open}
                    disabled={cover.busy}
                    aria-describedby="photo-hint"
                >
                    {cover.busy ? (
                        <Spinner />
                    ) : (
                        <ImagePlus aria-hidden="true" />
                    )}
                    {t(
                        hasCover
                            ? 'settings.cover.change'
                            : 'settings.cover.add',
                    )}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="absolute top-[6.5rem] left-[4rem] size-9 rounded-full bg-surface shadow-sm"
                    onClick={avatar.open}
                    disabled={avatar.busy}
                    aria-label={t(
                        hasAvatar
                            ? 'settings.avatar.change'
                            : 'settings.avatar.add',
                    )}
                    aria-describedby="photo-hint"
                >
                    {avatar.busy ? <Spinner /> : <Camera aria-hidden="true" />}
                </Button>
            </div>

            <Step id="cor" title={t('onboarding.profile.step_color')}>
                <ColorField
                    name={profile.name}
                    value={color}
                    onChange={setColor}
                    colors={colors}
                    compact
                />
            </Step>

            <Step
                id="foto"
                title={t('onboarding.profile.step_photo')}
                className="max-lg:sr-only"
            >
                <div className="grid grid-cols-2 gap-3">
                    <ImageTile
                        label={t('onboarding.profile.photo')}
                        thumb={
                            <UserAvatar
                                name={profile.name}
                                avatar={shown.avatar}
                                color={color}
                                className="size-11 text-base"
                            />
                        }
                        has={hasAvatar}
                        upload={avatar}
                        add={t('onboarding.profile.send')}
                        change={t('onboarding.profile.change')}
                        remove={t('settings.avatar.remove')}
                    />
                    <ImageTile
                        label={t('onboarding.profile.cover')}
                        thumb={
                            <ProfileCover
                                name={profile.name}
                                cover={shown.cover}
                                color={color}
                                className="h-9 w-14 rounded-lg"
                            />
                        }
                        has={hasCover}
                        upload={cover}
                        add={t('onboarding.profile.send')}
                        change={t('onboarding.profile.change')}
                        remove={t('settings.avatar.remove')}
                    />
                </div>
            </Step>
            <p id="photo-hint" className="sr-only">
                {t('onboarding.profile.photo_hint')}
            </p>
            <InputError id="avatar-error" message={avatar.error} />
            <InputError id="cover-error" message={cover.error} />

            <Form
                {...update.form()}
                transform={(data) => ({
                    ...data,
                    avatar_color: color ?? '',
                })}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <>
                        <FormField
                            id="bio"
                            label={
                                <span className="font-display text-base font-extrabold">
                                    {t('onboarding.profile.step_bio')}
                                </span>
                            }
                            error={errors.bio}
                            hint={t('settings.profile.bio_hint', {
                                count: bio.length,
                                max: bioMax,
                            })}
                        >
                            {(field) => (
                                <Textarea
                                    {...field}
                                    name="bio"
                                    rows={2}
                                    // Duas linhas bastam para a bio curta, e a tela cabe sem rolar
                                    className="min-h-0 resize-none"
                                    maxLength={bioMax}
                                    value={bio}
                                    placeholder={t(
                                        'onboarding.profile.bio_example',
                                    )}
                                    onChange={(event) =>
                                        setBio(event.target.value)
                                    }
                                />
                            )}
                        </FormField>

                        <div className="flex flex-wrap gap-2.5">
                            <Button
                                type="submit"
                                size="xl"
                                className="flex-1"
                                disabled={processing || skipping}
                            >
                                {processing && <Spinner />}
                                {t('onboarding.profile.save')}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="xl"
                                className="max-sm:w-full max-sm:border-0"
                                disabled={processing || skipping}
                                onClick={() =>
                                    router.post(
                                        skip().url,
                                        {},
                                        {
                                            onStart: () => setSkipping(true),
                                            onFinish: () => setSkipping(false),
                                        },
                                    )
                                }
                            >
                                {skipping && <Spinner />}
                                {t('onboarding.profile.skip')}
                            </Button>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

ProfileOnboarding.layout = {
    variant: 'panel',
    step: 3,
    art: 'comemorando',
} satisfies AuthLayoutProps;
