import { router } from '@inertiajs/react';
import { useEffect } from 'react';

/**
 * Pergunta antes de sair de um formulário com mudanças não salvas (D128):
 * ao ir para outra página pelo site e ao fechar ou recarregar a aba. Envios
 * (POST, PATCH...) e recargas da própria página passam sem perguntar.
 */
export function useUnsavedChanges(dirty: boolean, message: string) {
    useEffect(() => {
        if (!dirty) {
            return;
        }

        const beforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
        };

        const off = router.on('before', (event) => {
            const { method, url, prefetch } = event.detail.visit;
            const leaving =
                method === 'get' &&
                !prefetch &&
                url.pathname !== window.location.pathname;

            if (leaving && !window.confirm(message)) {
                event.preventDefault();
            }
        });

        window.addEventListener('beforeunload', beforeUnload);

        return () => {
            off();
            window.removeEventListener('beforeunload', beforeUnload);
        };
    }, [dirty, message]);
}
