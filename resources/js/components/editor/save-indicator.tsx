import type { SaveStatus } from '@/hooks/use-autosave';
import { useDates } from '@/lib/dates';
import { useTranslation } from '@/lib/i18n';
export default function SaveIndicator({
    status,
    savedAt,
}: {
    status: SaveStatus;
    savedAt: string | null;
}) {
    const { t, locale } = useTranslation();
    const dates = useDates();
    const time = savedAt ? dates.time(savedAt, locale) : '';
    const text =
        status === 'saving'
            ? t('editor.status.saving')
            : status === 'error'
              ? t('editor.status.error')
              : status === 'invalid'
                ? t('editor.status.invalid')
                : savedAt
                  ? t('editor.status.saved', { time })
                  : t('editor.status.unsaved');

    return (
        <span
            role="status"
            className={
                status === 'error' || status === 'invalid'
                    ? 'truncate text-caption font-semibold text-danger-fg'
                    : 'truncate text-caption text-text-secondary'
            }
        >
            {text}
        </span>
    );
}
