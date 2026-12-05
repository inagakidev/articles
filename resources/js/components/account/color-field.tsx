import { Check, Sparkles } from 'lucide-react';
import InputError from '@/components/ui/input-error';
import { pastelTones } from '@/components/ui/pill';
import { toneFor } from '@/components/ui/user-avatar';
import { useTranslation } from '@/lib/i18n';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { PastelTone } from '@/types';

const SWATCH =
    'relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full ring-offset-2 ring-offset-surface has-checked:ring-2 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus';

/**
 * A cor do perfil (RF-390): um dos pastéis ou "automática", a derivada do
 * nome. Vai no formulário como `avatar_color`; a automática envia vazio, que
 * o servidor guarda como sem escolha. A página guarda a escolha, para a
 * prévia acompanhar. O título visível fica com a seção em volta.
 */
export default function ColorField({
    name,
    value: color,
    onChange: setColor,
    colors,
    error,
}: {
    name: string;
    value: PastelTone | null;
    onChange: (color: PastelTone | null) => void;
    colors: PastelTone[];
    error?: string;
}) {
    const { t } = useTranslation();
    const label = (tone: PastelTone) => t(`color.${tone}` as TranslationKey);

    return (
        <fieldset
            className="flex flex-col gap-2"
            aria-describedby={cn(
                'avatar_color-hint',
                error && 'avatar_color-error',
            )}
        >
            <legend className="sr-only">{t('settings.profile.color')}</legend>
            <div className="flex flex-wrap gap-2.5">
                <label
                    title={t('settings.profile.color_auto')}
                    className={cn(SWATCH, pastelTones[toneFor(name)])}
                >
                    <input
                        type="radio"
                        name="avatar_color"
                        value=""
                        checked={color === null}
                        onChange={() => setColor(null)}
                        className="sr-only"
                    />
                    <span className="sr-only">
                        {t('settings.profile.color_auto')}
                    </span>
                    {color === null ? (
                        <Check aria-hidden="true" className="size-4" />
                    ) : (
                        <Sparkles aria-hidden="true" className="size-4" />
                    )}
                </label>
                {colors.map((option) => (
                    <label
                        key={option}
                        title={label(option)}
                        className={cn(SWATCH, pastelTones[option])}
                    >
                        <input
                            type="radio"
                            name="avatar_color"
                            value={option}
                            checked={color === option}
                            onChange={() => setColor(option)}
                            className="sr-only"
                        />
                        <span className="sr-only">{label(option)}</span>
                        {color === option && (
                            <Check aria-hidden="true" className="size-4" />
                        )}
                    </label>
                ))}
            </div>
            <p id="avatar_color-hint" className="text-meta text-text-secondary">
                {t('settings.profile.color_hint')}
            </p>
            <InputError id="avatar_color-error" message={error} />
        </fieldset>
    );
}
