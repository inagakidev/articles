import type { Editor } from '@tiptap/react';
import { useEffect, useState } from 'react';

/**
 * Em que bloco de primeiro nível do texto está o cursor: a mesma posição
 * que o servidor marca na prévia (`data-block`, D111). Fica no último bloco
 * quando o editor perde o foco, para a prévia não pular.
 */
export function useCurrentBlock(editor: Editor | null): number | null {
    const [block, setBlock] = useState<number | null>(null);

    useEffect(() => {
        if (!editor) {
            return;
        }

        const update = () => {
            if (editor.isFocused) {
                setBlock(editor.state.selection.$from.index(0));
            }
        };

        editor.on('selectionUpdate', update);
        editor.on('update', update);
        editor.on('focus', update);

        return () => {
            editor.off('selectionUpdate', update);
            editor.off('update', update);
            editor.off('focus', update);
        };
    }, [editor]);

    return block;
}
