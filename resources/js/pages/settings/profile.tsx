import { Form, Head, Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import AvatarField from '@/components/account/avatar-field';
import ColorField from '@/components/account/color-field';
import CoverField from '@/components/account/cover-field';
import ProfilePreview from '@/components/account/profile-preview';
import SettingsSection from '@/components/account/settings-section';
import UsernameHint from '@/components/account/username-hint';
import { Button } from '@/components/ui/button';
import FormField from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import Textarea from '@/components/ui/textarea';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { useUsernameAvailability } from '@/hooks/use-username-availability';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { update } from '@/routes/profile';
import { show } from '@/routes/profiles';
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

/**
 * "Seu perfil" (RF-026, RF-390, RF-391, D118): tudo o que outras pessoas veem,
 * com a prévia ao lado (embaixo, no celular). Capa e foto são enviadas na
 * hora; cor, nome, username e bio só valem ao salvar, e a prévia acompanha
 * enquanto a pessoa edita.
 */
export default function Profile({ profile, colors, bioMax }: Props) {
    const { t } = useTranslation();
    const [name, setName] = useState(profile.name);
    const [username, setUsername] = useState(profile.username);
    const [bio, setBio] = useState(profile.bio ?? '');
    const [color, setColor] = useState<PastelTone | null>(
        profile.color ?? null,
    );
    // Cor, nome, username e bio só valem ao salvar: com mudança pendente, o
    // "Salvar" fica preso embaixo e sair pergunta antes (D128)
    const dirty =
        name !== profile.name ||
        username !== profile.username ||
        bio !== (profile.bio ?? '') ||
        color !== (profile.color ?? null);

    useUnsavedChanges(dirty, t('settings.profile.leave_confirm'));

    return (
        <>
            <Head title={t('settings.nav.profile')} />

            <p className="-mt-3 max-w-160 text-body text-text-secondary">
                {t('settings.profile.description')}
            </p>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="flex min-w-0 flex-col gap-6">
                    <SettingsSection
                        id="cover"
                        title={t('settings.cover.label')}
                    >
                        <CoverField
                            name={name}
                            cover={profile.cover ?? null}
                            color={color}
                        />
                    </SettingsSection>

                    <SettingsSection
                        id="photo"
                        title={t('settings.profile.photo')}
                    >
                        <AvatarField
                            name={name}
                            avatar={profile.avatar}
                            color={color}
                        />
                    </SettingsSection>

                    <Form
                        {...update.form()}
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                <SettingsSection
                                    id="color"
                                    title={t('settings.profile.color')}
                                >
                                    <ColorField
                                        name={name}
                                        value={color}
                                        onChange={setColor}
                                        colors={colors}
                                        error={errors.avatar_color}
                                    />
                                </SettingsSection>

                                <SettingsSection
                                    id="about"
                                    title={t('settings.profile.about')}
                                >
                                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                                        <FormField
                                            id="name"
                                            label={t('settings.profile.name')}
                                            error={errors.name}
                                        >
                                            {(field) => (
                                                <Input
                                                    {...field}
                                                    name="name"
                                                    value={name}
                                                    onChange={(event) =>
                                                        setName(
                                                            event.target.value,
                                                        )
                                                    }
                                                    required
                                                    autoComplete="name"
                                                />
                                            )}
                                        </FormField>
                                        <UsernameField
                                            current={profile.username}
                                            value={username}
                                            onChange={setUsername}
                                            error={errors.username}
                                        />
                                    </div>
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
                                                onChange={(event) =>
                                                    setBio(event.target.value)
                                                }
                                            />
                                        )}
                                    </FormField>
                                </SettingsSection>

                                <div
                                    data-dirty={dirty || undefined}
                                    className={cn(
                                        'flex flex-wrap items-center gap-3',
                                        dirty &&
                                            'sticky bottom-[var(--bottom-nav-space,1rem)] z-10 rounded-full bg-surface/95 p-2 pl-5 shadow-md ring-1 ring-border backdrop-blur-sm',
                                    )}
                                >
                                    {dirty && (
                                        <span
                                            role="status"
                                            className="mr-auto text-meta font-bold text-text-secondary"
                                        >
                                            {t('settings.profile.unsaved')}
                                        </span>
                                    )}
                                    <Button
                                        type="submit"
                                        size="md"
                                        disabled={processing}
                                    >
                                        {processing && <Spinner />}
                                        {t('settings.profile.submit')}
                                    </Button>
                                    {/* Com mudança pendente, a barra fica só com o "Salvar" */}
                                    {!dirty && (
                                        <Button
                                            asChild
                                            variant="subtle"
                                            size="md"
                                        >
                                            <Link
                                                href={show({
                                                    username: profile.username,
                                                })}
                                            >
                                                <ExternalLink aria-hidden="true" />
                                                {t('settings.profile.view')}
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </>
                        )}
                    </Form>
                </div>

                <ProfilePreview
                    profile={{
                        name,
                        username,
                        bio,
                        avatar: profile.avatar,
                        cover: profile.cover ?? null,
                        color,
                    }}
                />
            </div>
        </>
    );
}

/** Username com a checagem de disponibilidade enquanto digita (RF-029). */
function UsernameField({
    current,
    value,
    onChange,
    error,
}: {
    current: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    const { t } = useTranslation();
    const availability = useUsernameAvailability(
        value === current ? '' : value,
    );

    return (
        <FormField
            id="username"
            label={t('settings.profile.username')}
            error={error}
            hint={
                value !== current && availability.status !== 'idle' ? (
                    <UsernameHint check={availability} />
                ) : (
                    t('settings.profile.username_hint')
                )
            }
        >
            {(field) => (
                <Input
                    {...field}
                    name="username"
                    value={value}
                    onChange={(event) =>
                        onChange(event.target.value.toLowerCase())
                    }
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                />
            )}
        </FormField>
    );
}
