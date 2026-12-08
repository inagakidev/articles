import { useEffect, useState } from 'react';
import StatusBadge from '@/components/articles/status-badge';
import type { ArticleStatus } from '@/components/articles/status-badge';
import Mascot from '@/components/ui/mascot';
import { useMotionPause } from '@/hooks/use-motion-pause';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const TITLES = [
    'landing.final.preview.title_1',
    'landing.final.preview.title_2',
    'landing.final.preview.title_3',
] as const;

const LINES = ['100%', '92%', '97%', '64%'];

/** Ritmo do ciclo: cada letra, cada linha e quanto tempo cada estado fica. */
const TYPE_MS = 55;
const LINE_MS = 220;
const REVIEW_AFTER_MS = 500;
const PUBLISH_AFTER_MS = 1400;
const REST_MS = 2600;
const FIRST_CYCLE_MS = 2500;

type Frame = {
    title: number;
    typed: number;
    lines: number;
    status: ArticleStatus;
};

/** O quadro em repouso: o artigo inteiro, publicado. É o que aparece sem movimento. */
const AT_REST: Frame = {
    title: 0,
    typed: Infinity,
    lines: LINES.length,
    status: 'published',
};

function reducedMotion(): boolean {
    return (
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    );
}

/**
 * Um artigo que se escreve sozinho e passa por Rascunho, Aguardando revisão
 * e Publicado; no fim, o carimbo toma o lugar do selo (D135): o "começa
 * como rascunho" da chamada
 * final, mostrado. É decoração; com movimento reduzido ou pausado, fica
 * parado no artigo publicado.
 */
export default function DraftPreview({ className }: { className?: string }) {
    const { t } = useTranslation();
    const { paused } = useMotionPause();
    const [frame, setFrame] = useState<Frame>(AT_REST);

    useEffect(() => {
        if (paused || reducedMotion()) {
            setFrame(AT_REST);

            return;
        }

        const timers: number[] = [];
        const at = (ms: number, next: () => void) =>
            timers.push(window.setTimeout(next, ms));

        function cycle(title: number, start: number) {
            const length = t(TITLES[title]).length;
            let time = start;

            at(time, () =>
                setFrame({ title, typed: 0, lines: 0, status: 'draft' }),
            );

            for (let typed = 1; typed <= length; typed++) {
                time += TYPE_MS;
                at(time, () => setFrame((frame) => ({ ...frame, typed })));
            }

            for (let lines = 1; lines <= LINES.length; lines++) {
                time += LINE_MS;
                at(time, () => setFrame((frame) => ({ ...frame, lines })));
            }

            time += REVIEW_AFTER_MS;
            at(time, () =>
                setFrame((frame) => ({ ...frame, status: 'review' })),
            );
            time += PUBLISH_AFTER_MS;
            at(time, () =>
                setFrame((frame) => ({ ...frame, status: 'published' })),
            );
            time += REST_MS;
            at(time, () => cycle((title + 1) % TITLES.length, 0));
        }

        cycle(1, FIRST_CYCLE_MS);

        return () => timers.forEach((timer) => window.clearTimeout(timer));
    }, [paused, t]);

    const title = t(TITLES[frame.title]);
    const published = frame.status === 'published';

    return (
        <div
            aria-hidden="true"
            className={cn(
                'relative w-full max-w-100 rounded-card border border-border bg-surface px-5 pt-4.5 pb-5.5 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)]',
                className,
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="flex gap-1.5">
                    {[0, 1, 2].map((dot) => (
                        <span
                            key={dot}
                            className="size-2.5 rounded-full bg-surface-muted"
                        />
                    ))}
                </span>
                {!published && <StatusBadge status={frame.status} size="sm" />}
            </div>
            <p className="mt-3.5 min-h-14 font-display text-[1.375rem] leading-[1.25] font-extrabold tracking-[-0.02em]">
                {title.slice(0, frame.typed)}
                <span className="caret" />
            </p>
            <div className="mt-3.5 flex flex-col gap-2.5">
                {LINES.map((width, index) => (
                    <span
                        key={width}
                        className={cn(
                            'h-2 origin-left rounded-full bg-surface-muted transition-[transform,opacity] duration-500 ease-emphasized',
                            index >= frame.lines && 'scale-x-0 opacity-40',
                        )}
                        style={{ width }}
                    />
                ))}
            </div>
            <span className="mt-3.5 inline-flex rounded-full bg-surface-muted px-2.5 py-1 text-badge font-bold text-text-secondary">
                {t('article.reading_time', { minutes: 7 })}
            </span>
            <span
                className={cn(
                    'draft-stamp absolute -top-4.5 right-5 rounded-xl border-2 border-current px-3 py-2 font-display text-caption font-extrabold tracking-[0.12em] text-pastel-mint uppercase',
                    published && 'is-on',
                )}
            >
                {t('article.status.published')}
            </span>
            <Mascot
                art="escrevendo"
                size={120}
                className="absolute -right-6 -bottom-10 -rotate-8 max-sm:-right-3"
            />
        </div>
    );
}
