import { useTranslation } from '@/lib/i18n';

/** Id do conteúdo principal de cada página, o destino do atalho. */
export const MAIN_ID = 'conteudo';

/**
 * Primeiro item do teclado em todas as páginas (WCAG 2.4.1): leva direto
 * ao conteúdo, sem passar pelo cabeçalho. Fica escondido até receber o foco.
 * O destino precisa de `id={MAIN_ID}` e `tabIndex={-1}` para receber o foco.
 */
export default function SkipLink() {
    const { t } = useTranslation();

    return (
        <a
            href={`#${MAIN_ID}`}
            className="sr-only z-50 rounded-full bg-primary text-label font-bold text-text-on-primary shadow-md focus:not-sr-only focus:fixed focus:px-4 focus:py-2.5 focus:top-3 focus:left-3"
        >
            {t('common.skip_to_content')}
        </a>
    );
}
