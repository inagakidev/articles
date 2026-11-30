import { Head, Link } from '@inertiajs/react';
import { House, RotateCw } from 'lucide-react';
import ActionRow from '@/components/ui/action-row';
import { Button } from '@/components/ui/button';
import Mascot from '@/components/ui/mascot';
import type { MascotArt } from '@/components/ui/mascot';
import MascotStage from '@/components/ui/mascot-stage';
import { useTranslation } from '@/lib/i18n';
import { home } from '@/routes';

type Status = 403 | 429 | 500;

/** O mascote de cada erro (DESIGN §5.3: "dormindo" no erro 500). */
const ART: Record<Status, MascotArt> = {
    403: 'pensativo',
    429: 'esperando',
    500: 'dormindo',
};

const ripples = [300, 390, 480];

/**
 * Erros fora da 404 (D103): sem permissão (403), pedidos demais (429) e
 * erro no servidor (500). Nunca mostra detalhes técnicos; com o mesmo
 * desenho da página não encontrada.
 */
export default function ErrorPage({ status }: { status: Status }) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t(`errors.${status}.title`)} />
            <section className="mx-auto flex w-full max-w-250 flex-wrap items-center justify-center gap-x-14 gap-y-6 overflow-hidden px-4 pt-12 pb-24 sm:px-8">
                <MascotStage
                    ripples={ripples}
                    hideRipplesOnMobile
                    className="p-6"
                >
                    <Mascot
                        art={ART[status]}
                        size={260}
                        float
                        className="relative max-w-[60vw]"
                    />
                </MascotStage>
                <div className="flex flex-[0_1_460px] flex-col items-start gap-4.5">
                    <span className="text-caption font-bold tracking-[0.06em] text-text-secondary uppercase">
                        {t('errors.code', { status })}
                    </span>
                    <h1 className="font-display text-[2.25rem]/11 font-extrabold tracking-[-0.02em]">
                        {t(`errors.${status}.title`)}
                    </h1>
                    <p className="text-[1.0625rem]/[1.625rem] text-text-secondary">
                        {t(`errors.${status}.text`)}
                    </p>
                    <ActionRow>
                        <Button asChild size="md">
                            <Link href={home()}>
                                <House aria-hidden="true" />
                                {t('errors.home')}
                            </Link>
                        </Button>
                        {status !== 403 && (
                            <Button
                                type="button"
                                variant="outline"
                                size="md"
                                onClick={() => window.location.reload()}
                            >
                                <RotateCw aria-hidden="true" />
                                {t('errors.retry')}
                            </Button>
                        )}
                    </ActionRow>
                </div>
            </section>
        </>
    );
}
