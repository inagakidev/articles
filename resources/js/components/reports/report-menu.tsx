import { Ellipsis, Flag } from 'lucide-react';
import { useState } from 'react';
import IconTip from '@/components/ui/icon-tip';
import SignInPrompt from '@/components/interactions/sign-in-prompt';
import ReportDialog from '@/components/reports/report-dialog';
import type { ReportTarget } from '@/components/reports/report-dialog';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/**
 * "Mais ações" com Denunciar (RF-164): a denúncia é rara e fica fora das
 * ações principais, como na leitura (D125). Já denunciado e em análise, o
 * item fica parado com o aviso (RF-167). Quem não pode denunciar não vê o
 * menu (RF-141).
 */
export default function ReportMenu({
    target,
    id,
    subject,
    label,
    canReport,
    guest = false,
    reported,
    className,
}: {
    target: ReportTarget;
    id: number;
    subject: string;
    /** Nome do botão "⋯" ("Mais ações do perfil"). */
    label: string;
    canReport: boolean;
    /** Sem conta: o item abre o convite para entrar (D94). */
    guest?: boolean;
    reported: boolean;
    className?: string;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [prompt, setPrompt] = useState(false);

    if (!canReport && !guest) {
        return null;
    }

    return (
        <>
            <DropdownMenu modal={false}>
                <IconTip label={label}>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={label}
                            className={cn(
                                'touch-target relative aspect-square gap-0 px-0 has-[>svg]:px-0',
                                className,
                            )}
                        >
                            <Ellipsis aria-hidden="true" />
                        </Button>
                    </DropdownMenuTrigger>
                </IconTip>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem
                        disabled={reported}
                        onSelect={() =>
                            guest ? setPrompt(true) : setOpen(true)
                        }
                    >
                        <Flag aria-hidden="true" />
                        {reported
                            ? t('reports.already')
                            : t(`reports.action.${target}`)}
                    </DropdownMenuItem>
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
                    open={open}
                    onClose={() => setOpen(false)}
                    target={target}
                    id={id}
                    subject={subject}
                />
            )}
        </>
    );
}
