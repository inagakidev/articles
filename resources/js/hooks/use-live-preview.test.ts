import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { useLivePreview } from '@/hooks/use-live-preview';

describe('prévia ao vivo', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('pede a prévia ao servidor e pede de novo a cada salvamento', async () => {
        const fetch = vi.fn(async () =>
            Response.json({ title: 'Filas', html: '' }),
        );
        vi.stubGlobal('fetch', fetch);

        const { result, rerender } = renderHook(
            (savedAt: string) =>
                useLivePreview({ articleId: 3, savedAt, enabled: true }),
            { initialProps: '2026-12-04T10:00:00Z' },
        );

        await waitFor(() =>
            expect(result.current.article?.title).toBe('Filas'),
        );
        expect(fetch).toHaveBeenCalledWith(
            '/articles/3/draft/preview',
            expect.objectContaining({
                headers: { Accept: 'application/json' },
            }),
        );

        rerender('2026-12-04T10:00:05Z');

        await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    });

    it('sem artigo salvo ou só escrevendo, não pede nada', () => {
        const fetch = vi.fn();
        vi.stubGlobal('fetch', fetch);

        renderHook(() =>
            useLivePreview({ articleId: null, savedAt: null, enabled: true }),
        );
        renderHook(() =>
            useLivePreview({ articleId: 3, savedAt: null, enabled: false }),
        );

        expect(fetch).not.toHaveBeenCalled();
    });

    it('quando o servidor falha, avisa e mantém a última prévia', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => new Response('', { status: 500 })),
        );

        const { result } = renderHook(() =>
            useLivePreview({ articleId: 3, savedAt: 'x', enabled: true }),
        );

        await waitFor(() => expect(result.current.failed).toBe(true));
        expect(result.current.article).toBeNull();
    });
});
