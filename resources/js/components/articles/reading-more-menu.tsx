import { Ellipsis, EyeOff, Flag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import SignInPrompt from '@/components/interactions/sign-in-prompt';
import ModerationDialog from '@/components/moderation/moderation-dialog';
import type { ModerationAction } from '@/components/moderation/moderation-dialog';
import type { PolicyItem } from '@/components/moderation/decision-fields';
import ReportDialog from '@/components/reports/report-dialog';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import IconTip from '@/components/ui/icon-tip';
import { useTranslation } from '@/lib/i18n';

/**
 * "Mais ações" da leitura: o que é raro fica fora da barra principal.
 * Denunciar o artigo (quem visita é convidada a entrar, D94) e, para a
 * administradora, despublicar e excluir (D87). Sem nada para oferecer, o
 * botão não aparece.
 */
export default function ReadingMoreMenu({
    articleId,
    reportSubject,
    canReport,
    reported,
    guest,
    policyItems,
}: {
    articleId: number;
    /** O que é denunciado, numa linha ("Artigo “…”, de @rafa"). */
    reportSubject: string;
    canReport: boolean;
    reported: boolean;
    guest: boolean;
    /** Itens da Política, só para a administradora. */
    policyItems: PolicyItem[] | null;
}) {
    const { t } = useTranslation();
    const [reporting, setReporting] = useState(false);
    const [prompt, setPrompt] = useState(false);
    const [moderation, setModeration] = useState<ModerationAction | null>(null);
    const report = canReport || guest;

    if (!report && !policyItems) {
        return null;
    }

    const label = t('article.more_actions');

    return (
        <>
            <DropdownMenu modal={false}>
                <IconTip label={label}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            aria-label={label}
                            className="action-press size-10 gap-0 rounded-full p-0 text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                        >
                            <Ellipsis aria-hidden="true" className="size-5" />
                        </Button>
                    </DropdownMenuTrigger>
                </IconTip>
                <DropdownMenuContent align="start">
                    {report && (
                        <DropdownMenuItem
                            disabled={reported}
                            onSelect={() =>
                                guest ? setPrompt(true) : setReporting(true)
                            }
                        >
                            <Flag aria-hidden="true" />
                            {reported
                                ? t('reports.already')
                                : t('reports.action.article')}
                        </DropdownMenuItem>
                    )}
                    {report && policyItems && <DropdownMenuSeparator />}
                    {policyItems && (
                        <>
                            <DropdownMenuItem
                                onSelect={() => setModeration('unpublish')}
                            >
                                <EyeOff aria-hidden="true" />
                                {t('moderation.unpublish.action')}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onSelect={() => setModeration('delete')}
                                className="text-danger-fg"
                            >
                                <Trash2 aria-hidden="true" />
                                {t('moderation.delete.action')}
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            {guest && (
                <SignInPrompt
                    action="report"
                    open={prompt}
                    onClose={() => setPrompt(false)}
                />
            )}
            {canReport && (
                <ReportDialog
                    open={reporting}
                    onClose={() => setReporting(false)}
                    target="article"
                    id={articleId}
                    subject={reportSubject}
                />
            )}
            {policyItems && (
                <ModerationDialog
                    articleId={articleId}
                    policyItems={policyItems}
                    action={moderation}
                    onClose={() => setModeration(null)}
                />
            )}
        </>
    );
}
