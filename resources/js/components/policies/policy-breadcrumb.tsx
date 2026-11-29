import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { home } from '@/routes';

/** "Início › Políticas › …": a trilha das páginas de políticas e do pedido de dados. */
export default function PolicyBreadcrumb({ current }: { current: string }) {
    const { t } = useTranslation();

    return (
        <nav
            aria-label={t('policies.breadcrumb')}
            className="hidden text-meta font-semibold text-text-secondary sm:block print:hidden"
        >
            <ol className="flex items-center gap-2">
                <li>
                    <Link href={home()} className="text-primary-text">
                        {t('policies.breadcrumb.home')}
                    </Link>
                </li>
                <li aria-hidden="true">
                    <ChevronRight className="size-4" />
                </li>
                <li>{t('policies.breadcrumb.policies')}</li>
                <li aria-hidden="true">
                    <ChevronRight className="size-4" />
                </li>
                <li aria-current="page" className="text-text-primary">
                    {current}
                </li>
            </ol>
        </nav>
    );
}
