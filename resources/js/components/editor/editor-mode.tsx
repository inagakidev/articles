import { Columns2, Eye, PenLine } from 'lucide-react';
import { useEffect, useState } from 'react';
import SegmentedControl from '@/components/ui/segmented-control';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** Só o editor, editor e prévia lado a lado, ou só a prévia (D111). */
export type EditorMode = 'write' | 'split' | 'preview';

/** A partir daqui cabem o texto e a prévia lado a lado. */
export const SPLIT_QUERY = '(min-width: 1280px)';

const STORAGE_KEY = 'editor-mode';

function stored(): EditorMode | null {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);

        return value === 'write' || value === 'split' || value === 'preview'
            ? value
            : null;
    } catch {
        return null;
    }
}

function matchesSplit(): boolean {
    return (
        typeof window.matchMedia === 'function' &&
        window.matchMedia(SPLIT_QUERY).matches
    );
}

/**
 * O modo do editor, lembrado entre as visitas. "Lado a lado" só existe em
 * telas largas: abaixo disso, quem estava nele volta a escrever.
 */
export function useEditorMode() {
    const [wide, setWide] = useState(matchesSplit);
    const [chosen, setChosen] = useState<EditorMode | null>(stored);

    useEffect(() => {
        if (typeof window.matchMedia !== 'function') {
            return;
        }

        const query = window.matchMedia(SPLIT_QUERY);
        const onChange = () => setWide(query.matches);
        query.addEventListener('change', onChange);

        return () => query.removeEventListener('change', onChange);
    }, []);

    const preferred = chosen ?? (wide ? 'split' : 'write');
    const mode: EditorMode =
        preferred === 'split' && !wide ? 'write' : preferred;

    function choose(next: EditorMode) {
        setChosen(next);

        try {
            window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Sem armazenamento (janela privada): vale só nesta visita
        }
    }

    return { mode, wide, choose };
}

/** O seletor de modo no cabeçalho do editor. */
export function EditorModeSwitch({
    mode,
    wide,
    onChange,
    className,
}: {
    mode: EditorMode;
    wide: boolean;
    onChange: (mode: EditorMode) => void;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <SegmentedControl<EditorMode>
            name="editor-mode"
            label={t('editor.mode.label')}
            value={mode}
            options={[
                {
                    value: 'write',
                    label: t('editor.mode.write'),
                    Icon: PenLine,
                },
                ...(wide
                    ? [
                          {
                              value: 'split' as const,
                              label: t('editor.mode.split'),
                              Icon: Columns2,
                          },
                      ]
                    : []),
                {
                    value: 'preview',
                    label: t('editor.mode.preview'),
                    Icon: Eye,
                },
            ]}
            onChange={onChange}
            className={cn('flex-nowrap', className)}
        />
    );
}
