import { Form, Head, router } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import AvatarField from '@/components/account/avatar-field';
import ColorField from '@/components/account/color-field';
import CoverField from '@/components/account/cover-field';
import { ProfileCard } from '@/components/account/profile-preview';
import { Button } from '@/components/ui/button';
import FormField from '@/components/ui/form-field';
import { Spinner } from '@/components/ui/spinner';
import Textarea from '@/components/ui/textarea';
import type { AuthLayoutProps } from '@/layouts/auth-layout';
import { useTranslation } from '@/lib/i18n';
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

/** Um passo numerado da etapa, com o título que nomeia o grupo. */
function Step({
    id,
    title,
    children,
}: {
    id: string;
    title: string;
    children: ReactNode;
}) {
    return (
        <section
            aria-labelledby={`${id}-title`}
            className="flex flex-col gap-3"
        >
            <h2
                id={`${id}-title`}
                className="font-display text-lg font-extrabold"
            >
                {title}
            </h2>
            {children}
        </section>
    );
}

/**
 * "Deixe o perfil com a sua cara" (RF-392, prancha "Primeiro acesso"): uma
 * vez, depois de confirmar o e-mail. Os mesmos campos de "Seu perfil", sem
 * nome e username, que vieram do cadastro. Tudo é opcional: "Pular por
 * agora" fecha a etapa sem mudar nada.
 */
export default function ProfileOnboarding({ profile, colors, bioMax }: Props) {
    const { t } = useTranslation();
    const [bio, setBio] = useState(profile.bio ?? '');
    const [color, setColor] = useState<PastelTone | null>(
        profile.color ?? null,
    );
    const [skipping, setSkipping] = useState(false);

    return (
        <>
            <Head title={t('onboarding.profile.title')} />

            <h1 className="font-display text-[2rem]/10 font-extrabold tracking-[-0.02em] sm:text-[2.5rem]/[3rem]">
                {t('onboarding.profile.title')}
            </h1>
            <p className="text-body text-text-secondary">
                {t('onboarding.profile.lead')}
            </p>

            <div className="flex flex-col gap-6">
                {/* Prévia igual ao perfil de verdade: capa, foto sobre a borda
                    da capa e, abaixo, nome, @username e bio */}
                <div aria-hidden="true">
                    <ProfileCard
                        profile={{
                            name: profile.name,
                            username: profile.username,
                            bio,
                            avatar: profile.avatar,
                            cover: profile.cover ?? null,
                            color,
                        }}
                        placeholder={t('onboarding.profile.bio_placeholder')}
                    />
                </div>

                <Step id="cor" title={t('onboarding.profile.step_color')}>
                    <ColorField
                        name={profile.name}
                        value={color}
                        onChange={setColor}
                        colors={colors}
                    />
                </Step>

                <Step id="foto" title={t('onboarding.profile.step_photo')}>
                    <AvatarField name={profile.name} avatar={profile.avatar} />
                    <CoverField
                        name={profile.name}
                        cover={profile.cover ?? null}
                        color={color}
                    />
                </Step>

                <Form
                    {...update.form()}
                    transform={(data) => ({
                        ...data,
                        avatar_color: color ?? '',
                    })}
                    className="flex flex-col gap-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <Step
                                id="bio"
                                title={t('onboarding.profile.step_bio')}
                            >
                                <FormField
                                    id="bio"
                                    label={t('settings.profile.bio')}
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
                                            rows={3}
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
                            </Step>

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
                                    disabled={processing || skipping}
                                    onClick={() =>
                                        router.post(
                                            skip().url,
                                            {},
                                            {
                                                onStart: () =>
                                                    setSkipping(true),
                                                onFinish: () =>
                                                    setSkipping(false),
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
            </div>
        </>
    );
}

ProfileOnboarding.layout = {
    variant: 'panel',
    step: 3,
    art: 'comemorando',
    collage: {
        eyebrow: 'onboarding.profile.collage.eyebrow',
        strips: [
            'onboarding.profile.collage.strip1',
            'onboarding.profile.collage.strip2',
            'onboarding.profile.collage.strip3',
        ],
    },
} satisfies AuthLayoutProps;
