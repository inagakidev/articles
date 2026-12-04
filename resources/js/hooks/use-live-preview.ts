import { useEffect, useState } from 'react';
import { preview as draftPreview } from '@/routes/articles/draft';
import type { ReadableArticle } from '@/types';

export type LivePreview = {
    article: ReadableArticle | null;
    /** Pedindo a prévia mais nova; a anterior continua na tela. */
    loading: boolean;
    failed: boolean;
};

/**
 * A prévia ao lado do editor (D111): depois de cada salvamento, pede ao
 * servidor o artigo como vai ao ar, com a mesma renderização da página
 * pública. Não monta nada no navegador, para a prévia não diferir do que
 * será publicado (D80). Sem artigo salvo, não há o que mostrar.
 */
export function useLivePreview({
    articleId,
    savedAt,
    enabled,
}: {
    articleId: number | null;
    /** Muda a cada salvamento: é o sinal para pedir de novo. */
    savedAt: string | null;
    enabled: boolean;
}): LivePreview {
    const [state, setState] = useState<LivePreview>({
        article: null,
        loading: false,
        failed: false,
    });

    useEffect(() => {
        if (!enabled || articleId === null) {
            return;
        }

        const controller = new AbortController();
        setState((current) => ({ ...current, loading: true, failed: false }));

        fetch(draftPreview(articleId).url, {
            headers: { Accept: 'application/json' },
            signal: controller.signal,
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(String(response.status));
                }

                const article = (await response.json()) as ReadableArticle;
                setState({ article, loading: false, failed: false });
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setState((current) => ({
                        ...current,
                        loading: false,
                        failed: true,
                    }));
                }
            });

        return () => controller.abort();
    }, [articleId, savedAt, enabled]);

    return state;
}
