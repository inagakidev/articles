import { Form } from '@inertiajs/react';
import DecisionFields from '@/components/moderation/decision-fields';
import type { PolicyItem } from '@/components/moderation/decision-fields';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/lib/i18n';
import { destroy, unpublish } from '@/routes/admin/articles';

export type ModerationAction = 'unpublish' | 'delete';

/**
 * Despublicar (RF-111) ou excluir de vez (RF-122) um artigo pela leitura,
 * só para a administradora (D87), com o item da Política e a
 * justificativa, que a autora recebe por e-mail.
 */
export default function ModerationDialog({
    articleId,
    policyItems,
    action,
    onClose,
}: {
    articleId: number;
    policyItems: PolicyItem[];
    action: ModerationAction | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const form =
        action === 'delete'
            ? destroy.form(articleId)
            : unpublish.form(articleId);

    return (
        <Dialog
            open={action !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent className="rounded-card sm:max-w-lg">
                {action && (
                    <>
                        <DialogTitle className="font-display text-h3 font-extrabold">
                            {t(`moderation.${action}.title`)}
                        </DialogTitle>
                        <DialogDescription className="text-meta text-text-secondary">
                            {t(`moderation.${action}.text`)}
                        </DialogDescription>
                        <Form
                            key={action}
                            {...form}
                            className="flex flex-col gap-4"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <DecisionFields
                                        idPrefix={`moderar-${action}`}
                                        items={policyItems}
                                        errors={errors}
                                        reasonHint={t('moderation.reason_hint')}
                                    />
                                    <div className="mt-2 flex flex-wrap justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="md"
                                            onClick={onClose}
                                        >
                                            {t('moderation.cancel')}
                                        </Button>
                                        <Button
                                            type="submit"
                                            variant="destructive"
                                            size="md"
                                            disabled={processing}
                                        >
                                            {processing && <Spinner />}
                                            {t(`moderation.${action}.submit`)}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
